---
title: "Spare Parts"
description: "A catalog of the spare parts a farm uses, which printers each one fits, and the parts used in a repair"
---

With **Extended maintenance** switched on (see [Turning it on](/features/downtime/#turning-it-on)), **Maintenance → Spare parts** holds the farm's catalog of spare parts: nozzles, hotends, belts, PTFE tube, grease. A [downtime record](/features/downtime/) names the parts used in a repair from it.

The catalog records what parts exist and which printers they fit. It counts no stock and keeps no prices: **Shelf place** and **Minimum stock** are kept with an item as information.

---

## :material-shape: Groups {#groups}

A group is a kind of part, with the characteristics that tell one item of it from another. **New group** asks for:

| Field | |
|---|---|
| **Name** | Nozzles, Belts, Hotends… |
| **Unit** | What a quantity is counted in — **pcs**, **m**, **g**, **ml** are suggested, any text will do |
| **Installed in a printer** | A part that is fitted and works hours (a hotend, a nozzle) rather than used up |
| **Characteristics** | Up to 10, in order — for a nozzle: diameter, type, material. **Numeric** makes `0,4` and `0.4` one value |

The group's card lists its characteristics, the numeric ones tagged **numeric**. Editing a group renames it, changes its unit and **Installed in a printer**, and edits the characteristics one at a time: rename, make numeric, remove, or **Add characteristic**. A change that would make two items of the group the same is refused. A characteristic that items already have values for cannot be removed. **Archive group** hides the group and its items: groups and items are archived, never deleted.

---

## :material-package-variant: Items {#items}

An item is its group, its **Manufacturer** and its values of the group's characteristics — that is its identity. Two spellings of one part are one item: `0,4` and `0.4` in a numeric characteristic, a different letter case, extra spaces.

**New item** asks for the **Group**, the **Manufacturer**, the values (the catalog suggests the ones already used) and the printer models the item fits, then **Find or add**:

- when the catalog already has that item, it opens with **Already in the catalog: …** — and when that item is archived, the notice says so and **Restore item** brings it back;
- otherwise the item is added.

An item with no models is **universal** — PTFE, grease, alcohol — and fits every printer. Once the item exists, its dialog edits the manufacturer, the values and the models, and adds:

| Field | |
|---|---|
| **Manufacturer part number** | |
| **Purchase link** | The list shows it as a link to the shop page |
| **Shelf place** | |
| **Minimum stock** | |
| **Note** | |

An edit that would make the item the same as another one is refused, and the dialog offers **Open the other item**. **Archive item** hides an item; **Show archived** lists archived groups and items, and **Restore item** brings one back.

The search box finds items by group name, manufacturer, part number and values. Click a group's name to list only its items.

---

## :material-wrench-check: Parts used in a repair {#parts-used}

On a [downtime record](/features/downtime/#a-record), **Parts used** takes an item from the catalog with a **Quantity** (above zero) and a **Note**. The picker lists first the items that fit the record's printer — **Fit …**, universal ones included — then **Other parts**.

When you pick an item that does not list the printer's model and you hold `spare_parts:manage`, BamDude asks **Add … to the models … fits?** — **Add** puts the model on the item, **No** keeps the item as it is. It asks once per item.

An archived item cannot be added. A part used is removed with the button on its row.

---

## :material-shield-account: Permissions {#permissions}

| Permission | Allows |
|---|---|
| `spare_parts:read` | See the catalog and the **Spare parts** menu entry |
| `spare_parts:update` | Add an item through **Find or add**; add and remove parts used in a record (with `maintenance:update`) |
| `spare_parts:manage` | Create and edit groups and their characteristics; edit and archive items |

On a new farm, **Administrators** hold all three, **Operators** read and update, **Viewers** read. On an existing farm, the update gives every group that holds `maintenance:update` read and update, and every group that holds `maintenance:read` read; Administrators get all three.
