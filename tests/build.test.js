import { it, expect } from 'vitest';
import { mkdtemp, mkdir, readFile, writeFile, cp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

it('builds from a CRLF checkout without changing the original input', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'proto-spike-crlf-'));
  try {
    await mkdir(join(dir, 'scripts'));
    await mkdir(join(dir, 'research', 'overlay'), { recursive: true });
    await cp('scripts/build.js', join(dir, 'scripts', 'build.mjs'));
    await cp('research/overlay', join(dir, 'research', 'overlay'), { recursive: true });
    const input = join(dir, 'research', 'overlay', 'discussion.js');
    const crlf = (await readFile(input, 'utf8')).replace(/\r?\n/g, '\r\n');
    await writeFile(input, crlf);
    execFileSync(process.execPath, [join(dir, 'scripts', 'build.mjs')]);
    expect(await readFile(input, 'utf8')).toBe(crlf);
    expect(await readFile(join(dir, 'dist', 'index.js'), 'utf8')).toContain('export function mountDiscussion');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
