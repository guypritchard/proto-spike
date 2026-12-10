# Integration

Choose the original unpacked extension (`research/README.md`) to try a host without changing source; use the generated module for a demo shell or the optional React component for a React host. Build with `npm run build`; deploy `dist/discussion.css` beside `dist/index.js`, or provide `cssUrl` pointing to the deployed stylesheet. Package CSS imports need bundler support. The original classic script remains available in `research/overlay/` and loads its sibling CSS; it is independent of the module API.

For example, in a Vite React host:

```jsx
import { ProtoSpike } from 'proto-spike/react';
import 'proto-spike/blueprint.css';
import cssUrl from 'proto-spike/discussion.css?url';

export function ReviewOverlay() {
  return <ProtoSpike enabled={import.meta.env.DEV} cssUrl={cssUrl} />;
}
```

Vite's `?url` import supplies the URL of the emitted CSS asset to the overlay. Disabling the component at runtime does not guarantee that statically imported JavaScript or CSS is excluded from production bundles. For strict isolation, use a development-only entry and imports, and inspect the production output to confirm exclusion.

Load blueprint CSS and add `data-ux-proposed` only to proposed regions. This visible treatment is the WIP state. Keep normal controls, handlers and semantics; do not add product reducers, endpoints, records or approval states for notes. Scope loading and mounting to explicit local/demo opt-in. Remove the styling marker only as a deliberate product decision, never silently as part of a review handoff.

For React prototypes, `proto-spike/controls` and `proto-spike/controls.css` provide optional native-based controls; import blueprint CSS as well and scope both to proposed regions. See the `/gallery/` route and README for the API and live examples. Controls do not enable the review overlay; mount `ProtoSpike` separately and explicitly when desired.

For arbitrary React children, import `PrototypePanel` from `proto-spike/controls` and `proto-spike/controls.css`. Supply optional `title`, `description`, a stable `data-ux-id`, and normal section props or a ref. It provides a visible WIP shell without altering child behavior or styling. It does not add `data-ux-proposed`; deliberately opt into that marker only if its broader descendant styles are desired. See the README for React and equivalent plain HTML. Mount review separately.

Prefer existing unique IDs. Use `data-ux-id` where identity drifts, with stable record keys in repeated lists; use `data-ux-view` for distinct workflow states sharing markup. Anchors record selector, label, tag, route and view; structural fallback can drift. Hash routes starting `#/` are included; query strings are not. Use view keys to distinguish workflows where appropriate.

On the real host, verify ordinary actions, keyboard shortcuts and focus before and after mounting. Pick an input and submit action into one thread without triggering product writes. Cancel with Escape. Close and reopen from each pin, switch tabs, hide panels and reorder rows; verify pins follow intended targets. Refresh, reply and export; check both targets and entries. Exercise keyboard picking and narrow screens. Check capture handlers, stacking contexts, native dialogs, network requests and storage. Overlay actions must not hit product APIs.

All notes live in origin-local browser storage; all threads in the namespace export together, including other routes. Storage errors are shown; keep the page open to preserve unsaved drafts. Export JSON and handle it as potentially sensitive review feedback. Before changing source from an export, resolve each selector alongside its label, route and surrounding context. Deliver the integration diff, sample export and host-specific limitations.

For repeatable regression checks, run `npm ci`, `npx playwright install chromium`, and `npm run test:browser`. The synthetic React fixture covers StrictMode, mounting and disable, host actions, picking, local persistence and export, anchors, navigation, keyboard/narrow view and storage errors. It is not the real host: test real capture handlers, shortcuts, native dialogs, stacking contexts and host data separately. `npm test` includes an isolated CRLF build regression for Windows checkouts.

Validation note: An isolated private Windows clone with the candidate CRLF fix was built and tested. A React 18/Vite 6 consumer was installed and built, and stylesheet loading was verified in its development browser. The primary 7 unit tests and 5 Chromium synthetic React fixture checks passed. A production-enabled demo runtime and the actual user host were not validated.
