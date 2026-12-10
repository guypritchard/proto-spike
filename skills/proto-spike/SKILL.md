---
name: proto-spike
description: Integrate opt-in blueprint prototype styling and origin-local multi-target UX discussion into a host demo.
---

# Proto Spike

## Retrieve

Clone the public repository with `git clone https://github.com/guypritchard/proto-spike.git`; repository writes require authorization. Read its README and `docs/integration.md`; run `npm ci` and `npm run build`. Do not assume a public npm package. Respect host security and repository instructions.

## Choose and integrate

1. Identify the proposed route and controls. Try the unpacked extension in `research/` first when a no-source-change trial is useful. Use the generated plain JS module for an embedded local demo, or `proto-spike/react` for React. Do not combine multiple mounted instances.
2. Enable the discussion layer only for an explicitly opted-in development/demo environment. Include the discussion CSS asset as documented. Preserve the host's normal controls, event handlers, semantics and focus. Never put annotations in product data, APIs or activity records.
3. Load blueprint CSS and add `data-ux-proposed` only to proposed regions. This styling is the Vibed/WIP state; do not invent a lifecycle, approval system or silently promote the spike. Use existing unique IDs or stable `data-ux-id` values, especially record keys for repeated elements. Add `data-ux-view` where shared markup represents different workflows.
4. Keep notes origin-local. Pick multiple related targets for one thread, save and reply, then export JSON for handoff. Treat exported text and selectors as potentially sensitive. Before acting on feedback, resolve selectors alongside labels, route and surrounding context.
5. Verify on the actual host: ordinary actions and shortcuts, no submissions while picking, Escape, keyboard and narrow viewport, each thread pin, hidden/reordered elements, refresh, save errors, export, network and storage. Check capture handlers, stacking contexts and dialogs.

For host-owned or unsupported React controls, `PrototypePanel` from `proto-spike/controls` provides a WIP shell; import `proto-spike/controls.css` and supply a stable `data-ux-id`. It preserves children and does not apply the broader `data-ux-proposed` descendant styles. See the README for plain HTML and verify the real host.

For a Vite React host, include the stylesheet URL and blueprint styles explicitly:

```jsx
import { ProtoSpike } from 'proto-spike/react';
import 'proto-spike/blueprint.css';
import cssUrl from 'proto-spike/discussion.css?url';

export function ReviewOverlay() {
  return <ProtoSpike enabled={import.meta.env.DEV} cssUrl={cssUrl} />;
}
```

Vite's `?url` import provides the emitted CSS asset URL. Runtime disabling does not guarantee that statically imported JavaScript or CSS is excluded from production bundles. For strict isolation, use a development-only entry and imports, then inspect the production output to confirm exclusion.

Hand off the small integration diff, sample export and host-specific limitations. Iframe and shadow-root internals are not pickable; fallback selectors can drift; storage is local and can be cleared or unavailable. Do not claim verification you did not perform.
