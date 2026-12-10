import { pathToFileURL } from 'node:url';

const number = '(?:0|[1-9]\\d*)';
const identifier = '(?:0|[1-9]\\d*|\\d*[A-Za-z-][0-9A-Za-z-]*)';
const versionPattern = new RegExp(`^${number}\\.${number}\\.${number}(?:-${identifier}(?:\\.${identifier})*)?$`);
const tagPattern = new RegExp(`^v${number}\\.${number}\\.${number}$`);

export function validateVersion(version, ref) {
  if (!versionPattern.test(version || '')) throw new Error('GitVersion must provide a valid npm SemVer without build metadata');
  if (!ref) throw new Error('CI ref is required');
  if (ref.startsWith('refs/tags/')) {
    const tag = ref.slice('refs/tags/'.length);
    if (!tagPattern.test(tag)) throw new Error('Release tags must have the form vX.Y.Z');
    if (tag.slice(1) !== version) throw new Error('Release tag does not match GitVersion SemVer');
  } else if (!version.includes('-')) {
    throw new Error('Non-tag builds must have a prerelease version');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  validateVersion(process.env.PACKAGE_VERSION, process.env.CI_REF);
  console.log(`Validated package version ${process.env.PACKAGE_VERSION}`);
}
