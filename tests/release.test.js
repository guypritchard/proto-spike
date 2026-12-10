import { describe, expect, it } from 'vitest';
import { validateVersion } from '../scripts/release-version.js';
import { validatePack } from '../scripts/verify-pack.js';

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
