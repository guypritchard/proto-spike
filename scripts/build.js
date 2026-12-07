import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';

// Keep the supplied classic-script and extension sources untouched. Generate a
// module from that same implementation, adding ownership and cleanup.
let source = (await readFile(new URL('../research/overlay/discussion.js', import.meta.url), 'utf8')).replace(/\r\n/g, '\n');
function replace(from, to) {
  if (!source.includes(from)) throw new Error(`Upstream overlay changed: ${from.slice(0, 60)}`);
  source = source.replace(from, to);
}
replace("(() => {\n  'use strict';", `export function mountDiscussion(options = {}) {
  if (typeof document === 'undefined' || !document.body) throw new Error('mountDiscussion requires a document body');
  let destroyed = false;`);
replace("  if (document.getElementById(hostId)) return;\n  const script = document.currentScript;\n  const namespace = script?.dataset.proposal || 'default';", "  if (document.getElementById(hostId)) throw new Error('A UX discussion overlay is already mounted');\n  const namespace = options.proposal || 'default';");
replace("  css.href = script?.src ? new URL('discussion.css', script.src).href : chrome.runtime.getURL('overlay/discussion.css');", "  css.href = options.cssUrl || new URL('./discussion.css', import.meta.url).href;");
replace("    const commit = () => {\n      load();", "    const commit = () => {\n      if (destroyed) return;\n      load();");
replace("  document.addEventListener('keydown', e => {", "  const onKeydown = e => {");
replace("  });\n  function schedule() {\n    if (!frame) frame = requestAnimationFrame(paint);", "  };\n  document.addEventListener('keydown', onKeydown);\n  function schedule() {\n    if (!destroyed && !frame) frame = requestAnimationFrame(paint);");
replace("  new MutationObserver(schedule).observe(document.body, {", "  const observer = new MutationObserver(schedule);\n  observer.observe(document.body, {");
replace("  window.addEventListener('storage', e => {", "  const onStorage = e => {");
replace("  });\n  load();\n  draw();\n  schedule();\n})();", `  };
  window.addEventListener('storage', onStorage);
  load();
  draw();
  schedule();
  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      observer.disconnect();
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', schedule);
      window.removeEventListener('popstate', schedule);
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('scroll', schedule, true);
      document.removeEventListener('keydown', onKeydown);
      if (frame) cancelAnimationFrame(frame);
      host.remove();
    }
  };
}`);
await mkdir(new URL('../dist/', import.meta.url), { recursive: true });
await writeFile(new URL('../dist/index.js', import.meta.url), source);
for (const file of ['discussion.css', 'blueprint.css']) {
  await copyFile(new URL(`../research/overlay/${file}`, import.meta.url), new URL(`../dist/${file}`, import.meta.url));
}
