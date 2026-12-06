---
title: "AMS & Humidity"
heading: "AMS & Humidity Monitoring"
description: "Monitor AMS filament systems, humidity, and remote drying"
---

BamDude provides comprehensive monitoring for your AMS (Automatic Material System) units.

**AMS Lite works with both A1 and A1 mini.** Both models support slot configuration, filament selection for printing, inventory/Spoolman assignments and the printer's filament-backup groups. An external spool is also supported; A1 mini is not restricted to external feeding.

On A2L, the printer card can show a regular AMS and an AMS Lite together. A partial status update changes the reported slots and keeps the other slot details. When you configure the external spool on A1 or A1 mini, a color-only update keeps the material visible. BamDude confirms the preset when the external slot reports its filament ID. On H2D, a status update for one external holder keeps the other holder visible.

Features depend on the connected unit: AMS Lite supports [RFID identification of Bambu filaments](https://eu.store.bambulab.com/en-cz/products/ams-lite), but does not provide humidity readings or active drying. Those controls apply only to hardware and firmware that support them. A missing humidity or drying control does not mean AMS Lite is unsupported.

---

## :material-tray-full: AMS Slot Status

Each AMS slot displays:

- **Filament color** -- Visual color swatch
- **Material type** -- PLA, PETG, ABS, etc.
- **K value** -- Known pressure-advance calibration, such as `K 0.024`, directly on the slot card; no guessed default when calibration is unknown.
- **Remaining** -- Estimated filament left
- **Active** -- Currently feeding indicator
- **Print slot** -- While a print is running or paused, every AMS and AMS-HT slot the job draws from carries a small green **P1**, **P2**, … badge in its corner — the number of the print's own filament slot mapped to that tray. It is read from the print's slot mapping, so it marks all the slots the job uses, not only the one feeding at the moment.
- **Slot number** -- 1-based number with auto-contrast text

### RFID Re-read

Where the slot menu offers RFID re-reading, use it to refresh a tagged spool after a change. AMS Lite also identifies Bambu spools by RFID; untagged and third-party spools can be configured manually. The visibility of an auto-read setting is separate from the presence of an RFID reader.

The result is reported as it happened: when the printer refuses the read, BamDude shows the refusal — with the printer's reason where it gives one — instead of a success message.

### Configure AMS Slot

For repeated loading of full, untagged reels, the optional per-printer [automatic stock assignment](/features/inventory/#automatic-stock-assignment) links a spool from a selected inventory group when insertion is observed. The guide covers setup, manual/RFID priority and returning a partial reel after runout.

Manually configure slots for third-party filaments:

1. Hover over a slot, click the menu
2. Select **Configure Slot**
3. Choose a **filament family** — the same identity Bambu Studio uses; see
   [Filament Families](/features/filament-families/)
4. Select a matching K profile
5. Optionally set a color. **Manufacturer colors** offers catalog shades for
   the exact selected family, even if you do not own a spool yet. **Colors from
   your spools** separately shows distinct colors of your non-archived spools
   linked to that family. Quick colors and manual input remain available.

The **Manufacturer colors** group appears only when the color catalog contains
that exact series. If it has no matching series, use your spool colors, the
quick palette or manual input.

For example, choose **Bambu PETG HF → Cream** from Manufacturer colors for that
product's exact shade. Generic Cream in the quick palette is a different RGB.
The catalog does not mix product series or guess a palette for an unrecognized
custom family. Choosing a catalog color does not assign an inventory spool.

**Reset Slot** in the same dialog clears the slot's filament setting on the
printer; the slot reads as unconfigured until you set it again. It asks for
confirmation first, and it is disabled while a job is on the printer (running,
paused, preparing or slicing) — the API refuses it with **409** as well.

A slicer sends a slot's filament and its K-profile as two separate commands, and
an API client can do the same: `POST /api/v1/printers/{id}/slots/{ams}/{tray}/filament`
sets the filament and leaves the K-profile as it is, and `…/k-profile` selects a
K-profile (`cali_idx`; −1 is the printer's default K) and leaves the filament as it
is. **Configure Slot** sets both together.

The per-printer preset and its temperatures are resolved from the catalog for
the printer and the **nozzle actually fitted** — with a 0.6 mm nozzle the tray
gets the 0.6 mm preset, and on a dual-nozzle H2D each AMS resolves against the
nozzle that feeds it. A custom family is only sent to printers that declare
support for user presets; others receive a system family of the same filament
type. A profile/nozzle mismatch is what makes the printer reject a print
with the cryptic *"Failed to get AMS mapping table"* — the queue catches that
mismatch before uploading and fails the item with an actionable message
instead.

:::tip[Assignments are confirmed, not assumed]
Assigning a spool from Inventory, or configuring a slot here, is not
reported as done the moment the command is sent. BamDude reads the AMS
telemetry back and tells you the outcome:
**loaded** when the tray echoes the filament you assigned, a **warning** when
the filament landed but its flow calibration (K-profile) didn't, and **not
confirmed** if the tray hasn't reported it after about 30 seconds. If the
printer goes quiet it stays silent rather than inventing a failure.

The outcome matters for accounting too: a print only deducts from the
spool on the exact tray it pulls from, so an assignment the tray dropped
would record no filament usage.
:::

:::tip[Slot names come from what is loaded, not from what was sent]
BamDude keeps no memory of which preset was *sent* to a slot. The name
shown for a tray is resolved from the id the printer itself reports,
through the local catalog — which works offline and stays correct when the
slot is changed from Bambu Studio or the printer's screen.
:::

### Slots showing "?" instead of "Empty"

A spool with no readable RFID is reported by a standard AMS with no filament type
at all — structurally identical to a genuinely empty slot. BamDude uses the same
authoritative "a spool is physically here" signal Bambu Studio does, so:

- **"?"** — a spool is present but unidentified. Click **Configure Slot** to tell
  BamDude what's loaded.
- **Empty** — the slot really is empty.

A slot the printer reports blank while a spool is assigned to it in BamDude — after a runout, for example, when a new reel was put in and assigned — shows that spool instead of "?". The slot is drawn in the spool's colour, and its hover card names the spool, notes *Assigned in BamDude; the printer has not taken it yet*, and offers **Replace spool** and **Unassign**. A slot that is feeding a print gets its setting once the print is over; any other slot is configured at once. A "?" slot with no spool assigned offers **Assign Spool**.

### When a print pauses on a filament runout

The printer's own message says to reload *"the same AMS slot"*, which is wrong
whenever **AMS Filament Backup** is on: the firmware won't re-accept the depleted
slot and has already moved to the next compatible one.

BamDude reads the printer's target and previous slot during the pause and
highlights both on the AMS graphic — amber (with a small ↓ marker) on the slot
that needs filament, red on the slot that ran out — while the HMS error dialog
spells both out in words. Where the slot genuinely can't be pinned down (an
ambiguous multi-AMS layout) it says so and points you at the printer screen
rather than naming the wrong slot.

### Pre-population for configured slots

When you open the Configure AMS Slot modal for a slot that already has a configuration, BamDude pre-populates the form so you can review or tweak without starting from scratch:

- **Filament family** — the family is pre-selected by resolving the `tray_info_idx` the printer itself reports through the local catalog.
- **Colour** — the colour picker is pre-populated with the slot's current filament colour, resolved against the [`color_catalog`](/features/inventory/#colour-catalog).
- **K-profile** — the active pressure-advance profile is pre-selected by matching the slot's `cali_idx` to the available [K-profile](/features/kprofiles/) entries.

### Multi-AMS Support

On supported printer/AMS combinations, multiple units provide additional slots. AMS Lite on A1 and A1 mini provides four slots in one unit; do not apply the four-unit limit of a full AMS setup to AMS Lite. External feeding is available independently of whether an AMS is attached; the print's feed policy decides which source may be used.

On the printer card the filament section has three rows, each laid out by the card's own width: regular AMS units up to two per row, AMS-HT units in a row of their own up to three per row, and the external spool(s) in a row of their own. A card too narrow for that shows fewer per row rather than squeezing the slots, and the units grow with the L and XL card sizes. A unit is an AMS-HT by its unit number, not by how many trays it lists — a regular AMS that reports a single tray stays among the regular units with all four slots.

### Assign Spool from Inventory

The AMS slot menu's **Assign Spool** option pairs a physical inventory row (from [Filament](/features/spoolman/)) with the slot. The picker includes:

- **RFID-detected spools** — Bambu Lab tags read on the slot.
- **Manually-added inventory rows without RFID** — refills, third-party brands, untagged spools. A spool needs no slicer profile name to be offered, and a partial material match is enough (a `PLA` spool shows up for a `PLA Basic` slot, and vice versa).
- **External slots (`amsId 254/255`)** — those have no RFID reader so the picker shows the full inventory.

A spool sits in one slot only: assigning it removes it from any other slot it was still recorded in. The assignment is refused when that other slot is feeding a running print.

:::tip[Filter by slicer filament name]
When a 3MF is loaded on the printer, the picker can be filtered by the slicer's expected filament profile (extracted from the active 3MF). Narrows the list to spools that match the print's required material — drops the chance of accidentally assigning a wrong spool. Toggle off the filter to see the full list, with a one-line warning when material doesn't match.
:::

### When a slot reads empty

While nothing prints, a slot that reports no spool loses its assignment — the reel was taken out. A single "empty" report is not enough for that: the spool is unlinked only when the slot is still reported empty about 25 seconds later, so a one-off status message that shows a loaded AMS as empty takes nothing out of it. During a print an emptied slot is a runout, and the spool stays assigned.

An AMS that is unplugged keeps its spools: they stay assigned for when the unit comes back.

### Load / Unload from a slot

Drive **Load** and **Unload** directly from any AMS slot — AMS-HT included — or external spool — no walk to the touchscreen:

1. Hover over the slot on the printer card.
2. Click :material-dots-vertical: in the slot's hover menu.
3. **Load** to feed the tray, **Unload** to retract it.

**Unload** acts on the slot whose menu you used. On a two-nozzle printer with both nozzles loaded it unloads the nozzle fed from that slot; if no nozzle is loaded from it, BamDude says so and sends nothing.

:::note[With a Filament Track Switch]
Either nozzle can be fed from any slot, so **Load** asks which one — as Bambu Studio does. Nothing is preselected, and a nozzle already loaded from that slot is greyed out. While the switch is not set up on the printer (every AMS assigned to an inlet on its Manual AMS Setup screen), or right after a reconnect before the printer has confirmed the switch is still there, BamDude refuses the load instead of sending one the printer would drop. Printers without a switch load in one click.
:::

:::note[Availability]
The Load / Unload menu is hidden while the printer is `RUNNING` — wait for idle.
:::

:::note[H2D dual-extruder behaviour (Ext-L / Ext-R)]
The H2D has two external spool positions — **Ext-L** (feeds left nozzle) and **Ext-R** (feeds right nozzle). Each is loaded against its own nozzle's actual current temperature (matches BambuStudio behaviour); a 215 °C fallback is used if the target nozzle reports cold or unknown.
:::

:::caution[Permission]
Load / Unload requires the `printers:control` permission — same scope as start / stop / pause / resume.
:::

### Custom AMS labels

Give your AMS units friendly names so you can tell them apart in multi-AMS setups.

1. Hover the AMS label (e.g. `AMS-A`) on the printer card → AMS info popover appears.
2. The popover surfaces:
   - **Serial Number** — the hardware serial reported over MQTT.
   - **Firmware Version** — parsed from the printer's `get_version` response.
   - **Friendly Name** — editable text field.
3. Type a name (e.g. *Silk Colours*, *Workshop AMS*) → press **Enter** or click **Save**. Clear the field + save to remove the label.

An AMS Lite shows its serial number and firmware version in the same popover.

A name longer than the unit's header — on an AMS or an AMS-HT — stays on one line and ends in "…"; the full name is in the same popover.

**Labels persist by AMS serial number, not slot position** — move an AMS between printers and the label follows it. If the AMS serial isn't reported (older firmware), BamDude falls back to a `(printer_id, ams_position)` key. Custom labels appear in the [Inventory](/features/inventory/) location column too, so finding spools across a print farm is one glance.

Editing labels requires the `printers:update` permission.

---

## :material-cog: AMS Settings Dialog

A per-printer dialog that mirrors **Bambu Studio → AMS Settings**. Click the :material-cog: gear icon in the **Filaments** section header on a printer card.

Toggle the same AMS-level behaviours Bambu Studio exposes — without leaving BamDude.

- **Insertion update** — read RFID automatically when you insert a new Bambu Lab spool (~20 s).
- **Power on update** — re-read RFID at printer startup (~1 minute, rolls spools).
- **Update remaining capacity** — let the AMS estimate how much filament is left on Bambu Lab spools.
- **AMS filament backup** — auto-switch to another spool with the same properties when the active one runs out.
- **Air printing detection** *(A1 / A1 Mini only)* — abort the print on clog / grind events to save time and material.
- **Calibrate AMS** — issues `M620 C<ams_id>` to one of the connected AMS units. Same routine as the printer-screen calibrate.
- **AMS Type** *(A1 only)* — switch the connected AMS between **FULL** and **LITE** firmware. Requires a printer-side firmware update (~30 s). Confirm dialog warns before sending.
- **Arrange AMS Order** *(H2D family)* — sends an `ams_reset` to clear the connected-AMS ID sequence; the printer expects you to then physically disconnect and reconnect units in the desired order.

### Visibility — what shows up depends on the printer

Each row is gated by what the printer actually supports — there's no point showing **AMS firmware type** on an X1C, or **air-print detection** on a P1S.

Most of this is answered by **the AMS attached right now** and its firmware reports, not by the printer model alone. Both A1 and A1 mini can use AMS Lite. The table describes settings shown by BamDude, not a hardware purchasing guide: a hidden insertion-update switch does not mean the unit lacks RFID.

| Row | X1 family | P1 / P2 / X2D | A1 + AMS Lite | A1 + full AMS | A1 mini + AMS Lite | H2D family |
|---|---|---|---|---|---|---|
| Insertion update | yes | yes | — | yes | — | yes |
| Power on update | yes | yes | yes | yes | yes | yes |
| Update remaining capacity | yes | yes | — | yes | — | yes |
| AMS filament backup | yes | yes | yes | yes | yes | yes |
| Air printing detection | — | — | yes | yes | yes | — |
| AMS firmware type | reported list only | reported list only | reported list only | reported list only | reported list only | reported list only |
| Arrange AMS order | — | — | — | — | — | yes |
| Calibrate AMS | when ≥1 AMS connected, all models |

Two rows behave in ways worth knowing:

- **Insertion update** appears only once the printer has actually reported the setting. Before that — and on a machine with no AMS at all — the row stays hidden rather than being offered on the strength of the model name.
- **Update remaining capacity** can also be suppressed by the printer itself: some firmware supports the feature but asks that the control not be shown, and BamDude honours that.

### State source of truth — the printer

BamDude does **not** persist a "desired state" on its side. The state shown in the dialog comes from the printer's MQTT push (`print.cfg` hex bitfield for the four main flags + `print.ams.*` for older firmware fallback). When you toggle a checkbox, BamDude publishes the matching MQTT command (`ams_user_setting` for the first three, `print_option` for backup / air-print, `M620 C<id>` for calibrate, `mc_for_ams_firmware_upgrade` for firmware switch, `ams_reset` for reorder) and starts a 3-second hold so the row doesn't flicker between optimistic and confirmed values.

If the printer drops a setting (factory reset, firmware update wipe), BamDude reflects that — there's no reconciliation. Open the dialog again and re-toggle.

### Permissions and audit

The gear icon only appears for users with the `printers:options` permission (**Printer Options**). The same permission gates the `POST /api/v1/printers/{id}/ams/settings` endpoint, and an API key holds it under **Can control printer**. Switching the **AMS firmware type** also needs `printers:update`, which an API key never has.

Every applied change writes one row to the `ams_setting_audit` table — `(printer_id, user_id, action, payload_json, sequence_id, result, error_message, created_at)`. No in-UI viewer yet; query the table directly if you need to answer "who turned RFID auto-read off last Thursday?"

:::caution[Destructive actions]
**AMS firmware type** and **Arrange AMS order** carry confirm dialogs because they're not pure toggles — firmware switch forces a ~30 s AMS reboot, and reorder invalidates the current AMS ID sequence (you must physically reconnect units afterwards). Read the confirm text before clicking through.
:::

### AMS Filament Backup badge

The **Filaments** section header on each printer card carries a small **AMS Filament Backup** badge (:material-repeat:) so you can see the auto-switch state without opening the dialog:

| Badge | State |
|---|---|
| Green | Backup **on** — the AMS auto-switches to another matching spool on runout |
| Grey | Backup **off** |
| Faded grey | **Unknown** — the printer hasn't reported the flag yet |

Click the badge to jump straight to the AMS Settings dialog where the toggle lives (needs `printers:options`; otherwise it's read-only).

---

## :material-shuffle-variant: AMS Backup compatibility emulation

AMS filament backup only merges slots the printer considers interchangeable, and it judges that from what each slot says it holds — same filament profile, same colour. Two rolls of the same PLA in slightly different shades, or the same material from two brands, are never grouped, so a runout stops the print even though the next slot holds something you would happily have finished the plate with.

**AMS Backup compatibility** is a per-printer, **off-by-default** policy that lets BamDude tell the printer a deliberately different filament profile for **manually assigned** spools, so its firmware treats several compatible spools as one auto-refill backup group. The controls live in **Edit Printer** on the Printers page:

| Control | What the printer is told |
|---|---|
| **Advertise one canonical colour to the AMS** | Every eligible slot is reported as one colour you pick — an opaque colour, so there is no transparency for the firmware to disagree about. |
| **Advertise the Generic family of the base material** | Every eligible slot is reported as the Generic family of its material — **PLA**, **PETG**, **ABS**, **ASA** or **TPU**. |

Either switch works on its own; together they group the widest set.

:::caution[Only what the printer is told changes — your inventory is untouched]
The spool in BamDude keeps its real colour, brand, material and accounting. [Filament routing](/features/filament-routing/), dispatch, [Auto-Queue](/features/auto-queue/) and filament consumption all keep matching the **real** spool. The advertised profile exists on the wire to the printer and nowhere else — nothing in your inventory is rewritten, and no statistic changes.
:::

### What is never advertised differently

- **RFID-tagged spools.** The tag is the spool's identity and the firmware trusts it, so a spool the reader recognises is always reported as itself.
- **External spool slots.** They sit outside the AMS's backup logic entirely.

Both are skipped silently — those slots keep advertising the real spool whatever the policy says.

### Applying it to slots already assigned

Switching the policy on does not go back and rewrite slots that were configured earlier; it applies to assignments made from then on. To bring existing slots in line, open the **AMS Backup** dialog on the printer card and use **Apply to assigned slots**.

It previews before it acts. Every slot is listed with the reason it got:

| Preview line | Meaning |
|---|---|
| **Will apply** | the slot is eligible and what the printer would be told differs from what it is told now |
| **Will revert to the real spool** | the policy no longer covers this slot, so it goes back to advertising the real spool |
| **Not sent — printer refused or offline** | the change did not reach the printer; that slot is left exactly as it was |

Nothing is sent until you confirm, and the button refuses to run while a print is in progress.

:::tip[The same button is the rollback]
There is no separate undo: switch the policy off, run **Apply to assigned slots** again, and every slot returns to advertising its real spool.
:::

### Seeing the difference

Where the advertised profile differs from the real spool, the slot card carries an **AMS sees: …** badge showing what the printer was told. That badge is the only place in the interface where the divergence is visible — everywhere else you see the spool as it really is, which is what you want when you are counting grams and colours.

### Proof that it worked

**The printer decides the grouping, not BamDude.** All the policy does is describe the slots; the firmware then applies its own rules to the description.

:::note[An acknowledgement is not a group]
The printer accepting the setting only proves it accepted a value. The **only** proof that a backup group actually formed is the grouping the firmware itself reports back. If it declines to merge the slots, the dialog says so — RFID identity and the firmware's own compatibility rules still apply on top of anything we advertise.
:::

---

## :material-lan: AMS Discovery & Wiring

BamDude auto-discovers AMS units when a printer connects — no manual configuration. Updates flow in whenever the AMS configuration changes (a unit added / removed / re-cabled).

A unit the printer itself reports as gone leaves the printer card and, through a [Virtual Printer](/features/virtual-printer/), the slicer. Its spools stay assigned to their slots: plug the AMS back in and they are still there. A different reel in one of those slots is noticed as usual.

### AMS 3H and AMS 3P (H3C, P3C) {#rack-ams}

The H3C and the P3C have one toolhead and a rack of hotends — nine and seven
PrintTools. Their AMS (the AMS 3H, and the P3C's AMS 3P) is one unit with a slot
per PrintTool: slot *n* feeds PrintTool *n*. The card draws it across the whole
row, slots 1 … 9 (1 … 7), with the slots of its drying zone framed and the
zone's temperature and humidity beside it. Each PrintTool also has its own
external input, shown as `Ext-1` … `Ext-9` in PrintTool order. There are no
L / R badges: these printers have one toolhead.

Spools can be assigned to these slots — from the built-in inventory or
Spoolman — and BamDude configures the slot on the printer as Bambu Studio does,
the external inputs included; *Configure slot* on the card does the same, the
slot's K-profile included (the K values offered are those of the slot's hotend
— see [K-Profiles](/features/kprofiles/#direct-rack)).

The slot menu and an input's menu load, unload and re-read RFID as Bambu Studio
sends it, for a slot of an AMS bound to a hotend too. Each action is offered
when the printer can take it and otherwise shows why (no hotend in the dock, the
rack reading or moving the hotend, a filament change running, an unknown
filament to load). The AMS 3H feeds a slot by itself but does not pull filament
back, and the AMS 3P and the inputs do neither: while a change runs the card
shows **Filament change in progress** with the step the printer waits for —
*Please manually pull out the filament from slot 3.*, *…insert the filament into
the loading port of hotend 3…* — and **Retry** (when the change stopped on an
error) and **Stop** (not while printing or calibrating). A load into a chamber
warm enough to soften that filament asks first (**The chamber is warm**,
**Continue loading**). An input re-reads RFID only for a TPU285 hotend, with its
rack slot empty; an AMS 3P has **Read all slots (RFID)**.

The AMS 3H dries the slots of its drying zone, and an AMS 3P its drying module
when one is fitted (slots 1 and 3) — see
[Remote AMS Drying](#remote-ams-drying). A
finished print is charged to the slots it used; PrintTool 1's input counts once
the toolhead reports it as the slot in use. How a print is matched to these
slots: [Direct-connected rack](/features/filament-routing/#direct-rack).

### Dual-nozzle wiring {#dual-nozzle-wiring-h2d-h2d-pro}

On dual-nozzle printers each AMS unit is physically wired to either the left or right nozzle. BamDude shows the wiring diagram on the printer card so you can plan multi-material prints.

### Nozzle-aware filament mapping

For a sliced 3MF, BamDude matches the selected plate's used-channel nozzles against current physical AMS and external-feed bindings. If no suitable source exists, the job does not fall back to an arbitrary slot on the other nozzle.

**L / R** badges in the dialog show bindings. The check before start applies to Auto-Queue, specific-printer queues, and repeats. It covers supported dual-nozzle models generally, including mixed AMS + external and separate external feeds when the file and printer permit them.

Unknown AMS state is different from confirmed absence of AMS. Fresh information is required after reconnecting. See [Filament Routing](/features/filament-routing/) for complete examples and color rules.

### Filament Track Switch (FTS) — full support

The Filament Track Switch is an external dual-nozzle accessory that sits between an AMS and the printer's extruders, dynamically routing any AMS slot to either nozzle. With FTS, the AMS is no longer wired to a single extruder.

**FTS is fully supported end to end.** BamDude reads its live state, presents the valid sources in the mapping picker, checks a complete assignment in the preview, and enforces the same topology in printer queues, Auto-Queue, repeats and the final command before print. The external-holder restriction below is the printer firmware's own supported-topology limit, not a partial BamDude implementation.

BamDude treats the firmware's `print.aux` bit 29 as the authoritative FTS presence signal. It keeps compatibility with an older positive `print.device.fila_switch` report when that bit is absent, but a reported removal clears the accessory state rather than leaving a stale switch on screen. With FTS, BamDude **auto-suppresses the per-nozzle filter for AMS sources** in the print modal:

- **Without FTS** — each AMS feeds a fixed nozzle, dropdown only shows trays on the matching nozzle (prevents the *position of left hotend is abnormal* failure from cross-nozzle assignment).
- **With FTS** — every loaded **AMS** slot is selectable for either nozzle, since FTS handles routing on the fly. The external holders are unavailable: the printer firmware does not support an external-holder print while FTS is installed, even if the holder is physically spliced after the switch.

**Inlet badges:** behind the switch an AMS reaches both nozzles, so instead of a nozzle it is badged with the switch **inlet** it is plumbed into — the one set on the printer's Manual AMS Setup screen. The badge reads **A** or **B**, the inlet's own letter as printed on the switch, in blue rather than the green nozzle badge. It is never **L** or **R**: an inlet can feed either nozzle, and only the switch's outlets are fixed (OUT-A to the left nozzle, OUT-B to the right). The print dialog's slot list carries the same `[IN-A]` / `[IN-B]`. An AMS the switch has not been set up for shows no badge rather than a guess. Changes on the printer screen reach the page live.

**Recommended arrangement:** an inlet is one tube from the AMS through the switch, so two filaments on the same inlet cannot both be in it — loading one pulls the other all the way back to its AMS, even out of the other nozzle. On printers with AMS preload, the outgoing filament stops at the switch and the next one is fed up in the meantime, but only across the two inlets. The slicer works out which filaments belong behind which inlet and stores it in the sliced file; the print dialog compares that with where your spools are, times the difference the way Bambu Studio does, and — only when a move saves at least a second — says which filament to move to an AMS on which inlet and how much time it saves. A print that runs on one nozzle usually needs no split at all, and then the dialog says nothing. It is advice, never a block. Files sliced without this data (older Bambu Studio, other slicers) get no advice.

On models whose firmware declares the extra left-nozzle TPU check, a plain `TPU` job on the left waits until that firmware capability is positively reported. The same job on the right needs no extra FTS check. A material merely named `TPU-AMS` is not treated as plain TPU.

---

## :material-water-percent: Humidity Monitoring

| Level | Status | Action |
|:-----:|--------|--------|
| < 20% | :material-check-circle:{ style="color: #4caf50" } Excellent | None needed |
| 20-40% | :material-check-circle:{ style="color: #8bc34a" } Good | None needed |
| 40-60% | :material-alert:{ style="color: #ff9800" } Fair | Consider drying |
| > 60% | :material-alert-circle:{ style="color: #f44336" } High | Replace desiccant |

Configure custom warning thresholds in **Settings → Filament → General → AMS Display Thresholds** (**Humidity**: **Good (green)** and **Fair (orange)**).

### Per-filament thresholds

The single Fair / High band above is a global default. You can also set **per-filament-type** auto-dry / alarm humidity thresholds under **Settings → Filament → General → AMS Display Thresholds → Per-Filament Humidity Thresholds** (`ams_humidity_thresholds`) — PLA, PETG, TPU, ABS, ASA, PA, PC, PVA, plus a `default` catch-all. When one AMS holds several materials, BamDude resolves to the **strictest (lowest)** threshold across all loaded spools, so the most moisture-sensitive filament in the unit sets the trigger. Empty slots contribute no constraint; unknown types fall back to `default`, then to the global Fair threshold.

### Temperature alarm

The AMS card colours its temperature by the **Good** and **Fair** bands (`ams_temp_good` / `ams_temp_fair`). The notification has its own threshold, **Alarm above** (`ams_temp_alarm`) under **Settings → Filament → General → AMS Display Thresholds** (**Temperature**): leave it empty and the alarm fires above Fair; set it higher (say 45 °C) and a warm room turns the card amber without paging you every hour. A value of 0 or less is ignored and falls back to Fair.

No temperature alarm is sent while an AMS is **drying**, nor while it **cools down** afterwards: the firmware's own drying state (`dry_time`, and `dry_status` Checking / Drying / Cooling) holds the alarm back, and the hold ends as soon as the unit reads at or below the alarm threshold again — or after two hours if it never does. A heater that has lost control (`dry_status` 6) is never treated as drying heat. The hold survives a restart. Humidity alarms are unaffected — humidity falling is the point of drying.

---

## :material-fire: Remote AMS Drying

Control AMS drying directly from BamDude for AMS 2 Pro and AMS-HT units — start, monitor, stop without touching the printer's screen.

### Supported hardware

Remote drying needs an AMS with an internal heater. The original AMS (no heater) can be monitored but not dried.

| AMS type | Module key | Max temperature | Drying support |
|---|:---:|:---:|:---:|
| AMS 2 Pro | `n3f` | 65 °C | :material-check: |
| AMS-HT | `n3s` | 85 °C | :material-check: (recommended for PA / PC / PVA) |
| AMS 3H (H3C) | — | 85 °C | :material-check: its two-slot drying zone |
| AMS 3P (P3C) | — | 75 °C | :material-check: with the drying module fitted, slots 1 and 3 |
| AMS (original) | `ams` | — | :material-close: monitoring only |

### Printer firmware requirements

| Printer | Min firmware | Notes |
|---|:---:|---|
| X1 / X1C | 01.09.00.00 | |
| P1P / P1S | — | :material-close: **screen-only** — see below |
| H2D | 01.02.30.00 | |
| H2C | 01.02.00.00 | |
| H2D Pro | any | No version gate |
| X1E | any | No version gate |
| P2S, A1, A1 mini | — | :material-close: not supported |
| H2S | — | :material-close: not supported |
| H3C, P3C | any | Not while printing |

For models not listed above (future hardware), BamDude lets the drying command through. If the printer's firmware doesn't support it, the call fails gracefully without side effects.

:::caution[P1P / P1S: drying can only be started at the printer]
Bambu's own P1 manual is explicit — *"P1S connected AMS drying functions may only be controlled from the P1S screen."* The firmware accepts the drying command, answers **success**, and then discards it, which is why a P1S with an AMS 2 Pro would sit at zero dry status no matter how many times Start Drying was pressed.

BamDude does not send a command it can't fulfil. **The flame button stays on the card**, disabled, with a tooltip explaining that drying here is screen-only — the point is to learn *where* to dry, not to watch the control quietly disappear. A cycle you start at the printer still shows in BamDude with its live countdown, because the state can be read; only the Stop button is hidden, since a P1 ignores stop exactly as it ignores start. Queue auto-drying and ambient drying skip P1 printers for the same reason.
:::

### Power supply requirements

AMS 2 Pro and AMS-HT need an external power supply (PSU) to run the heater. Without one, the AMS can monitor humidity but can't actively dry.

| Hardware | Idle draw | Drying draw | PSU recommendation |
|---|:---:|:---:|---|
| AMS 2 Pro × 1 | ~5 W | ~80 W | Bundled adapter is sufficient |
| AMS 2 Pro × 4 | — | ~320 W | Dedicated bench PSU; do **not** chain through the printer |
| AMS-HT × 1 | ~5 W | ~120 W (heating) | Bundled adapter |

The printer firmware reports power constraints via `dry_sf_reason` per AMS unit. BamDude reads these and disables the drying button with a "Power required" tooltip when any of the codes below are active. This applies to manual drying, queue auto-drying, and ambient drying — the scheduler skips AMS units with active reasons.

#### `dry_sf_reason` codes

| Code | Reason | Description |
|:---:|---|---|
| `0` | Task occupied | Printer is busy with another operation |
| `1` | Insufficient power | Too many AMS units drying simultaneously — disconnect others or add PSU |
| `2` | AMS busy | AMS is performing another operation |
| `3` | Consumable at outlet | Filament detected at AMS outlet |
| `4` | Initiating | Drying is already starting up |
| `5` | Not supported in 2D mode | Cannot dry in current mode |
| `6` | Already drying | Drying session already active |
| `7` | Upgrading | Firmware update in progress |
| `8` | Need plugin power | No external PSU connected — plug in the AMS power adapter |

:::caution[PSU not connected (most common cause)]
The drying button's tooltip names what blocks drying, in the order the operator has to act: the power adapter first (`dry_sf_reason` 1 or 8 — connect the external power adapter to your AMS unit), then filament at the AMS outlet (3 — retract it), then anything else. The server refuses a drying command with the same priority. The button still opens — with **Now** switched off — so a cycle can be [scheduled](#scheduled-drying) for when the unit is ready.
:::

### HMS error codes (AMS power)

Power-related issues also surface as HMS (Health Management System) errors in the printer's HMS panel. `XX` represents the AMS unit index (`00`–`07` for units A–H).

#### AMS 2 Pro range (`07XX_*`)

| HMS code | Description |
|---|---|
| `07XX_9200_0002_0003` | Heater fan 1 can't start — PSU not connected |
| `07XX_9300_0002_0003` | Heater fan 2 can't start — PSU not connected |
| `07XX_9800_0002_0001` | PSU voltage too low |
| `07XX_9800_0002_0002` | PSU voltage too high |

#### AMS-HT range (`18XX_*`)

| HMS code | Description |
|---|---|
| `18XX_2500_0002_0001` | Using printer power instead of dedicated adapter — connect the AMS-HT PSU |
| `18XX_9200_0002_0003` | Heater fan 1 can't start — PSU not connected |
| `18XX_9300_0002_0003` | Heater fan 2 can't start — PSU not connected |
| `18XX_9800_0002_0001` | PSU voltage too low |
| `18XX_9800_0002_0002` | PSU voltage too high |

### Starting a Drying Session

1. Click the :material-fire: flame icon in the AMS card header
2. Select filament type, temperature, and duration (1–72 hours)
3. Optionally enable spool rotation
4. Click **Start**

:::note[You're told whether it actually started]
A printer's acknowledgement only means the command was *taken*, not that the AMS began drying. You get a **"Drying command sent"** confirmation immediately, and if the unit hasn't actually started within 30 seconds — or reports an error — a warning says the printer accepted the command but the AMS never started drying.

Each AMS is watched separately, so starting a cycle on a second unit doesn't lose the first one's result, and a unit still cooling down from a previous cycle isn't mistaken for one that just started.
:::

:::tip[Drying badge]
While a cycle is active, the AMS card shows a **Drying** badge with the active filament and target temperature — e.g. *Drying · PETG @ 65°C* — alongside the time remaining, so you can see what's cooking at a glance. Bambu only echoes the drying time on later pushes, so BamDude caches the filament + target locally when it starts the cycle.
:::

A cycle that has run at least half its time stamps every spool assigned to a slot of that AMS with a **Last dried** date, and the spool keeps it when it moves to another AMS or onto a shelf — see [Inventory](/features/inventory/).

### Drying not running

A printer can accept a drying command, keep the countdown and not heat — its power budget is spent, or a print is in progress. BamDude recognises such a timer by the countdown itself: a running cycle ticks down every minute, so a remaining time that has not changed for more than 150 seconds while the AMS reports no drying phase is a timer with no cycle behind it.

The AMS card then shows a grey **Drying not running** bar instead of the **Drying** badge and its countdown. From there you can take the timer off with **Stop Drying**, or open the flame button and start a fresh cycle. The rest of BamDude treats the unit as not drying:

- **The queue does not wait for it** — a parked timer never reaches zero by itself, so it holds no job even with **Wait for drying to complete** on.
- **A scheduled run** is stopped and reported as **did not happen** — or counted as done when it had already run nearly its whole time (the last tenth). Under a running print it yields like any other scheduled cycle and comes back after the print.
- **Auto-drying** stops a cycle of its own that parked and tries again later. After two in a row it pauses auto-drying for that unit and sends a notification that says the unit did not heat and points to **Stop Drying** and the AMS power, not to the threshold (template **AMS Auto-Drying Not Heating**, on the same **Auto-Drying Suspended** switch); a humidity reading back at or below the threshold resumes it. Such cycles are counted apart from cycles that dried nothing, so one of each does not pause the unit. A timer somebody else set is left as it is.

### Queue Auto-Drying

Automatically dry filament between scheduled prints when humidity exceeds the threshold.

- Enable in **Settings → Filament → General → AMS Display Thresholds → Queue Auto-Drying → Enable auto-drying** (`queue_drying_enabled`).
- **Non-blocking** (default, `queue_drying_block=false`) — drying runs in the background; prints in the queue take priority.
- **Blocking** (**Wait for drying to complete**, `queue_drying_block=true`) — the queue stalls until drying completes. Use this when you really want a dry spool before the next print starts and don't mind the wait. Blocking does not stop drying ahead of a later job: only a job that could start right away keeps a new cycle from starting on its printer — a job scheduled for later, waiting for a manual start or sitting in a paused queue does not. While a cycle holds a printer's queue, the [Auto-Queue](/features/auto-queue/) prefers an equally suitable printer that is not held, and the farm forecast counts the rest of the cycle as a wait for that printer — whichever kind of drying holds it: queue auto-drying, ambient drying or a scheduled run.
- Per-filament temperature + duration come from the configurable presets (**Settings → Filament → General → AMS Display Thresholds → Drying Presets**), not hard-coded defaults — AMS 2 Pro and AMS-HT have separate columns since they reach different temperatures.

#### Detailed flow

1. The scheduler watches every idle printer that has at least one **scheduled** queue item due within the next **12 hours** — items in pure "Queue Only" mode don't trigger auto-drying, and a job scheduled for next week does not keep the AMS drying until then. A scheduled Auto-Queue job for "any printer of a model" counts too, on every printer that could take it.
2. For each AMS unit, BamDude reads the live humidity over MQTT.
3. If humidity exceeds the **Fair (orange)** threshold from Settings, drying starts using the per-filament preset (see below). Drying ahead of a scheduled job starts at once — the [sustained-humidity wait](#wait-for-sustained-humidity) does not apply to it.
4. A cycle that has started runs for its preset duration. It is not cut short when the humidity reading drops: the reading is unreliable while the heater runs.
5. After a cycle ends, the unit is left alone for **30 minutes** before its humidity is acted on again. This stops back-to-back cycles when humidity sits right at the threshold.
6. When the next scheduled print is ready to run, any in-progress drying is stopped (non-blocking mode) and the print starts. In blocking mode the queue waits.

#### When auto-drying stops

- The cycle reaches the end of its preset duration
- A scheduled print is ready to start (non-blocking mode)
- The queue item's schedule is removed or flipped to "Queue Only"
- All scheduled items leave the queue
- Auto-drying is disabled in Settings
- The printer is powered off or disconnects

#### Conservative temperature for mixed AMS units

When a single AMS holds **multiple filament types** (e.g. PLA in slot 1 + PETG in slot 2), BamDude picks parameters that won't melt anything:

| Parameter | Rule | Why |
|---|---|---|
| **Temperature** | **Lowest** max-safe across all loaded filaments | PLA at 65 °C is mush — the run is bounded by the most heat-sensitive filament in the unit |
| **Duration** | **Longest** across all loaded filaments | Run long enough to dry the slowest-drying filament |

Worked example: AMS holds PLA + PETG → temperature = 50 °C (PLA cap), duration = 8 h (PETG default). Pure PETG would have used 65 °C / 8 h.

#### Requirements

- At least one **scheduled** queue item due within 12 hours ("Queue Only" doesn't count)
- AMS 2 Pro or AMS-HT (original AMS has no heater)
- Supported printer firmware (see [Printer firmware requirements](#printer-firmware-requirements))
- Humidity above the Fair threshold
- No active `dry_sf_reason` codes (see [`dry_sf_reason` codes](#dry_sf_reason-codes))
- The printer is online and connected to BamDude

If you want drying to run without a scheduled print, see [Ambient Drying](#ambient-drying).

#### Configurable drying presets

Defaults are based on BambuStudio's official filament drying profiles. Edit them under **Settings → Filament → General → AMS Display Thresholds → Drying Presets**; changes auto-save and apply to manual drying, queue auto-drying, and ambient drying simultaneously.

| Filament | AMS 2 Pro temp | AMS-HT temp | AMS 2 Pro duration | AMS-HT duration |
|---|:---:|:---:|:---:|:---:|
| PLA | 50 °C | 50 °C | 8 h | 8 h |
| PETG | 65 °C | 65 °C | 8 h | 8 h |
| TPU | 65 °C | 70 °C | 12 h | 12 h |
| ABS | 65 °C | 80 °C | 12 h | 8 h |
| ASA | 65 °C | 80 °C | 12 h | 8 h |
| PA | 65 °C | 90 °C | 12 h | 16 h |
| PC | 65 °C | 80 °C | 12 h | 8 h |
| PVA | 65 °C | 85 °C | 12 h | 18 h |

:::note[AMS 2 Pro temperature limit]
AMS 2 Pro (`n3f`) caps at 65 °C in firmware. AMS-HT (`n3s`) caps at 85 °C. Setting a higher temperature in the preset is harmless — it's clamped to the hardware ceiling at command time.
:::

:::tip[Composites and nylon]
A composite spool dries — and is judged against the humidity threshold — as its base material: PA6-CF, ABS-GF or PLA-AERO use the PA, ABS or PLA row. Nylon under any of its spellings (NYLON, PA6, PA11, PA12, PAHT, PPA) uses PA. The preheat stage reads the chamber target the same way.
:::

### Scheduled Drying

Plan a drying cycle instead of starting it on the spot. The drying popover (the :material-fire: flame icon on an AMS) has a **When** row:

| Choice | What happens |
|---|---|
| **Now** | Starts immediately. |
| **After delay** | Starts in 1–48 hours. |
| **At time** | Starts at the date and time you pick (your browser's clock). |
| **When free** | Starts as soon as the printer is free. |
| **Repeat** | A schedule: chosen weekdays at a time of day, optionally **Not later than** a second time. |

A schedule runs in **farm time** — the server's time zone, not your browser's. The popover says so when the two differ.

How a scheduled run behaves:

- The flame button opens the popover even while the unit is drying or blocked — only **Now** is switched off then, so the next cycle can be planned. **Stop** stays on the drying bar.
- It starts only on an idle printer and makes the same checks as the drying button: a model and firmware that can dry, the unit's temperature ceiling, no [`dry_sf_reason`](#dry_sf_reason-codes) blocker. While it cannot start it waits, and the printer card says why — printing, offline, power adapter, filament at the outlet. If it can never run on that unit (a model that dries only from its own screen, firmware without drying, a temperature above the unit's ceiling), it fails at once and says so.
- A repeating schedule's run that could not start before its **Not later than** time is skipped for that day and reported. Without one, the window lasts until the schedule's next day.
- An offline printer, or one that has just reconnected and not reported yet, is waited for — never judged by its empty state.
- **Any print that starts on the printer** — from the queue, **Print now**, the printer's screen or the slicer — **stops a scheduled cycle on every model** — even one that can dry while printing, because a scheduled temperature is yours, not the mid-print cap — and the cycle resumes after the print while its window is still open. Whether the queue waits for a scheduled cycle instead is the same **Wait for drying to complete** switch (`queue_drying_block`) that governs auto-drying.
- Auto-drying leaves a unit alone while a schedule holds it.
- A cycle stopped by hand on an idle printer counts as cancelled, not failed; one stopped in its last tenth counts as done. A cycle the AMS accepted but never began counts as **did not happen** and is reported — and so does one whose timer the printer holds without running it (see [Drying not running](#drying-not-running)).
- Days missed while BamDude was down are skipped quietly — no burst of notifications on restart.
- Archiving a printer cancels its waiting runs and pauses its schedules; deleting it removes both.

Under the AMS units the printer card lists what is planned — waiting, running and missed runs with their reason, and the schedules — with cancel / dismiss, edit, pause / resume and delete — changing them takes `printers:control`, and deleting a schedule or stopping a running cycle asks first. **Settings → Filament → General → Drying schedules** shows every schedule of the farm; new schedules are created from a printer card. Editing a schedule while its run waits keeps that night and applies the new settings; moving its time or days re-plans from now.

Three notifications, per provider and per Telegram chat: **Scheduled drying started** and **finished** (off by default — a nightly schedule would send two a night per AMS) and **did not happen** (on by default — a missed night otherwise looks like a dried spool). "On by default" applies to new providers and to Telegram chats that keep the default selection; a provider or chat with its own event selection keeps it exactly as saved, so tick the event there.

API: `GET` / `POST /api/v1/scheduled-dryings`, `DELETE /api/v1/scheduled-dryings/{id}` (cancels a waiting or running run, dismisses a failed or skipped one), `GET` / `POST /api/v1/drying-schedules`, `PATCH` / `DELETE /api/v1/drying-schedules/{id}`. Listing needs `printers:read`, changing needs `printers:control`.

### Ambient Drying

A separate path that doesn't depend on the queue. Enable under **Settings → Filament → General → AMS Display Thresholds → Queue Auto-Drying → Ambient drying** (`ambient_drying_enabled`). On any idle printer where humidity is above the threshold — and has [stayed there for the set time](#wait-for-sustained-humidity) — BamDude starts drying without setting a target temperature — useful as a 24/7 humidity-keeper for an idle farm.

### Continue drying while printing

By default, drying only runs on **idle** printers — starting a print stops any active cycle. Turn on **Continue drying while printing** (`print_drying_enabled`, **Settings → Filament → General → AMS Display Thresholds → Queue Auto-Drying**, default **off**) to let auto-drying also fire *while a print is running*, so a humid spool keeps drying without stalling the queue.

This needs firmware that supports concurrent "Print While Drying". BamDude only offers it on:

| Model | Min firmware |
|---|:---:|
| H2D | 01.03.00.00 |
| H2C · H2S · P2S · H2D Pro | 01.02.00.00 |
| X2D · A2L | 01.01.00.00 |
| X1C | 01.11.02.00 |

A1, A1 Mini, P1P / P1S, X1 (non-C) and X1E are excluded — their firmware rejects the command mid-print anyway (`dry_sf_reason=0`, TaskOccupied).

:::note[Temperature is capped mid-print]
While a print is running, the drying temperature is capped **5 °C below the idle preset**, with a floor of **40 °C** — Bambu warns the drying temperature must stay below the filament's softening point during a print. Example: a PETG preset of 65 °C dries at 60 °C mid-print.
:::

### Wait for sustained humidity

Opening an AMS lid lets room air in, and the humidity reading jumps for a few minutes. So that such a spike does not start hours of heating, auto-drying starts a cycle only after the reading has **stayed above the threshold for a set time**.

| Setting | Where | Default |
|---|---|---|
| **Wait for sustained humidity** | **Settings → Filament → General → AMS Display Thresholds → Queue Auto-Drying** | on |
| **Sustained time (minutes)** | shown while the switch is on; 5–240 | **15** |

Switching **Wait for sustained humidity** off stores `0` (`auto_drying_sustained_minutes`), and a cycle then starts on the first reading above the threshold.

- A single reading back at or below the threshold restarts the count. So does a stretch in which the unit could not be observed — a printer that was offline, for example.
- The wait covers [ambient drying](#ambient-drying) and drying that starts [during a print](#continue-drying-while-printing).
- A printer with a scheduled job ahead (see [Queue Auto-Drying](#queue-auto-drying)) dries at once: that drying has a deadline.
- After a finished cycle the count starts afresh and runs alongside the 30-minute pause that follows a cycle — the two waits overlap rather than add up.

---

## :material-chart-line: Historical Charts

Click humidity or temperature indicators to view historical data.

### Time ranges

| Range | Use case |
|---|---|
| **6 hours** | Recent trends — what just happened |
| **24 hours** | Daily pattern, day-night humidity swing |
| **48 hours** | Extended view — drying-cycle effectiveness |
| **7 days** | Weekly overview — shop-environment baseline |

### Chart features

- **Line chart of slot fill-level over time** — for inventory-tracked spools, the AMS history overlays remaining grams against humidity, so you can see how a sticky filament dried out (or didn't).
- **Min / max / avg statistics** for the selected range.
- **Threshold reference lines** at the Fair / High / Excellent boundaries — easy to see when humidity actually crossed the trigger.
- **Interactive tooltips** show exact value + timestamp on hover.
- **Zoom + pan** to drill into a specific incident.

---

## :material-database: AMS Data Retention

AMS humidity / temperature samples are persisted to the local DB for the historical charts.

| Setting | Default | Range |
|---|---|---|
| AMS data retention | **30 days** | 1–365 days |

Configure under **Settings → General → History retention → AMS humidity and temperature (days)**, or under **Settings → Filament → General → AMS Display Thresholds → History Retention** — both edit the same value. Older samples are pruned by the daily cleanup tick. The minimum is one day — 0 is refused, and the same holds for **Printer temperatures (days)** in the same list.

:::caution[Storage impact]
Longer retention means more rows in `ams_history` and a bigger DB. On a busy farm with 4× printers × 4× AMS × 4 slots updating every 30 s, 90 days is roughly 90 × 86400 / 30 × 64 = ~16 M rows — fine on SQLite WAL with the default page size, but worth keeping in mind if you bump the window way up.
:::

---

## :material-lightbulb: Tips

:::tip[Auto-Drying Between Prints]
Enable queue auto-drying to keep filament dry during long print queues, or enable ambient drying for all idle printers.
:::

:::tip[Desiccant Maintenance]
When humidity consistently stays high, replace or regenerate your desiccant packets.
:::

> Originally based on [Bambuddy](https://github.com/maziggy/bambuddy) documentation.
