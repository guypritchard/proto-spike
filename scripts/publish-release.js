import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { validateVersion } from './release-version.js';
import { validatePack } from './verify-pack.js';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');

export function validateRelease(version, ref, commit) {
  if (!ref?.startsWith('refs/tags/')) throw new Error('Release requires a tag ref');
  validateVersion(version, ref);
  if (!/^[0-9a-f]{40}$/.test(commit || '')) throw new Error('Invalid tested commit');
  return ref.slice('refs/tags/'.length);
}

// A remote annotated tag has a separate peeled ref; lightweight tags do not.
export function validateRemoteTag(output, ref, commit) {
  const refs = new Map(output.trim().split('\n').filter(Boolean).map(line => line.trim().split(/\s+/).reverse()));
  if (!refs.has(ref) || (refs.get(`${ref}^{}`) || refs.get(ref)) !== commit) {
    throw new Error('Remote release tag does not resolve to the tested commit');
  }
}

export async function publishRelease({ version, ref, commit, directory = 'artifacts', run = command }) {
  const tag = validateRelease(version, ref, commit);
  const checkTag = () => validateRemoteTag(run('git', ['ls-remote', '--tags', 'origin', ref, `${ref}^{}`]), ref, commit);
  checkTag();
  const pkg = JSON.parse(await readFile('package.json', 'utf8'));
  const manifestBytes = await readFile(join(directory, 'pack.json'));
  const result = validatePack(JSON.parse(manifestBytes), { ...pkg, version }, version);
  const archive = await readFile(join(directory, result.filename));
  if (`sha512-${createHash('sha512').update(archive).digest('base64')}` !== result.integrity) {
    throw new Error('Downloaded tarball integrity mismatch');
  }
  const files = [{ name: result.filename, bytes: archive }, { name: 'pack.json', bytes: manifestBytes }];
  let release;
  try {
    release = JSON.parse(run('gh', ['api', `repos/{owner}/{repo}/releases/tags/${tag}`]));
  } catch (error) {
    if (!/\bHTTP 404\b/.test(String(error.stderr || ''))) throw error;
    // GitHub's tag endpoint omits drafts, even for authenticated owners.
    const pages = JSON.parse(run('gh', ['api', '--paginate', '--slurp', 'repos/{owner}/{repo}/releases?per_page=100']));
    if (!Array.isArray(pages) || pages.some(page => !Array.isArray(page))) {
      throw new Error('Invalid releases listing from API');
    }
    const matches = pages.flat().filter(item => item.tag_name === tag);
    if (matches.length > 1) throw new Error('Multiple releases found for tag');
    release = matches[0];
    if (!release) {
      checkTag();
      release = JSON.parse(run('gh', ['api', '--method', 'POST', 'repos/{owner}/{repo}/releases',
        '-f', `tag_name=${tag}`, '-f', `target_commitish=${commit}`, '-f', `name=${tag}`,
        '-F', 'draft=true', '-F', 'generate_release_notes=true']));
      if (release.draft !== true) throw new Error('Created release is not a draft');
    }
  }
  if (release.tag_name !== tag || release.prerelease !== false || typeof release.draft !== 'boolean') {
    throw new Error('Existing release tag or release status does not match');
  }
  if (!Array.isArray(release.assets)) throw new Error('Release assets missing from API response');
  if (release.assets.some(asset => asset.name.endsWith('.tgz') && asset.name !== result.filename)) {
    throw new Error('Existing release contains a different package tarball');
  }
  const temp = await mkdtemp(join(tmpdir(), 'proto-spike-release-'));
  try {
    // Check every existing expected asset before uploading anything.
    for (const file of files) {
      const matches = release.assets.filter(asset => asset.name === file.name);
      if (matches.length > 1) throw new Error(`Duplicate release asset: ${file.name}`);
      if (matches.length) {
        run('gh', ['release', 'download', tag, '--pattern', file.name, '--dir', temp]);
        if (hash(await readFile(join(temp, file.name))) !== hash(file.bytes)) {
          throw new Error(`Existing release asset differs: ${file.name}`);
        }
      }
      file.exists = matches.length > 0;
    }
    checkTag();
    for (const file of files.filter(file => !file.exists)) {
      run('gh', ['release', 'upload', tag, join(directory, file.name)]);
    }
    checkTag();
    if (release.draft) run('gh', ['release', 'edit', tag, '--draft=false']);
    console.log(`Release ${tag} contains the verified package and pack.json`);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

function command(program, args) {
  return execFileSync(program, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await publishRelease({ version: process.env.PACKAGE_VERSION, ref: process.env.CI_REF, commit: process.env.TESTED_COMMIT });
  } catch (error) {
    console.error(`Release failed: ${error.message}`);
    process.exitCode = 1;
  }
}
