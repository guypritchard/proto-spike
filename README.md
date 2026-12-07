# Proto Spike

A small, opt-in kit for showing work-in-progress UI in blueprint styling and discussing it locally. The blueprint CSS **is** the Vibed/WIP state: there is no separate lifecycle or approval system. It does not change host behavior or product data. The original research, working reference demo and unpacked extension remain in `research/`.

![Proto Spike demo](docs/images/proto-spike-hero.png)
![Local discussion](docs/images/proto-spike-discussion.png)

The screenshots show the local demo with an example note and reply.

## Retrieve and run

This is a **private** repository; authenticate `gh` with an account authorized for it. No public npm release is assumed.

```sh
gh repo clone guypritchard/proto-spike
cd proto-spike
npm ci
npm run demo
```

Open the `/demo/` URL printed by Vite. Select a reviewer and save normally; then open UX notes, pick multiple elements, write a note and export JSON. `npm test` runs the targeted tests; `npm run build` generates the distributable. Node 20 or newer is recommended.

For browser regression tests, run `npx playwright install chromium` once, then `npm run test:browser`. This starts a loopback-only Vite server and tests a synthetic React StrictMode fixture, not your application. Each test uses an isolated browser context and fixture-only data. CI runs the same Chromium tests; they do not replace the actual-host checks in the integration guide.

For an existing app, install from an authenticated private clone (for example, `npm install /path/to/proto-spike` after running its build), or copy the built `dist/` assets into your local demo. Do not expose the tool in production unintentionally. See [integration](docs/integration.md) and [agent skill](docs/agent-skill.md).

## Plain JavaScript

```js
import { mountDiscussion } from 'proto-spike';
import 'proto-spike/blueprint.css'; // bundler-supported CSS import

// Only invoke in an explicitly enabled local demo, after document.body exists.
const review = mountDiscussion({ proposal: 'review-handoff' });
// On teardown:
review.destroy();
```

```html
<section data-ux-proposed data-ux-id="handoff-panel">
  <!-- normal host controls and handlers -->
</section>
```

`proposal` defaults to `default` and partitions notes by origin; use a stable, non-sensitive key. `cssUrl` optionally overrides the default URL of the adjacent `discussion.css` asset, useful when the bundler does not copy that file. Serve it from the same trusted origin. Only one overlay may be mounted per document; a second mount throws. `destroy()` is idempotent and removes listeners, observer, pending paint and UI, not saved notes.

## React (optional)

React is an optional peer dependency, not needed for plain JavaScript.

```jsx
import { ProtoSpike } from 'proto-spike/react';
import 'proto-spike/blueprint.css';

function Demo() {
  return <>
    <section data-ux-proposed data-ux-id="handoff-panel">Proposed controls</section>
    <ProtoSpike enabled={import.meta.env.DEV} proposal="review-handoff" />
  </>;
}
```

`enabled` defaults to false. Mount the component once; effects clean up on disable, option changes, unmount and React StrictMode remounts. Server rendering emits nothing; the overlay mounts client-side. Set `cssUrl` if asset handling requires it.

## Limitations and privacy

Notes stay in this origin's localStorage under `ux-proposal-discussions.v1.<proposal>`, not a backend. Export JSON for handoff before clearing site data or switching profiles. Exports can contain sensitive text and selectors: share deliberately. The picker supports multiple targets per thread; stable IDs and `data-ux-id` help selectors survive rerenders. It targets the top document, not iframe or shadow-root internals. Structural selectors can drift; paths omit query strings. Local storage can fail, and drafts are retained in the open session on save errors. See [integration](docs/integration.md) for host checks and caveats. The [original extension](research/README.md) can be tried without source changes.

Private, all rights reserved; no open-source license grant is made.
