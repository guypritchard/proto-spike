# Proto Spike

**Make an unfinished idea visible. Discuss it without changing the product.**

A small, opt-in kit for showing work-in-progress UI in blueprint styling and discussing it locally. The blueprint CSS **is** the Vibed/WIP state: there is no separate lifecycle or approval system. It does not change host behavior or product data. The original research, working reference demo and unpacked extension remain in `research/`.

Use the optional blueprint styling to identify proposed UI, explore native-based
React controls, and add local discussion threads to a demo. Pick multiple
elements for one note, reply, and export JSON for a handoff. Review is opt-in;
it is not a product workflow or approval system.

![Prototype panel with host-owned color and file controls](docs/images/proto-spike-panel.png)

Explore the [Pages gallery](https://guypritchard.github.io/proto-spike/gallery/)
and its [prototype panel](https://guypritchard.github.io/proto-spike/gallery/#prototype-panel)
for host-owned controls. Check the
[Pages workflow runs](https://github.com/guypritchard/proto-spike/actions/workflows/pages.yml)
for deployment history.

## Retrieve and run

The source repository is public; cloning over HTTPS does not require authentication.
Repository writes require authorization. No public npm release is assumed.

```sh
git clone https://github.com/guypritchard/proto-spike.git
cd proto-spike
npm ci
npm run demo
```

Open `/demo/` for the review desk or [`/gallery/`](http://127.0.0.1:5173/gallery/) for the interactive controls and examples. Select a reviewer and save normally; then open UX notes, pick multiple elements, write a note and export JSON. `npm test` runs the targeted tests; `npm run build` generates the distributable. Node 20 or newer is recommended.

For browser regression tests, run `npx playwright install chromium` once, then `npm run test:browser`. This starts a loopback-only Vite server and tests a synthetic React StrictMode fixture, not your application. Each test uses an isolated browser context and fixture-only data. CI runs the same Chromium tests; they do not replace the actual-host checks in the integration guide.

For an existing app, install from a local clone (for example, `npm install /path/to/proto-spike` after running its build), or copy the built `dist/` assets into your local demo. Do not expose the tool in production unintentionally. See [integration](docs/integration.md) and [agent skill](docs/agent-skill.md).

CI builds an `npm-package` workflow artifact containing a `.tgz` and `pack.json`.
An authorized repository user can download it from a successful workflow run
and install the downloaded file with `npm install ./proto-spike-<version>.tgz`.
Stable tags also trigger automated downloadable GitHub Releases; see
[releases](https://github.com/guypritchard/proto-spike/releases/latest) when one
is available and [releasing](docs/releasing.md) for the process. No npm registry
publishing is configured.

The [static gallery build and guarded Pages workflow](docs/hosting.md) publish
to the configured Pages site when an approved manual workflow succeeds.

### Agent skill

From a public clone, retrieve and read
[`skills/proto-spike/SKILL.md`](skills/proto-spike/SKILL.md). To install it
for an agent that supports a skills directory, copy the complete
`skills/proto-spike/` directory to that agent's configured skills location;
consult the agent's instructions for its location. The npm tarball also includes
the skill. Adapt its checks to the actual host.

## Plain JavaScript

```js
import { mountDiscussion } from 'proto-spike';
import 'proto-spike/blueprint.css'; // bundler-supported CSS import
import cssUrl from 'proto-spike/discussion.css?url'; // Vite emits the asset

// Only invoke in an explicitly enabled local demo, after document.body exists.
const review = mountDiscussion({ proposal: 'review-handoff', cssUrl });
// On teardown:
review.destroy();
```

```html
<section class="ps-prototype-panel" aria-label="Handoff prototype" data-ux-id="handoff-panel">
  <div class="ps-prototype-panel__header"><span class="ps-prototype-panel__legend">Prototype · WIP</span></div>
  <!-- normal host controls and handlers -->
</section>
```

Load `proto-spike/controls.css` for this shell. Unlike `data-ux-proposed`,
the shell does not style descendants, so custom controls retain host styling.

`proposal` defaults to `default` and partitions notes by origin; use a stable, non-sensitive key. `cssUrl` optionally overrides the default URL of the adjacent `discussion.css` asset, useful when the bundler does not copy that file. Serve it from the same trusted origin. Only one overlay may be mounted per document; a second mount throws. `destroy()` is idempotent and removes listeners, observer, pending paint and UI, not saved notes.

## React (optional)

React is an optional peer dependency, not needed for plain JavaScript.

```jsx
import { ProtoSpike } from 'proto-spike/react';
import 'proto-spike/blueprint.css';
import cssUrl from 'proto-spike/discussion.css?url';

function Demo() {
  return <>
    <section data-ux-proposed data-ux-id="handoff-panel">Proposed controls</section>
    <ProtoSpike enabled={import.meta.env.DEV} proposal="review-handoff" cssUrl={cssUrl} />
  </>;
}
```

`enabled` defaults to false. Mount the component once; effects clean up on disable, option changes, unmount and React StrictMode remounts. Server rendering emits nothing; the overlay mounts client-side. The `?url` syntax shown is Vite-specific; other bundlers need their own asset URL handling. A runtime flag alone does not guarantee exclusion from production bundles; see the integration guide.

### Optional React controls

Run `npm run demo` and open [the controls gallery](http://127.0.0.1:5173/gallery/) to try the examples.

Import `Button`, `TextInput`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Switch`, `Range`, `Field`, `Card`, `Badge`, `Alert`, `Tabs`, `Dialog`, `Table`, `Disclosure`, `Progress`, `SearchInput`, `Breadcrumbs`, `SegmentedControl` and `Pagination` from `proto-spike/controls`. Import both `proto-spike/blueprint.css` and `proto-spike/controls.css` and place controls in a `data-ux-proposed` region. They are independent of the overlay. Native wrappers forward props and refs. `Button` defaults to `type="button"`; use `type="submit"` in forms. `Field` accepts `id`, `label`, `hint`, `error`, and a render function receiving accessibility props. `Tabs` accepts `tabs` (`id`, `label`, `content`, optional `disabled`), `label`, `value`/`defaultValue`, and `onValueChange`. `Dialog` takes `open`, `onOpenChange`, and an accessible name.

`Disclosure` takes `summary` and children; compose multiple disclosures for a group. Label `Progress` and omit `value` for indeterminate progress. `SearchInput` supports `value`/`defaultValue` and `onValueChange`; filtering belongs to the caller. `Breadcrumbs` takes `items` of `{label, href}` with the final item current. `SegmentedControl` is a single-choice native radio group, taking `label`, `options` (`value`, `label`, optional `disabled`), `value`/`defaultValue` and `onValueChange`. `Pagination` takes a valid one-based `page`, positive `pageCount` and `onPageChange`; the caller owns page state.

For arbitrary host-owned controls, use the [Prototype panel](http://127.0.0.1:5173/gallery/#prototype-panel):

```jsx
import { PrototypePanel } from 'proto-spike/controls';
import 'proto-spike/controls.css';

<PrototypePanel title="Appearance" description="Explore a color." data-ux-id="appearance">
  <label>Color <input type="color" name="color" /></label>
</PrototypePanel>
```

The semantic section forwards its ref and HTML props, including stable anchors and accessible labels. Title and description are optional; without a title or provided label it is named “Prototype”. Children and their state, events and styling remain host-owned. The shell does not add `data-ux-proposed`: add that marker deliberately only when its broader descendant styling is wanted. The panel does not enable review.

## Limitations and privacy

Notes stay in this origin's localStorage under `ux-proposal-discussions.v1.<proposal>`, not a backend. Export JSON for handoff before clearing site data or switching profiles. Exports can contain sensitive text and selectors: share deliberately. The picker supports multiple targets per thread; stable IDs and `data-ux-id` help selectors survive rerenders. It targets the top document, not iframe or shadow-root internals. Structural selectors can drift; paths omit query strings. Local storage can fail, and drafts are retained in the open session on save errors. See [integration](docs/integration.md) for host checks and caveats. The [original extension](research/README.md) can be tried without source changes.

All rights reserved; public source visibility does not grant an open-source license.
