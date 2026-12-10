import { describe, expect, it } from 'vitest';
import { validateVersion } from '../scripts/release-version.js';
import { validatePack } from '../scripts/verify-pack.js';
import { publishRelease, validateRelease, validateRemoteTag } from '../scripts/publish-release.js';
import { createHash } from 'node:crypto';
import { access, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync, execSync } from 'node:child_process';

describe('release version policy', () => {
  it('accepts prereleases for branches and exact stable tags', () => {
    expect(() => validateVersion('1.2.4-dev.1', 'refs/heads/main')).not.toThrow();
    expect(() => validateVersion('1.2.3-pr.12', 'refs/pull/12/merge')).not.toThrow();
    expect(() => validateVersion('1.2.3', 'refs/tags/v1.2.3')).not.toThrow();
  });
  it('rejects invalid versions, non-release tags, mismatch and stable branches', () => {
    for (const [version, ref] of [
      ['1.2.3', 'refs/heads/main'], ['1.2.3', 'refs/tags/v1.2.4'],
      ['1.2.3-rc.1', 'refs/tags/v1.2.3-rc.1'], ['01.2.3', 'refs/tags/v01.2.3'],
      ['1.2.3+meta', 'refs/heads/main'], ['1.2.3-dev.01', 'refs/heads/main'],
      ['1.2.3', ''],
    ]) expect(() => validateVersion(version, ref)).toThrow();
  });
});

describe('CI package version stamping', () => {
  it('stamps same and changed versions without running scripts or creating tags', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'version-test-'));
    try {
      const pkg = {
        name: 'version-fixture', version: '0.1.0',
        scripts: Object.fromEntries(['preversion', 'version', 'postversion'].map(name =>
          [name, `node -e "require('fs').writeFileSync('${name}-ran', 'yes')"`])),
      };
      const lock = { name: pkg.name, version: pkg.version, lockfileVersion: 3,
        requires: true, packages: { '': { name: pkg.name, version: pkg.version } } };
      await writeFile(join(directory, 'package.json'), JSON.stringify(pkg));
      await writeFile(join(directory, 'package-lock.json'), JSON.stringify(lock));
      const git = (...args) => execFileSync('git', args, { cwd: directory, encoding: 'utf8' });
      git('init');
      git('add', 'package.json', 'package-lock.json');
      git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.com', 'commit', '-m', 'fixture');
      git('tag', 'existing');

      const workflow = await readFile('.github/workflows/ci.yml', 'utf8');
      const command = workflow.match(/^\s*run: (npm version .+)$/m)?.[1];
      expect(command).toBeDefined();
      for (const version of ['0.1.0', '0.2.0']) {
        execSync(command.replace('"$PACKAGE_VERSION"', version), { cwd: directory });
        const stampedPackage = JSON.parse(await readFile(join(directory, 'package.json'), 'utf8'));
        const stampedLock = JSON.parse(await readFile(join(directory, 'package-lock.json'), 'utf8'));
        expect(stampedPackage.version).toBe(version);
        expect(stampedLock.version).toBe(version);
        expect(stampedLock.packages[''].version).toBe(version);
        expect(git('tag', '--list').trim()).toBe('existing');
        for (const name of ['preversion', 'version', 'postversion']) {
          await expect(access(join(directory, `${name}-ran`))).rejects.toThrow();
        }
      }
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});

describe('GitHub release publishing', () => {
  const commit = 'a'.repeat(40);
  const ref = 'refs/tags/v1.2.3';
  const tagLine = `${commit}\t${ref}\n`;
  it('requires an exact stable tag and verifies lightweight and annotated tag commits', () => {
    expect(validateRelease('1.2.3', ref, commit)).toBe('v1.2.3');
    expect(() => validateRelease('1.2.3', 'refs/heads/main', commit)).toThrow();
    expect(() => validateRelease('1.2.4', ref, commit)).toThrow();
    expect(() => validateRemoteTag(tagLine, ref, commit)).not.toThrow();
    expect(() => validateRemoteTag(`${'b'.repeat(40)}\t${ref}\n${commit}\t${ref}^{}\n`, ref, commit)).not.toThrow();
    expect(() => validateRemoteTag(`${commit}\t${ref}\n${'b'.repeat(40)}\t${ref}^{}\n`, ref, commit)).toThrow();
  });

  async function fixture(release, remote = tagLine) {
    const directory = await mkdtemp(join(tmpdir(), 'release-test-'));
    const pkg = JSON.parse(await readFile('package.json', 'utf8'));
    const bytes = Buffer.from('verified tarball');
    const name = 'proto-spike-1.2.3.tgz';
    const manifest = [{ name: pkg.name, version: '1.2.3', filename: name,
      integrity: `sha512-${createHash('sha512').update(bytes).digest('base64')}`,
      files: [...Object.values(pkg.exports).map(path => ({ path: path.slice(2) })), { path: 'README.md' }, { path: 'package.json' }, { path: 'skills/test.md' }] }];
    await writeFile(join(directory, name), bytes);
    await writeFile(join(directory, 'pack.json'), JSON.stringify(manifest));
    const calls = [];
    let current = release;
    const run = (program, args) => {
      calls.push([program, ...args]);
      if (program === 'git') return remote;
      if (args[0] === 'api') {
        if (args.includes('--method')) {
          if (current) throw new Error('Release already exists');
          current = { tag_name: 'v1.2.3', draft: true, prerelease: false, assets: [] };
          return JSON.stringify(current);
        }
        if (args.includes('--paginate')) return JSON.stringify([[], current ? [current] : []]);
        if (!current || current.draft) { const error = new Error('not found'); error.stderr = 'HTTP 404'; throw error; }
        return JSON.stringify(current);
      }
      if (args[1] === 'download') {
        const filename = args[args.indexOf('--pattern') + 1];
        const dest = args[args.indexOf('--dir') + 1];
        const asset = current.assets.find(item => item.name === filename);
        writeFileSync(join(dest, filename), asset.bytes);
      }
      return '';
    };
    return { directory, calls, run, bytes, name };
  }
  const base = { tag_name: 'v1.2.3', draft: true, prerelease: false, assets: [] };
  const invoke = f => publishRelease({ version: '1.2.3', ref, commit, directory: f.directory, run: f.run });
  const cleanup = f => rm(f.directory, { recursive: true, force: true });

  it('creates a draft, uploads both files, then publishes', async () => {
    const f = await fixture(null);
    try {
      await invoke(f);
      expect(f.calls.filter(c => c[2] === 'upload')).toHaveLength(2);
      expect(f.calls.findIndex(c => c.includes('POST'))).toBeLessThan(f.calls.findIndex(c => c[2] === 'upload'));
      expect(f.calls.filter(c => c.some(arg => arg.includes('/releases/tags/')))).toHaveLength(1);
      expect(f.calls.find(c => c.includes('POST'))).toEqual(expect.arrayContaining(['draft=true', 'generate_release_notes=true']));
      expect(f.calls.at(-1)).toContain('--draft=false');
    } finally { await cleanup(f); }
  });
  it('recovers a draft, skipping identical assets', async () => {
    const f = await fixture(base);
    base.assets = [{ name: f.name, bytes: f.bytes }];
    try {
      await invoke(f);
      expect(f.calls.some(c => c.includes('--paginate') && c.includes('--slurp'))).toBe(true);
      expect(f.calls.some(c => c.includes('POST'))).toBe(false);
      expect(f.calls.filter(c => c[2] === 'upload')).toHaveLength(1);
      expect(f.calls.at(-1)).toContain('--draft=false');
    } finally { base.assets = []; await cleanup(f); }
  });
  it('refuses a different existing asset without uploading or publishing', async () => {
    const f = await fixture({ ...base, assets: [{ name: 'proto-spike-1.2.3.tgz', bytes: 'different' }] });
    try {
      await expect(invoke(f)).rejects.toThrow('Existing release asset differs');
      expect(f.calls.some(c => c[2] === 'upload' || c[2] === 'edit')).toBe(false);
    } finally { await cleanup(f); }
  });
  it('skips identical published assets and refuses a moved tag', async () => {
    const f = await fixture({ ...base, draft: false });
    const manifest = await readFile(join(f.directory, 'pack.json'));
    const release = { ...base, draft: false, assets: [{ name: f.name, bytes: f.bytes }, { name: 'pack.json', bytes: manifest }] };
    const g = await fixture(release);
    try {
      await invoke(g);
      expect(g.calls.some(c => c[2] === 'upload' || c[2] === 'edit')).toBe(false);
      const bad = await fixture(base, `${'b'.repeat(40)}\t${ref}`);
      try { await expect(invoke(bad)).rejects.toThrow('Remote release tag'); }
      finally { await cleanup(bad); }
    } finally { await cleanup(f); await cleanup(g); }
  });
  it('propagates API failures instead of creating a release', async () => {
    const f = await fixture(base);
    try {
      await expect(invoke({ ...f, run: (program) => {
        if (program === 'git') return tagLine;
        throw new Error('HTTP 403');
      } })).rejects.toThrow('HTTP 403');
    } finally { await cleanup(f); }
  });
  it('does not create a release when draft listing fails or is malformed', async () => {
    const f = await fixture(null);
    try {
      for (const listing of ['error', '{}']) {
        const run = (program, args) => {
          if (args.includes('--paginate')) {
            if (listing === 'error') throw new Error('listing HTTP 403');
            return listing;
          }
          return f.run(program, args);
        };
        await expect(invoke({ ...f, run })).rejects.toThrow(listing === 'error' ? 'listing HTTP 403' : 'Invalid releases listing');
      }
      expect(f.calls.some(c => c.includes('POST'))).toBe(false);
    } finally { await cleanup(f); }
  });
  it('rejects a malformed creation response before uploading', async () => {
    const f = await fixture(null);
    try {
      const run = (program, args) => args.includes('POST')
        ? JSON.stringify({ tag_name: 'v1.2.3', draft: false, prerelease: false, assets: [] })
        : f.run(program, args);
      await expect(invoke({ ...f, run })).rejects.toThrow('Created release is not a draft');
      expect(f.calls.some(c => c[2] === 'upload' || c[2] === 'edit')).toBe(false);
    } finally { await cleanup(f); }
  });
  it('rejects tampered downloaded archives and unexpected release tarballs', async () => {
    const f = await fixture(base);
    try {
      await writeFile(join(f.directory, f.name), 'tampered');
      await expect(invoke(f)).rejects.toThrow('Downloaded tarball integrity mismatch');
      expect(f.calls.some(c => c[0] === 'gh')).toBe(false);
    } finally { await cleanup(f); }
    const g = await fixture({ ...base, draft: false, assets: [{ name: 'other.tgz' }] });
    try {
      await expect(invoke(g)).rejects.toThrow('different package tarball');
      expect(g.calls.some(c => c[2] === 'upload')).toBe(false);
    } finally { await cleanup(g); }
  });
});

describe('pack validation', () => {
  const pkg = { name: 'example', version: '1.0.0', exports: { '.': './dist/index.js' } };
  const result = { name: 'example', version: '1.0.0', filename: 'example-1.0.0.tgz', integrity: 'sha512-YWJj', files: ['dist/index.js', 'README.md', 'package.json', 'skills/test.md'].map(path => ({ path })) };
  it('accepts a complete manifest', () => expect(validatePack([result], pkg, '1.0.0')).toBe(result));
  it('rejects missing exports, bad filenames and version mismatch', () => {
    expect(() => validatePack([{ ...result, files: [] }], pkg, '1.0.0')).toThrow();
    expect(() => validatePack([{ ...result, filename: '../bad.tgz' }], pkg, '1.0.0')).toThrow();
    expect(() => validatePack([result], pkg, '2.0.0')).toThrow();
    expect(() => validatePack([], pkg, '1.0.0')).toThrow();
  });
});
