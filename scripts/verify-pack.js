import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';

export function validatePack(manifest, pkg, version) {
  if (!Array.isArray(manifest) || manifest.length !== 1) throw new Error('Expected exactly one npm pack result');
  const result = manifest[0];
  if (pkg.version !== version || result.version !== version || result.name !== pkg.name) throw new Error('Package identity or version mismatch');
  if (typeof result.filename !== 'string' || basename(result.filename) !== result.filename || !result.filename.endsWith('.tgz')) throw new Error('Invalid tarball filename');
  if (!Array.isArray(result.files)) throw new Error('Pack manifest has no file list');
  const files = new Set(result.files.map(file => file.path));
  for (const path of [...Object.values(pkg.exports), './README.md']) {
    if (typeof path !== 'string' || !files.has(path.replace(/^\.\//, ''))) throw new Error(`Missing package export or asset: ${path}`);
  }
  if (!files.has('package.json') || ![...files].some(path => path.startsWith('skills/'))) throw new Error('Missing package metadata or skills');
  if (typeof result.integrity !== 'string' || !/^sha512-[A-Za-z0-9+/]+={0,2}$/.test(result.integrity)) throw new Error('Missing tarball integrity');
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const pkg = JSON.parse(await readFile('package.json', 'utf8'));
  const manifest = JSON.parse(await readFile('artifacts/pack.json', 'utf8'));
  const result = validatePack(manifest, pkg, process.env.PACKAGE_VERSION);
  const bytes = await readFile(join('artifacts', result.filename));
  const integrity = `sha512-${createHash('sha512').update(bytes).digest('base64')}`;
  if (integrity !== result.integrity) throw new Error('Tarball integrity mismatch');
  console.log(`Verified ${result.filename} (${result.version})`);
}
