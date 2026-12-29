---
title: "Filament Calibration"
description: "BamDude's in-app calibration wizard — pressure-advance and speed/quality towers sliced against your own presets, with Bambu Studio parity"
---

BamDude ships an **in-app Filament Calibration wizard** that tunes per-filament print parameters — pressure-advance K, flow ratio, speed and temperature limits — from inside BamDude. You no longer need the Bambu Studio desktop application open just to run a calibration: the wizard reproduces the Bambu Studio calibration flow against your own connected printer.

The wizard's pressure-advance result feeds straight into a [K-Profile](/features/kprofiles/) — see that page for how the resulting K value is stored, synced, and applied per spool.

---

## :material-gesture-tap-button: Opening the wizard

Every printer card has a kebab (⋮) menu with two sibling calibration entries:

| Menu entry | What it opens |
|---|---|
| **Filament Calibration** | The calibration wizard itself — pick a mode, slice, print, save the result. |
| **Calibration History** | A modal listing BamDude's stored calibration rows next to the printer's live K-profile table. |

---

## :material-cog-sync: How it slices

This is the key difference from a fixed test print. The wizard does **not** ship a canned, pre-sliced 3MF and blindly print it. For each mode it slices the calibration scaffold geometry against **your active printer / process / filament presets** with **OrcaSlicer or Bambu Studio** on the server — exactly the way the Bambu Studio desktop calibration wizard does it.

Per-mode preset overrides (wall loops, line width, initial-layer speed, spiral mode, and so on) are applied before slicing, so the calibration object behaves identically to a Bambu Studio calibration.

The sliced `.gcode.3mf` is then FTP'd to the printer and run as a **real print through the normal dispatch pipeline**. Because it goes through the same path as any library job, plate-change macros and chamber-light MQTT actions fire just as they would for a regular print.

### Choosing the slicer, the plate and the presets { #choosing-presets }

The page that prints and the download page share one set of controls: the slicer cards (the choice is remembered for this printer), **Bed plate**, **Saved settings**, the cloud status with **Refresh**, the **Preset source** segment — **All**, **My Presets**, **Built-in**, the same remembered choice as in the [slice dialog](/features/slicer-api/#preset-lists) — and the **Printer profile**, **Process profile** and **Filament profile** fields. Process and filament profiles made for another printer are hidden here rather than grouped: a calibration print for the wrong printer only wastes a bed. The selected slicer shows its own cloud alongside imported and bundled presets. A renamed process or filament preset can inherit its printer and nozzle compatibility from its base profile. Automatic picks prefer suitable profiles from the selected printer's source.

**On the page that prints:**

- **Printer profile** lists only the profiles proven for this printer: the profile's name, or the name of the preset it was saved from, states this printer's model and the chosen nozzle size. A bare model entry (`Bambu Lab A1`) or a profile of another model is never proven. The first proven profile is picked for you. When none is proven, every printer profile is shown and the start waits: *This printer profile is not known to be this printer with the chosen nozzle. Choose a profile of this printer to start.* A profile you chose that stops being proven — after a change of nozzle — stays, carries the same note and holds the start until you choose another.
- **Process profile** is picked only from processes that fit the chosen printer. When none fits, nothing is picked and the start waits for your choice.
- **Filament profile** is picked by the **filament family** of the slot you selected: a profile of that family that fits the printer. Until the printers have said which family the slot holds, or when that cannot be read, or when no profile of the family is found, nothing is picked and the field names the slot — *Waiting for the printer to say which filament family is in …*, *The filament family in … could not be read*, *No profile of the filament family in … was found* — and you choose the profile yourself. You can choose it at any time, and a profile you chose stays when the answer arrives. Selecting another slot picks again for that slot.
- **Saved settings** lists only the sets whose printer profile is proven, and fills the printer, process and bed plate; the filament stays the slot's.

**On the download page** any printer profile can be chosen. A profile of another model is allowed, and the field says so: *This printer profile is for another model, so the file is for that model.* The filament is the first profile that fits the printer, and **Saved settings** also fills it.

**The bed plate** is the one the file is built for and the one it is sliced with. **Textured Cool Plate** is offered with OrcaSlicer only; for Bambu Studio — chosen or by default — it is refused before anything is built or sliced.

Choosing presets needs the right to upload to the library (`library:upload`): without it the controls give way to *Choosing presets here needs the right to slice files.*, and the start and the sliced download are unavailable. The pre-slice download keeps working.

:::note[A slicer is required]
The wizard needs OrcaSlicer or Bambu Studio to slice: installed on the computer or in a sidecar. Choose it in **Settings → Slicing** before running a calibration – see [Where the slicer runs](/features/slicer-api/#where-it-runs). Without a slicer the wizard cannot produce a printable 3MF.
:::

---

## :material-format-list-bulleted-type: Calibration modes

### Pressure Advance

Three pressure-advance modes, all **fully production**:

| Mode | What it prints |
|---|---|
| **PA Line** | A series of single-perimeter lines, each at an increasing K value. |
| **PA Pattern** | A grid pattern that exposes K quality across a 2D field. |
| **PA Tower** | A vertical tower with K incrementing by height. |

All three follow the full flow: slice → FTP → print → save dialog → K-profile saved and bound to the AMS slot.

Outside the X1 series a printer keeps 16 pressure-advance results per nozzle. With 16 already there, **PA Line** and **PA Pattern** ask first, as Bambu Studio does — you can delete old results in **Calibration History**, or continue, in which case the calibration runs but the printer keeps no new history entry.

### Towers

| Mode | What it prints |
|---|---|
| **Temperature Tower** | A tower whose nozzle temperature steps down 5 °C every 10 mm band — each band carries an embossed temperature number. |
| **Volumetric Speed Tower** | A spiral-mode tower whose outer-wall speed ramps up with height. |
| **VFA Tower** | Vibration Fine Artifacts tower — also spiral-mode, outer-wall speed ramps with height. |
| **Retraction Tower** | A two-pillar stringing tower — each 1 mm of height retracts a little more filament. |

All four are **production**. They are print-and-eyeball calibrations: the operator reads the cleanest band (Temperature), the failure height (Volumetric Speed, VFA), or the height where stringing between the pillars cleans up (Retraction) by eye, then uses the finish-step calculator (see below). For the Temperature Tower, the start/end temperatures default to the right range for the loaded filament's material — PLA 230→190 °C, PETG 250→230 °C, ABS/ASA 270→230 °C, and so on.

### Flow Rate

A two-pass test that calibrates the filament's flow ratio — the multiplier that scales every extrusion move so the right amount of plastic comes out. **Pass 1** (coarse) prints a plate of 9 patches at modifiers from −20 % to +20 % in 5 % steps centred on your filament's current `filament_flow_ratio`. The operator picks the smoothest patch in the wizard's coarse-save dialog; **pass 2** (fine) then prints 10 patches at modifiers from −9 % to 0 %, centred on the coarse pick. The final flow ratio is `coarse_pick × (100 + fine_modifier) / 100` — written into the calibration history and ready to copy into the slicer's filament profile.

Pass 1 prints at the picked filament preset's `filament_flow_ratio`; pass 2 prints at your coarse pick.

**Production.** The wizard's two-pass auto-dispatch runs end-to-end — pass 1 slices, prints, you pick the block, pass 2 slices automatically with the picked baseline, prints, you pick the block, the wizard saves.

### Automatic (printer-measured) { #automatic }

Two modes are run by the printer itself: it prints a short test, measures it and reports the result, which you review on the **Review auto-calibration results** page and save. They appear only on a printer that can run them — the model's own configuration and the flags the printer reports decide that, as in Bambu Studio — and are hidden elsewhere.

- **Auto Flow Rate** — the printer measures the printed lines and reports a flow ratio per filament.
- **Auto PA** — the printer measures and computes the pressure-advance K (and N) per filament.

Before **Auto PA** starts, BamDude runs the checks Bambu Studio runs and refuses with the reason when one fails: a TPU nozzle, TPU 90A or TPU 85A filament, an extruder the printer does not have or a Bowden one, a 0.2 mm nozzle, or a nozzle size or type in the wizard that does not match the nozzle fitted on the printer.

**Auto PA** runs in one of two ways, the one Bambu Studio uses on that printer:

- On the X1 series and the A1 family it is the printer's own run — pick the filament and start.
- Printers that report Bambu Studio's newer method (the X2D among them) get it as a short calibration print the printer measures while printing. Pick the slicer, plate and presets as for a manual mode, and one filament per run. When the print ends, the result appears on the review page: **Save to printer** writes every successful measurement to the printer's K table, as Bambu Studio does, and **Apply to slot** also selects it on its slot (untick it to keep the slot's current K). A measurement the printer marks as failed is not saved. The print is sent under the name Bambu Studio uses for it, so it shows on the printer as `auto_pa_line_calib_mode`.

Printers with a nozzle rack (H2C, H3C, P3C) are not offered the newer method yet.

---

## :material-state-machine: Mode lifecycle

Every mode is in one of two states.

| State | In the wizard | Meaning |
|---|---|---|
| `disabled` | Greyed out, not selectable | Not yet shipped in this build. |
| `production` | Full wizard flow | Slice → FTP → print → save, or the printer's own automatic run. |

---

## :material-content-save-check: The save / finish step

How a calibration finishes depends on the mode family.

### Pressure Advance modes

Pressure-advance modes end on a **save dialog**:

- **PA Line / PA Pattern** — the operator reads the K label printed next to the cleanest line or column and types it in directly.
- **PA Tower** — the operator measures the height (mm) where the corners are sharpest, and BamDude computes the K value:

    ```
    K = start + step × height_mm
    ```

The result is written to a `filament_calibration` row, pushed to the printer's 16-slot K-profile history over MQTT, and bound to the AMS slot — so subsequent prints automatically use it.

### Tower modes (Temperature, VFA, Volumetric Speed, Retraction)

Tower modes are print-and-eyeball. The result is a **slicer-side setting** with no printer runtime knob. The finish step provides a **calculator**: enter the measured height (mm) and BamDude applies the per-mode formula, showing the result inline.

| Mode | Formula | Unit |
|---|---|---|
| **Temperature Tower** | `result = start − ⌊height / 10⌋ × 5` | °C |
| **Volumetric Speed Tower** | `result = start + height × step` | mm³/s |
| **VFA Tower** | `result = start + ⌊height / 5⌋ × step` | mm/s |
| **Retraction Tower** | `result = start + ⌊max(0, height − 0.4)⌋ × step` | mm |

The Temperature Tower descends 5 °C per 10 mm band; VFA bands the speed every 5 mm; the Retraction Tower bands every 1 mm above a 1.4 mm base — hence the floor division in all three.

Pressing **Save result** records the value in the calibration history as a farm record — "this filament, on this printer + nozzle, calibrated to X".

:::note[A tower result is an inert record]
Unlike a pressure-advance result, a tower result is **not** auto-applied to anything — it is a slicer-side setting with no printer-side knob to push. The saved row is a record for your reference. Copy the value into your slicer's filament profile yourself.
:::

---

## :material-eye-off: What a calibration print leaves behind { #what-a-calibration-print-leaves-behind }

A test print the wizard sends is, for you, what a calibration started from Bambu Studio is:

- **It is not in the archive.** Not in the list, search, tags, similar or duplicate prints, statistics, orders, the queue's counters, exports or the Git backup; a link to it answers *not found*. The result lives in the [Calibration History](#calibration-history-modal).
- **It sends nothing.** No print notification of any kind, no Telegram message, no external MQTT event, no finish photo and no per-print energy reading, and AI failure detection takes no action on it. Alerts about the printer rather than the print — a printer error, filament running low or out, a plate that is not empty, maintenance due — still reach you.
- **It records no timelapse.** The wizard's options have no timelapse choice, as in Bambu Studio.
- **Its filament is charged.** The spool's usage history shows the entry as **Calibration**.
- **It ends with «Plate clear» only.** On a printer that waits for a clear plate, the prompt offers no repeat and no defects.
- **It shows live like any print** on the printer card, without a link to the archive or **Copy to queue**. Macros, smart-plug auto-off, bed cooldown and maintenance counters work as for any print.

Its sliced file is removed once the calibration is saved, closed or cancelled and its filament has been charged.

---

## :material-fingerprint: Result identity

Every calibration result is keyed on a **5-tuple**:

`(printer, filament, nozzle diameter, nozzle volume type, extruder)`

The identity is **per-printer-instance**: two identical printers in a farm can carry independent calibration values for the same filament. The wizard never assumes that calibrating a filament on one printer covers the others.

---

## :material-link-variant: Auto-bind on print start

The active pressure-advance calibration **auto-binds on every print start**. BamDude re-matches the printer's live calibration index via the stable 5-tuple identity each time a print begins.

This means AMS slot reorders and RFID re-taps cannot silently fall back to the wrong K — even if the slot's index has shifted, the correct calibration is re-bound from BamDude's stored identity before the print runs.

---

## :material-history: Calibration History modal { #calibration-history-modal }

The **Calibration History** kebab entry opens a modal that lists BamDude's stored calibration rows side-by-side with the printer's live 16-slot K-profile table.

Per row you can:

- **Set active** — make this calibration the bound one for its slot.
- **Delete** — remove the stored row.
- **Refresh from printer** — re-read the printer's live calibration index for that row.

Tower results appear here too, shown with the mode-derived unit (VFA in mm/s, Volumetric Speed in mm³/s) so the history reads correctly regardless of mode family.

---

## :material-printer-3d: H2D dual-extruder

On H2D / H2D Pro the wizard exposes **per-extruder tabs**. Each extruder calibrates independently — its own modes, its own results, its own 5-tuple identity (the extruder is part of the key). Calibrating the left extruder never touches the right.

## :material-printer-3d: H3C and P3C {#h3c-and-p3c}

On an H3C or P3C the slot decides the hotend, so the wizard's nozzle size and
flow must be those of the hotend the chosen slot feeds: the calibration is
refused before it starts otherwise, and a queued calibration waits if that
hotend is swapped in the meantime. A TPU285 hotend (by default the H3C's
PrintTool 8) is calibrated like the others.

The manual modes print and their result is saved as on any printer: to the
printer's K-profile table under the hotend that measured it, and selected on
the calibrated slot. Automatic flow calibration runs where the printer offers
it; its review page names each result by its PrintTool and hotend —
`3 | 0.4 mm Standard Flow`. Automatic pressure advance is offered only where the
printer runs Bambu Studio's classic method — see [Automatic](#automatic). A
calibration printed before this support keeps its earlier finish page.

---

## :material-account-multiple: Permissions

| Permission | Effect |
|---|---|
| `printers:update` | Run the calibration wizard. |
| `kprofiles:read` | View the Calibration History modal. |

---

## :material-alert: Troubleshooting

**A mode is greyed out**

- The mode is in the `disabled` state in this build — it has not shipped yet.

**Auto PA or Auto Flow Rate is missing**

- The printer does not report that it can run it, or (for **Auto PA**) it is a printer with a nozzle rack, where Bambu Studio's newer method is not supported yet. See [Automatic](#automatic).

**Auto PA is refused before it starts**

- The message names the reason — a TPU nozzle or filament, a Bowden extruder, a 0.2 mm nozzle, or a nozzle size or type that does not match the printer. Fix the wizard's nozzle settings to match the printer, or use a manual pressure-advance mode.

**Auto PA finished but returned no result**

- The printer printed the line but reported no measurement, so the review page has nothing to save and offers **Close without saving**. Check that the line printed cleanly on the plate and run the calibration again.

**Calibration print didn't dispatch**

- The wizard slices on the server. Confirm in **Settings → Slicing** that OrcaSlicer or Bambu Studio is ready.
- Verify the printer is online with a green status dot and not mid-print — the calibration job dispatches through the normal pipeline and queues behind any active print.

**Saved K doesn't seem to apply on the next print**

- Pressure-advance results auto-bind on print start via the 5-tuple identity. Check **Calibration History** to confirm the row is **set active** for the slot.
- Verify the nozzle diameter and nozzle volume type match — the result is keyed on both, so a nozzle change produces a separate, unmatched identity until you re-calibrate.

**A tower result had no effect**

- Expected — a tower result (VFA, Volumetric Speed, Retraction) or a Flow Rate result is an inert record, not a printer-side setting. Copy the value into your slicer's filament profile yourself.
