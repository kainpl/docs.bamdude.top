---
title: "Preheat & heat-soak"
description: "Heat the bed and (on supported printers) the chamber and hold at temperature before each queued print, giving engineering filaments the soak they need for adhesion and warp control"
---

Engineering filaments — ABS, ASA, PA (nylon), PC — want a warm bed **and** a warm chamber before the first layer goes down, or they lift, warp, and crack. Bambu firmware has a wait-for-chamber G-code (`M191`), but it **silently ignores it** on the models BamDude drives, so there's nothing on the printer side that holds the job back until the enclosure is up to temperature.

BamDude's preheat stage fills that gap. When enabled, the scheduler heats the bed (and, on chamber-equipped printers, the chamber) and **holds at temperature before the queued print starts** — running the soak while the printer is otherwise idle, in the window between the file uploading over FTP and the print actually starting.

It's **off by default** — existing installs see no change until you turn it on.

---

## :material-cog-outline: How it works

The stage runs on the idle printer, right before dispatch, and resolves everything per print:

1. **Should it run?** The per-print override decides — `off` skips, `on` forces it on, `inherit` (the default) follows the global **Preheat & Heat Soak** toggle.
2. **Chamber target** is worked out from the filaments the print uses: BamDude looks up each one's type in the [chamber-target map](#per-filament-chamber-target-map) and takes the **hottest** — so a mixed PA + PLA job soaks for the PA. When that comes out as `0` (PLA, PETG, TPU, PVA), there is nothing to preheat for and **the whole stage is skipped** — the print starts straight away; on printers with an airduct flap the flap is set back to cooling. A chamber target of exactly `0` typed for one print, or preheat forced **on** for it, still runs the bed phase and the soak.
3. **Bed target** is read from the print file's own metadata. If the file carries none but the print wants chamber heat, the bed is driven to 90 °C — on these printers the bed is what heats the chamber.
4. **Hardware tier** decides how the chamber phase behaves (see below).
5. **Wait, then soak.** BamDude waits for the bed (and, where possible, the chamber) to reach target — up to the max-wait cap — then holds at temperature for the soak duration. Both loops abort cleanly if you cancel the queued print mid-soak.

```mermaid
graph LR
    A[Job about to dispatch] --> B{Preheat on?}
    B -- no --> Z[Start print]
    B -- yes --> D{Filaments want a chamber?}
    D -- no --> Z
    D -- yes --> C[Heat bed to file target]
    C --> E[Heat / wait per hardware tier]
    E --> G[Soak at temperature]
    G --> Z
```

---

## :material-thermometer: Per-filament chamber-target map

The chamber target for a print is derived from the filaments that print uses. The built-in map ships these defaults (°C), fully editable under **Settings → Printing → Preheat & Heat Soak**:

| Filament | Chamber target |
|---|---|
| PLA | 0 °C |
| PETG | 0 °C |
| PETG-CF | 40 °C |
| ABS | 45 °C |
| ASA | 45 °C |
| PA | 50 °C |
| PC | 50 °C |
| PC-FR | 50 °C |
| PA-CF | 55 °C |
| TPU | 0 °C |
| PVA | 0 °C |
| **Other / unmapped** (`default`) | 0 °C |

- **`0` means "nothing to preheat for"** — commodity filaments (PLA, PETG, TPU, PVA) derive `0`, so a PLA-only print skips preheat entirely and starts straight away.
- **The highest target among the filaments the print uses wins.** A print that uses PA from slot 1 and PLA from slot 2 soaks to PA's 50 °C — the engineering filament's requirement is binding.
- **A spool the print does not use does not count.** Which slots a print uses comes from its filament mapping, so an ASA spool parked in slot 3 does not make a PLA-only print wait for a 45 °C chamber. An external spool the print feeds from counts like any slot. A print without a filament mapping falls back to every loaded AMS slot.
- **A filled or foamed type without a row of its own uses its base material's.** A slot loaded with ASA-GF or ASA Aero gets ASA's 45 °C, ABS-GF gets ABS's. A type listed on its own still wins — PETG-CF keeps its 40 °C rather than PETG's 0. Only a type whose base isn't in the map either falls to **Other / unmapped**.
- Each value is capped at 60 °C in the editor. Reset the whole map to the shipped defaults with one click.
- **A material outside this list keeps a row of its own.** A target stored for another material (PE, for example, set through the API) shows in the editor as its own row above **Other / unmapped**, where it can be seen and changed.

:::note[Where the defaults come from]
These are the chamber-temperature recommendations Bambu Studio ships for the matching filament profile. They're a sensible starting point, not a hard rule — tune them for your enclosure, ambient temperature, and part geometry.
:::

---

## :material-fan: Three hardware tiers

The chamber phase behaves differently depending on what the printer physically has. BamDude picks the right tier automatically from the model:

| Tier | Models | What happens |
|---|---|---|
| **Active chamber heater** | X1E, X2D, H2C, H2D, H2D Pro, H2S | Sends `M141` to drive the chamber heater to target, then waits for the chamber sensor to reach it (or the max-wait cap). |
| **Chamber sensor only** | X1, X1C, P2S | No active heater — the bed warms the chamber by radiation. BamDude waits for the chamber sensor to rise toward target, falling through on the max-wait timeout (radiant warm-up can take 15–30 minutes). |
| **No chamber sensor** | P1S, P1P, A1, A1 Mini | No chamber reading at all — BamDude heats the bed and holds on the **soak timer** alone. |

:::tip[The bed phase runs on every model]
Only the *chamber* phase is model-gated. The bed always preheats and the soak always runs, so even a sensorless P1S gets a properly heat-soaked bed before an ABS print — the enclosure warms passively while the timer counts down.
:::

### Airduct flap

On models with a cooling/heating airduct flap — **P2S, X2D, H2C, H2D, H2D Pro, H2S** — BamDude flips the flap to match the target before energising the chamber: **heating mode** (closing the exhaust) when there's a chamber target, **cooling** otherwise. Bambu firmware won't switch the flap for you, and the default cooling position actively vents the chamber and fights the heater. The flip is idempotent — it's skipped when the flap is already where it needs to be.

---

## :material-tune: Settings

**Settings → Printing → Preheat & Heat Soak.**

| Setting | Default | Range | What it does |
|---|---|---|---|
| **Enable preheat & soak** | Off | — | Master toggle. When off, queued prints dispatch immediately. Each queue item can still override per print. |
| **Per-filament chamber target** | (bundled map above) | 0–60 °C per row | The editable filament → chamber-target map. |
| **Max wait (seconds)** | 900 (15 min) | 60–3600 | Cap on the warm-up phase before falling through to the soak — stops a slow radiant warm-up from stalling the queue forever. |
| **Soak (seconds)** | 300 (5 min) | 0–1800 | Hold time at temperature after the target is reached (or after max-wait elapses). `0` disables the soak. |

---

## :material-toggle-switch: Per-print override

The Print dialog's options carry a **Preheat** control so you can flip the decision for one print without touching the global setting:

| Option | Effect |
|---|---|
| **Inherit** (default) | Follow the global Settings → Printing toggle. |
| **On** | Force the stage on for this print even if the global toggle is off. |
| **Off** | Skip the stage for this print even if the global toggle is on. |

When it isn't set to **Off**, an optional **Chamber target override** field lets you type an explicit chamber temperature (°C) for this print. Leave it blank to use the filament-derived default — a print whose filaments want no chamber then skips preheat entirely; an explicit `0` means "bed and soak, but no chamber phase" even if the filament would otherwise want one. The field says so under it.

---

## :material-shield-key: Permissions

| Action | Permission |
|---|---|
| Configure the global preheat map + timings | `settings:update` (Administrators) |
| Set the per-print override on a job | `queue:create` / `printers:control` — whatever you'd already need to dispatch that print |

---

## :material-alert-circle-outline: Caveats

- **No bed temperature, no preheat.** The bed target comes from the print file's metadata. A file with no bed temperature (rare) skips the stage entirely.
- **A printer that refuses to heat the chamber fails the print.** With PLA, PETG or TPU loaded anywhere on the printer — an AMS slot the print does not use or the external spool counts too — the printer refuses the chamber setpoint and never heats; it would refuse the print's own chamber command the same way. BamDude does not wait out the timeout and start into a cold chamber: the dispatch fails at once with the reason («refused to heat the chamber … low-temperature filament (PLA/PETG/TPU) is loaded»), and the heaters it switched on go off. Unload that filament or mark the slot empty, then send the print again.
- **Otherwise best-effort.** A dropped printer or a missing sensor reading logs and continues — the normal upload + start path runs afterward. Apart from the refusal above, preheat never blocks a print from starting; it only delays it.
- **The soak eats into throughput.** A 15-minute radiant warm-up plus a 5-minute soak is 20 minutes the printer isn't printing. That's the point for engineering filaments, but keep the max-wait sane on a busy farm.
- **An external spool counts only when the print's filament mapping names it.** A print without a filament mapping derives its target from the AMS alone, so an external-spool print of that kind derives `0` and skips preheat — use the per-print chamber override if you need a chamber soak there.

---

## :material-link-variant: Related

- [Per-Printer Queues](/features/print-queue/) — where preheated jobs are dispatched from.
- [Staggered Start](/features/staggered-start/) — the companion throughput control that caps concurrent farm-wide heating.
- [AMS & Humidity](/features/ams/) — the loaded filament types that drive the chamber-target derivation.
- [Settings reference](/reference/settings/) — the `preheat_*` setting keys.
