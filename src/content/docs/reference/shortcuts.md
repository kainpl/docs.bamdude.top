---
title: "Keyboard shortcuts"
description: "Every keyboard shortcut wired into the BamDude UI — verified against the codebase, no aspirational fluff"
---

BamDude has a deliberately small keyboard surface. The shortcuts below are the ones actually wired into the React app — the in-app shortcuts modal (open with `?`) lists the same set.

:::tip[Open this list inside the app]
Press <kbd>?</kbd> (i.e. <kbd>Shift</kbd>+<kbd>/</kbd>) anywhere in BamDude to pop the same shortcuts modal that mirrors this page. Press <kbd>Esc</kbd> or the ✕ in the header to close.
:::

---

## :material-keyboard: Global navigation

These work from any page. They fire only when no input field is focused (typing `1` in a search box still types `1` — the global handler skips inputs, textareas, and content-editable elements).

| Shortcut | Action |
|:--------:|--------|
| <kbd>1</kbd> | Jump to the 1st sidebar item |
| <kbd>2</kbd> | Jump to the 2nd sidebar item |
| <kbd>3</kbd> | Jump to the 3rd sidebar item |
| <kbd>4</kbd> | Jump to the 4th sidebar item |
| <kbd>5</kbd> | Jump to the 5th sidebar item |
| <kbd>6</kbd> | Jump to the 6th sidebar item |
| <kbd>7</kbd> | Jump to the 7th sidebar item |
| <kbd>8</kbd> | Jump to the 8th sidebar item |
| <kbd>9</kbd> | Jump to the 9th sidebar item |
| <kbd>?</kbd> | Show the keyboard-shortcuts modal |
| <kbd>Esc</kbd> | Close the shortcuts modal (when open) |

The number keys map to the **current order of your sidebar**, including any external links you've added. So `1` is whatever sits at the top — for default installs that's Printers, but if you've reordered the sidebar or pinned external links to the top, the numbers follow that order.

:::note[External-link items]
If a number maps to an external link, the action depends on the link's `open_in_new_tab` flag — either a new tab opens, or BamDude navigates to the embedded `/external/<id>` viewer.
:::

---

## :material-archive: Archives page

The Archives page adds two extra shortcuts on top of global navigation.

| Shortcut | Action |
|:--------:|--------|
| <kbd>/</kbd> | Focus the search box |
| <kbd>Esc</kbd> | Clear selection (in selection mode) / blur the search input |

That's it for archive-specific shortcuts — there's no arrow-key card-grid navigation, no <kbd>Del</kbd>-to-delete hotkey, no spacebar-to-toggle-select. Selection is done with click + shift-click + ctrl/cmd-click. Right-click (or long-press on mobile) opens the context menu for delete, edit, and other per-card actions.

---

## :material-package-variant: K-Profiles page

Selection-mode shortcuts on the K-Profiles tab inside the Cloud Profiles page.

| Shortcut | Action |
|:--------:|--------|
| <kbd>R</kbd> | Refresh profile list |
| <kbd>N</kbd> | Open the New profile modal |
| <kbd>Esc</kbd> | Exit selection mode |

These fire only when no modal is open and no input is focused.

---

## :material-image-multiple: Photo gallery & lightbox modals

Inside the photo gallery modal and the Makerworld lightbox preview:

| Shortcut | Action |
|:--------:|--------|
| <kbd>Left</kbd> | Previous image |
| <kbd>Right</kbd> | Next image |
| <kbd>Esc</kbd> | Close the lightbox |

---

## :material-application-cog: Modals & dialogs

Every modal in BamDude goes through one shell, so they all answer the keyboard the same way:

| Shortcut | Action |
|:--------:|--------|
| <kbd>Esc</kbd> | Close the **topmost** modal — a confirmation raised over a form closes alone, the form stays open |
| <kbd>Enter</kbd> | Submit when focus is in an input that's wired for it (e.g. inline rename, tag-add, search input) |

A click or tap outside a modal does **not** close it — only its buttons, the ✕ in its header, or <kbd>Esc</kbd> do. The one exception is an enlarged picture (galleries, plate previews, the printer cover), which closes on a tap beside it like any lightbox.

Modals with a request in flight (Purge Old Files, Purge Archives, confirm dialogs while saving) ignore <kbd>Esc</kbd> and grey out their ✕ until it finishes, so you can't cancel mid-purge.

While any modal is open, the number-key page shortcuts above are off.

---

## :material-form-textbox: Form navigation

Standard browser behaviour — no BamDude-specific overrides:

| Shortcut | Action |
|:--------:|--------|
| <kbd>Tab</kbd> | Next form field |
| <kbd>Shift</kbd>+<kbd>Tab</kbd> | Previous form field |
| <kbd>Enter</kbd> | Submit (in single-line inputs and inline editors) |
| <kbd>Esc</kbd> | Cancel inline edit / blur input |

---

## :material-mouse: Mouse + keyboard combos

Used across selectable lists (archives, library, queue, profiles):

| Combination | Action |
|:-----------:|--------|
| <kbd>Ctrl</kbd> + click *(or <kbd>Cmd</kbd> + click on macOS)* | Toggle selection of one item |
| <kbd>Shift</kbd> + click | Range select between two items |
| Right-click | Open context menu (long-press on touch devices) |

---

## :material-magnify: Search syntax

The Archives search is a full-text search over the print archive. Once you've focused it with <kbd>/</kbd>, you can use plain words plus the standard FTS5 operators (quoted phrases, `OR`, `-` for negation). For full guidance on what fields are searchable and how filters combine see [Archive history](/features/archiving/).

---

## :material-cog: Customization

Keyboard shortcuts are **not** user-customizable. The bindings above are hard-coded in the React layer; if you want a different layout, that's a frontend change rather than a settings toggle.

---

## :material-human: Accessibility

Every shortcut has an equivalent UI button or menu item — sidebar items have visible nav links, the shortcuts modal has a footer "Press Esc to close" hint, and search inputs are reachable through normal Tab navigation. You can run BamDude with the keyboard alone or with a screen reader without memorizing any shortcut from this page.

---

## :material-information: What this page is **not**

If you came here looking for shortcuts that exist in other tools — Ctrl+K command palettes, vim-style `g g` / `g a` jumps, queue-row `j`/`k` navigation, <kbd>Del</kbd>-to-delete in archives, <kbd>F2</kbd>-to-rename in the file manager — those aren't wired in BamDude today. The number-key sidebar nav + <kbd>/</kbd> + <kbd>?</kbd> is the entire global surface, and that's by design: a small surface that's stable across releases beats a long table that drifts out of sync with the code.

If a missing shortcut would genuinely speed up your workflow, that's fair feedback for a feature request.
