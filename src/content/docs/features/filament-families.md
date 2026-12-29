---
title: "Filament Families"
description: "One filament identity across spools, AMS slots, K-profiles and slicing — the way Bambu Studio models it, custom filaments included"
---

Bambu Studio thinks in **families**: one identity (`filament_id`) behind every filament — "Generic PETG" is `GFG99` whichever printer or nozzle preset you slice with, and a custom filament you create gets a `P…` id of its own. BamDude adopts that model outright: spools, AMS slots, K-profiles and slicing all key on the family.

---

## :material-book-open-variant: The catalog

BamDude ships a **built-in catalog of every official Bambu filament** — the family behind each preset, its name, vendor, type, temperatures and which printers it fits — distilled from Bambu Studio and OrcaSlicer themselves rather than hardcoded tables. It resolves locally and offline: slot names, tooltips and assignments never wait on a cloud request. A filament the slicer stopped shipping keeps its family for the spools, calibrations and AMS slots that already name it, but is no longer offered when you pick a family for a new spool unless your spools, presets or calibrations already use it – such as the third-party filaments OrcaSlicer moved into a library of its own under ids no printer knows (BETA, Panchroma and others).

On top of it, **your own cloud presets are mirrored server-side** from both Bambu Cloud and Orca Cloud — every few minutes, the moment a cloud is connected, and whenever you open a dialog that uses them. A custom filament created in either slicer is known to BamDude minutes later, family included.

## :material-form-dropdown: The family picker

One control serves the spool form, the AMS slot dialog and the K-profile editor. It shows names, never id codes; custom families carry a badge saying which cloud they came from (Bambu / Orca) or that they are local. Browsing lists **your** filaments — the families behind your own presets, spools and calibrations, the analogue of Bambu Studio's "installed filaments" — plus **every Generic family**, always, so the first spool of a material you have never printed can still find its generic before anything references it. Typing searches the entire catalog of both ecosystems, deduplicated.

Spools link to a family directly, and existing spools are migrated automatically on first start after upgrading: whatever the old preset field held is resolved into a family, and anything unresolvable is left honestly unlinked rather than guessed. K-profile auto-matching keys on the family too — which is what finally makes **custom filaments match their own calibration profiles** instead of collapsing onto Generic.

When editing or copying a spool, use **Clear filament family or preset** next to the picker to remove its saved family or older slicer preset. The spool keeps its material and other details. Opening or searching the picker leaves the saved choice in place until you select a family or clear it.

In Spoolman mode, a saved preset with only a name can also be cleared. Clearing the preset keeps the spool linked to its catalog filament. Copy Spool carries a saved preset to each new spool unless you clear it, including when Quantity is greater than one. A catalog filament name on its own leaves the new spool without a preset.

## :material-flask-plus: Creating your own filament

The dialog mirrors Bambu Studio's *Create Filament*: **vendor + type + serial** (reserved vendor names refused, the same fixed type list), and the new family gets a **Bambu-Studio-compatible id** — creating the same-named filament in the slicer later converges on the same identity instead of minting a duplicate.

Three ways in:

- **Profiles → Local → Create filament** — the family is saved locally, with optional *"Also push to Bambu Cloud"* / *"Also push to Orca Cloud"*.
- **Profiles → Bambu Cloud → Create filament** — the family is created in the cloud (desktop Bambu Studio sees it on its next sync), with an optional *"Also keep locally"*.
- **Profiles → Orca Cloud → Create filament** — the same, against [Orca Cloud](/features/orca-cloud/) (needs a write-scoped pairing).
- **The spool form's family picker → "Create new family…"** — enter a spool of a new material without leaving the form.

You pick **printer profiles**, the way the slicers do ("Bambu Lab P1S 0.4 nozzle") — your farm's models come pre-checked. For every profile you tick, a full root preset is cloned: from the generic profile of that type (read from the slicer) — **From type (standard profile)** — or from a preset you already have — **From an existing preset**, a searchable list (**Preset to start from**) of your imported, Bambu Cloud and Orca Cloud filament profiles; the standard ones are what *From type* starts from. Without a configured slicer the family is still created, identity-only, and clearly says its presets are pending.

### Managing what you authored

In **From an existing preset**, **Slicer for presets** defaults to your preferred slicer and switches the list between Orca Cloud and Bambu Cloud. Imported profiles stay available. The cloud you push the new family to is chosen separately.

The **Authored families** block under **Profiles → Local** lists every family you created, with per-cloud push state (pushed / edited since push / not pushed) and explicit **push / re-push** buttons for Bambu Cloud and Orca Cloud.

:::note[Editing and deleting]
A pushed preset edited in BamDude never overwrites the cloud silently — it is marked as changed and waits for an explicit re-push. If the **Orca Cloud** copy was edited over there after your push, BamDude detects it before writing and asks per preset: overwrite the cloud copy, or adopt the cloud version locally. Deleting a family is refused while any spool or calibration still references it; deleting a pushed one can optionally remove the cloud copies too.
:::

## :material-printer-3d-nozzle: What the printer receives

AMS slot assignment goes through the catalog: the printer gets the family id and the proper versioned preset id, temperatures come from the actual preset for that printer and nozzle (spool overrides still win), and multi-colour spools write **all** their colours to the tray, exactly as Bambu Studio does. A custom family is only sent to printers that declare support for user presets — others receive a system family of the same filament type.

Presets synced from OrcaSlicer carry Orca's own filament ids for Bambu's filaments, which a Bambu printer does not recognise. BamDude translates them to Bambu's ids before anything reaches the printer, so the slot is told the id the printer knows; an Orca id with no Bambu counterpart goes out as the material's generic profile.

When the filament a spool names cannot be used as named and a generic profile is sent in its place, the assignment says so instead of a plain success — in the spool assignment and in **Configure AMS Slot**: *This filament profile is not known to BamDude, so the slot was set to the generic profile of its material. The slicer will see the generic one.*, or *This printer does not take custom filament profiles, so the slot was set to the generic profile of its material. The slicer will see the generic one.*

A **filament you created** (Bambu Studio's *Create filament*, synced from your Bambu Cloud) has no catalog presets — its presets are yours, one per printer you made it for. The slot gets the one made for that printer and nozzle, with its temperatures: your "… @Bambu Lab P1S 0.4 nozzle" on a P1S, your "… @Bambu Lab X2D 0.4 nozzle" on an X2D. Which printer a preset is for is read from the preset it was based on, or from the "@" part of its name; of two for the same printer, the one saved last wins. Manual slot setup can use the family and its temperatures without a preset name. When the built-in inventory assigns a spool whose custom family has no usable preset, BamDude uses a catalog profile for the material.

A spool with no family at all — a quick-added one, or a Spoolman spool without a linked K-profile — is configured from its material. The slot keeps the spool's filament type: it gets a family of exactly that type, the generic one where the catalog has it (PLA, PETG, PA-CF…) and otherwise the catalog's own (a spool of PLA Aero gets *Bambu PLA Aero*). Words and qualifiers are understood — "PLA Aero" is PLA-AERO, `PLA+` and "PLA Matte" are PLA. For a type no profile exists for, such as ASA-GF, the base material's generic profile supplies the temperatures and the slot still says ASA-GF. A spool whose material is plain *Nylon*, *PA6* or *PA12* is configured with the Generic PA profile and keeps its own material name. The type matters because the queue matches spools to plates by it.

AMS slots use the same support types as Bambu Studio. Support for PLA uses `PLA-S` and support for PA uses `PA-S`. BamDude uses the Bambu support family ID or an explicitly declared support type. Custom profiles with “Support” in the name keep their declared material. This applies when you configure a slot or assign a spool from either inventory. Print matching checks these types separately from ordinary PLA and PA. AMS Backup can still normalize the color, and keeps the support type.

After reconnecting, the printer may report the material before the family ID or color. BamDude keeps the spool linked when the reported details still match. A matching base material preserves an existing support type while the family ID is missing. BamDude checks again when the family ID or color arrives. If the printer confirms the same RFID spool, BamDude updates only the details the printer reports.

For assignments made with an API key, **Manage Inventory** permits the assignment and **Use Bambu Cloud** permits using the active owner's cached cloud preset. BamDude checks the owner's cloud permission again when it configures an empty slot after a spool is inserted. A local preset's Bambu Cloud copy is available to the account that pushed it. A preset from Orca Cloud can identify the family, and the slot uses a compatible Bambu preset when one is available. If the assignment has no usable private preset, BamDude can use a shared preset or the material's Generic profile. Automatic K-profile selection uses the family selected for the slot before AMS backup compatibility is applied.

## :material-link: Related pages

- [Cloud Profiles](/features/cloud-profiles/) — the Bambu Cloud tab, sign-in and preset CRUD
- [Orca Cloud](/features/orca-cloud/) — pairing and profile sync
- [Spool Inventory](/features/inventory/) — the spool form the picker lives in
- [K-Profiles](/features/kprofiles/) — calibration values that auto-match by family
