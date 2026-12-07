# Blueprint UX review kit

Open **visuals/interaction-guide.pdf** for the interaction reference. Give **AGENT-BRIEF.md** to the implementation agent. The demo, annotation tool and optional extension use plain JavaScript and CSS. All assets are included.

## Try the demo locally

From the extracted pack directory, serve the static files on loopback.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

On Windows, `py -m http.server 8000 --bind 127.0.0.1` also works with the Python launcher. Open **http://127.0.0.1:8000/demo/**. Your usual local static server works too. Keep the same hostname and port to revisit saved notes. The server only serves files. The browser handles notes and downloads.

1. Try changing an assignment in the review queue. This is the host application.
2. Open **UX notes → Pick elements**. Click the reviewer field and its Save button. **Write note** starts one thread covering both. Escape cancels picking. Keyboard users can browse elements with Up/Down, select with Space and Tab to Write note.
3. Close the drawer and click either numbered pin. Add a reply, refresh and reopen the thread. **All notes → Export JSON** downloads the discussion.
4. Switch the feature tab. Pins for missing targets disappear. The thread stays accessible in UX notes.

## Try it on an existing app with zero source changes

In Edge or Chrome, open Manage extensions, enable Developer mode and choose **Load unpacked**. Select the extracted directory containing **manifest.json**. Open the app in an ordinary HTTPS or localhost tab and click **Local UX discussion** in the extensions menu. It adds the notes launcher to that tab. After a full reload, click the extension again to display saved notes. Refresh without reactivating it to remove the overlay.

The extension installs the discussion layer. Blueprint styling is separately opt-in for features the implementer identifies. The extension requests active-tab access on click and loads its own bundled files. Notes use the visited site's localStorage. Browser profile and site-data policies apply.

## Embed for a team demo

Copy **overlay/** to your app's static assets. Add the following classic script to the demo shell, adjusting its path. It loads discussion.css from the same directory into its shadow root. Use a stable proposal name to partition notes if several proposals share an origin.

```html
<script defer src="/ux-review/discussion.js" data-proposal="review-handoff"></script>
```

For blueprint styling, load the optional stylesheet and put the marker on a wrapper around the proposed controls.

```html
<link rel="stylesheet" href="/ux-review/blueprint.css">
<section data-ux-proposed data-ux-id="handoff-panel">
  <label for="peer">Peer reviewer</label>
  <select id="peer"><option>Alex Morgan</option></select>
</section>
```

Use existing control handlers. To promote the feature to settled styling, remove data-ux-proposed. Keep its stable anchor if the team still needs the thread.

## How anchors and storage work

The picker records the page path, tag, readable label, CSS selector and optional nearest data-ux-view. It prefers unique data-ux-id, data-testid, data-anchor or id attributes as it walks up the tree. The fallback uses element structure. Use stable keys for repeated rows or controls that move. Structural selectors can drift after markup changes. For a component reused across mutually exclusive views, give its container a data-ux-view value.

This version targets elements in the top document. Iframes and shadow components are targetable as containers. Their internals and browser-owned popups are outside the picker. Paths include hash routes beginning with #/ and omit query strings. If query parameters identify distinct workflows, map those workflows to explicit view keys in the integration.

Saved threads live under ux-proposal-discussions.v1.<proposal>. The default namespace is default. Export includes every thread in that namespace for that origin, including threads on other paths. Each thread contains an id, context, targets and entries. Entries carry an id, ISO timestamp and text. The export adds schemaVersion, proposal, proposalKey, path and exportedAt. Clearing site data removes local notes. Export before clearing or switching profiles. A downloaded export is the handoff to another person or agent.
