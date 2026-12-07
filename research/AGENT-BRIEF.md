# Integrate local UX discussion into this application

Use this file as the task prompt. Read README.md, the diagram in visuals/interaction-guide.png and the code under overlay/. The demo under demo/ is a working reference for the interaction. Keep the target application's own data model, components and terminology.

## First implementation

1. Identify the route and controls being proposed. Try the unpacked extension against that route before modifying application source. Record any targets whose identity changes when the host rerenders.
2. If the team needs automatic availability in its local demo, include the classic script in the demo entry point. Scope it to the intended demo environment. Reuse the supplied overlay. Keep annotation actions out of product reducers, APIs, review records and activity logs.
3. Put data-ux-proposed on just the proposed region and include blueprint.css. Prefer existing stable IDs for anchors. Add data-ux-id only for elements that drift on rerender. Use a stable record key for repeated items and data-ux-view for distinct workflow states that share markup.
4. Preserve normal host interactions while the picker is closed. In picker mode, a click selects or deselects a target. Multiple targets share one thread. During integration check document-level capture handlers, global shortcuts, native dialogs and the application's stacking contexts.
5. Keep storage origin-local. Use the JSON download for the handoff. Show save failures and preserve drafts when browser storage is unavailable.

## Verify on the actual host

| Exercise | Expected observation |
|---|---|
| Compare before and after loading the overlay | Host layout, keyboard shortcuts and ordinary actions still work. |
| Pick an input and a submit action | Two targets, one thread, zero product writes or submissions. |
| Use Escape during picking | The demo resumes in the same state. |
| Close a thread and click each of its pins | Both pins open the same discussion and reveal all visible linked targets. |
| Switch tabs, hide a panel, reorder a list | Hidden targets lose their pins. Stable anchors follow the intended elements. All notes retains the thread. |
| Refresh, add a reply, export | The saved note survives. JSON includes both targets, the note, reply and timestamps. |
| Use keyboard-only picking and a narrow viewport | The user can select, cancel, compose, reopen, reply and export. |
| Check Network and host storage during annotation | Assets load locally. Saving notes creates no backend request and changes only the annotation storage key. |

Hand back the small integration diff, the sample export from your test, and any host-specific limitations. When using a discussion export to implement a later change, treat entries as review feedback. Resolve the selector alongside its label, path and surrounding context before editing the corresponding source component.
