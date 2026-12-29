---
title: "Staggered Start"
description: "Cap how many printers heat at once — farm-wide, or per electrical phase and room"
---

Staggered start is a **farm setting**, not a per-batch option. It caps how many printers may be heating their beds at the same time, so a plate change across the shop doesn't put every bed on the circuit at once. A big printer can [count for more than a small one](#printer-loads), and the cap can be split **per group** — one cap per electrical phase, per room, or per phase-and-room pair.

---

## :material-timer-sand: Why stagger?

A bed heater is the biggest single load a printer draws, and it draws it at the start of the print. Clear ten plates in one round and the queue will happily start all ten within the same scheduler tick — which is exactly the moment a breaker trips.

Stagger answers one question: *how many beds may be climbing right now?* Everything else — plate-clear confirmation, drying, filament matching — stays where it was.

---

## :material-cog: How it works

Every print start takes a **slot**. While the configured number of slots is taken, the next print waits.

The slot is held from the moment the start is let through: while the file uploads, while the start macros run and while the printer preheats, however long that takes. When it frees depends on **Wait for bed to heat**:

- **On (default)** — once that printer's bed has reached its target (within **±1 °C**) and the **interval** has passed on top.
- **Off** — once the **interval** has passed since the print started.

A start that fails or is cancelled before anything was sent to the printer gives its slot back at once.

:::caution[Wait for bed off and an interval of 0 protect nothing]
With both, a slot is free again as soon as its print begins, while the bed is still cold, so the next printers start seconds later and the whole farm heats together. It shows when many printers stand idle and the queue fills at once – in the morning, for example. Settings warns about this pair: turn **Wait for bed to heat** on, or set an interval at least as long as your beds take to heat.
:::

### Who goes first {#who-goes-first}

**Whoever has waited longest starts first.** A printer takes its place in the line when room is the only thing its job still lacks, and keeps it until it starts. A later start may take only what is left beside the places of those ahead of it, so a printer that needs more room – a heavy one, or one that counts in every group – gets its turn however busy the others are.

A job that waits for something else as well – filament, a cleared plate, the result of the print before it – is not in the line and holds nobody back.

Slots live **in memory**. A backend restart forgets them; a few seconds after MQTT reconnects, BamDude scans the farm and re-registers a slot for any printer it finds actively heating, so a restart mid-heat doesn't hand out a free pass. A print you start **on the printer's own screen** takes a slot too — BamDude registers one when it sees that print begin with the bed still below target. A printer already at temperature is skipped: its heating spike is behind it. The line of waiting printers starts anew after a restart.

### Where it lives

**Settings → Printing → Queue & Scheduling → Staggered Start**

| Setting | Default | What it does |
|---------|---------|--------------|
| **Enable staggered start** | Off | Turns the cap on. Everything below is hidden while it's off. |
| **Concurrent starts** | 2 | How many printers may be heating at the same time. Becomes **Default concurrent starts per group** once a split is on; explicit group limits can be higher or lower. Once a printer has a load other than 1 it reads **Load limit** (**Default load limit per group** with a split) and caps the sum of the loads. |
| **Printer loads** | 1 for every printer | How much each model takes from the limit. See [Printer loads](#printer-loads). |
| **Interval (minutes)** | 5 | How long a slot is still held after the bed is hot, or after the start. `0` adds nothing. |
| **Wait for bed to heat** | On | The interval begins when the bed reaches target (±1 °C). Off → it begins with the start of the print. |
| **Strict mode for direct dispatch** | Off | See [Direct prints and strict mode](#direct-prints-and-strict-mode). |
| **Split by printer tags** | Off | Each chosen tag becomes its own cap. |
| **Split by location** | Off | Each chosen location becomes its own cap. |

### On the queue page

A **stagger banner** sits above the queue whenever stagger is enabled. It shows occupancy (`Stagger: 2/2 slots occupied`, or one `label: occupied/capacity` segment per group) and **next free in** with a countdown; while somebody waits it reads **next start in**, the time until the first of them fits. Its tooltip lists every printer holding a slot, whether it is **heating bed** or in **grid recovery** (the interval wait), and how long until that slot frees; under them it names who is waiting, the longest first.

A queue item held back by the cap says who is heating and who goes first:

```text
Staggered start: heating – P1S-04, P1S-07
Staggered start: heating – P1S-04; goes first – P1S-02
```

Both show only the printers you may see. The reason stored with the job, as the API returns it, names nobody: *Staggered start: waiting for room*, or *an earlier start goes first*.

The item is **skipped for this tick**, not rescheduled — nothing is stamped on it, and it dispatches on the first tick that finds it a slot.

### Per-printer interval

The printer form has **Stagger interval (minutes)**, where **0 = use system default**. Set it on a slow-heating machine so its slot is held longer than the farm-wide value.

:::tip[The interval is a recovery gap, not the heat-up time]
With **Wait for bed to heat** on, the interval starts counting *after* the bed is up — the climb is already covered by the bed wait. Two to five minutes is usually plenty.
:::

---

## :material-scale-balance: Printer loads {#printer-loads}

An A1 mini's bed and an H2D's are not the same draw, but a limit that counts printers treats them alike. **Printer loads**, inside the same Staggered Start block, gives each model a number: how much it takes from the limit while it heats. The limit then caps the **sum** of the loads instead of the number of printers.

| Where | What it sets |
|-------|--------------|
| **Settings → Printing → Queue & Scheduling → Staggered Start → Printer loads** | A number per model of your farm. **Default for the other models** (1) takes the rest. |
| The printer form, **Staggered-start load** | A number for this one printer. Empty = what the settings give its model. |

The unit is yours: parts, amperes, watts. Use the same one for the loads and for every limit – the common one and each group's. A load is a whole number from 1 to 100 000.

Beside each model the block shows how many of them heat **at once** under the common limit, and it warns about two slips:

- *Limit 3: H2D is heavier than the limit, it will heat alone* – such a printer is not stuck: it starts once nothing else in its group heats, and holds the whole group until it is done.
- *Limit 2300 restrains nothing: all its printers together weigh 6* – a limit in watts left beside loads of 1. Every printer would start at once.

With nothing entered every printer weighs 1 and the limit counts printers. BamDude ships no numbers for the models: what a bed draws depends on your mains voltage, the printer's version and what else hangs on the circuit.

### Choosing the numbers {#choosing-the-numbers}

The power figures below are **examples** that keep the sums short. Take yours from the printer's data sheet for your voltage, or from a metering plug during a heat-up.

#### 1. In parts: the quick way

Give the smallest printer 1 and every other one how many times heavier it is, rounded up. A farm of X1C at about 1000 W and H2D at about 2200 W:

| Model | Load |
|-------|------|
| X1C | 1 |
| H2D | 3 |

2200 is 2.2 times 1000, so 3 on the safe side. A phase that carries three heating X1C gets the limit **3**: three X1C at once, or one H2D alone. The banner reads `Stagger: 3/3` in both cases.

Rounding up costs room: an H2D and an X1C together would draw 3200 W, but they count as 4. When that matters, use watts.

#### 2. In watts: the exact way

Enter the peak power itself. The limit is what the circuit still has to give:

| | |
|---|---|
| A 16 A breaker at 230 V | 3680 W |
| Your margin, here about a fifth | − 780 W |
| Four printers on the phase already printing, at about 150 W | − 600 W |
| **Load limit** | **2300** |

With A1 mini = 150, X1C = 1000 and H2D = 2200 the block shows *At once under limit 2300*: A1 mini 15, X1C 2, H2D 1. Mixed, two X1C and two A1 mini fit exactly: `Stagger: 2300/2300`. How much margin to leave is your decision; BamDude does not measure the current.

#### 3. A mixed phase, and who waits

One phase, limit **6**, loads A1 mini = 1, X1C = 2, H2D = 4:

| Heating now | Wants to start | The sum | What happens |
|---|---|---|---|
| X1C | H2D | 2 + 4 = 6 | starts |
| X1C, A1 mini | H2D | 3 + 4 = 7 | waits, and takes its place in the line |
| X1C, A1 mini; the H2D waits | another A1 mini | 3 + 4 kept + 1 = 8 | waits behind the H2D, though it would fit now |
| A1 mini; the H2D still waits | another A1 mini | 1 + 4 kept + 1 = 6 | both start |

In the third row the banner reads `Phase 1: 3/6`. Its tooltip gives every printer its load, and the A1 mini's row says who it waits behind:

```text
Phase 1 – 3/6
  X1C-02 (2): heating bed, 5m
  A1M-07 (1): grid recovery, 2m 10s
  waiting: H2D-01 (4), A1M-03 (1)
```

```text
Staggered start, Phase 1: heating – X1C-02, A1M-07; goes first – H2D-01
```

Without the line the light printers would keep taking the room as it came free, and the H2D would wait for a quiet hour.

#### 4. An exception, and a printer heavier than the limit

One X1C shares its socket with a chamber heater. Leave the model at 2 and set **Staggered-start load** to `4` in that printer's form. The settings list it under the table: *With a load of their own: X1C-05 – 4*.

A weak phase has the limit **3** and one H2D of 4. The block warns: *Phase 2 (limit 3): H2D is heavier than the limit, it will heat alone*. It still prints: it starts when nothing else on that phase heats, and until its slot frees the phase reads `3/3` and nobody else starts there.

#### 5. A farm of equal printers

Touch nothing. Every printer is 1, and **Concurrent starts** is the number of beds that may heat at once.

---

## :material-transmission-tower: Groups: phases and rooms

A farm on one 16 A circuit needs one number. A farm split across three phases needs three, and "two at once" farm-wide either under-uses two phases or overloads one. The split turns the single cap into **one cap per group**.

There are two axes, and they can be used together:

| Axis | How a printer joins a group | Where the group is named |
|------|-----------------------------|--------------------------|
| **Split by printer tags** | It carries that tag | **Settings → Printing → Tags** (each tag may carry a colour from the palette there — the banner and the printer cards wear it), picked on the printer form |
| **Split by location** | Its own location, or the nearest picked place **above** it in the location tree | **Settings → Printing → Locations**, picked on the printer form |

Turn an axis on and pick which tags (or which locations) are groups — an axis that is on but has nothing picked changes nothing. With **both** axes on, every **tag × location** pair is its own cap.

**Concurrent starts** then means *per group*, and the field relabels itself to say so. Two phases with a cap of 2 means up to four beds farm-wide — two on each — and never three on one phase.

**A group can carry its own limit, higher or lower than the default.** Beside each picked tag or location a small number field appears; empty inherits the default above. For example, with tags only, default **2** and an **A1M** tag override of **6** allow six A1M starts while a **P1S** tag without an override stays at two. These are operator-selected tags, not automatic model groups. Choose limits to suit the electrical capacity feeding those printers.

With both axes on, each axis uses its override or inherits the default; each **tag × location** pair uses the **lower** of those two values. Default 2, tag 6, location empty → 2; tag 6, location 4 → 4. These remain per-pair caps, not additional aggregate caps across all locations of a tag. Un-picking a group clears its override. The banner prints each group's own `occupied/cap`.

:::note[Upgrading preserves your effective limits]
Earlier versions capped every override at the default. During the upgrade, saved overrides above that ceiling are reduced to their old effective value, including groups currently disabled. Nothing silently starts heating more printers. To use a higher override, explicitly raise it after upgrading; subsequent restarts preserve that choice.
:::

The banner grows a segment per group, and a waiting item names the group it is waiting on:

```text
Staggered start, Phase 2: heating – P1S-04
```

When both axes are on, the group's name joins them with a middle dot — `Phase 1 · Workshop 2`.

:::caution[An untagged printer counts in every group]
A printer carrying **none** of the picked tags (or with **no** picked location above it) is a **wildcard**: BamDude does not know which phase it is on, so it is treated as if it could be on any of them. It joins **every** group and starts only when **all** of them have room — and while it heats, it occupies a slot in every group at once, with its [whole load](#printer-loads) in each.

The practical consequence: **nothing changes until you have tagged your printers.** Turn the split on with an untagged farm and the cap gets stricter, not smarter. Tag every printer with its phase first, then turn the split on.

The banner marks such a printer *no group, counts everywhere*.
:::

A tag or a location that is currently picked as a stagger group **cannot be deleted** — the API answers `409` with *"This tag is a staggered-start group. Un-choose it under Queue & Scheduling first."* Removing it would silently redraw which printers share a cap, which is not something a delete button should do quietly. Un-pick it in Settings first, then delete.

---

## :material-play-circle: Direct prints and strict mode {#direct-prints-and-strict-mode}

**Print Now** and **Re-print** go through the same gate as the queue — the cap is about the electrical panel, and the panel does not care which button started the print.

| Strict mode for direct dispatch | Behaviour |
|---------------------------------|-----------|
| **Off** (default) | The direct print **waits** for a free slot in its group, exactly like a queued one, then uploads and starts. |
| **On** | The direct print is **refused** with a message while the printer's group has no room for it, or while a printer that has waited longer needs that room. Nothing is uploaded. |

Off is the right default for most farms: you pressed the button, you want the print, and waiting a couple of minutes is not a failure. Turn strict on when a person is standing at the machine and would rather be told *"not now"* than watch a dialog spin — or when an operator pressing Print Now repeatedly would otherwise line up a burst of delayed starts.

A start through the [webhook](/reference/api/) never waits: without room it is answered `409`, and the job stays in the queue for its turn.

---

## :material-shield-check: Stagger vs. dispatch parallelism

Stagger gates the **start** of a print. It does not serialise the dispatcher.

BamDude's dispatcher runs **in parallel across printers**. The only serialised step is the millisecond-long `INSERT INTO print_archives` write, which sits behind a startup-lock so SQLite doesn't trip on concurrent writers. FTP upload, the `start_print` MQTT command, and swap-mode macros all run concurrently. See [Print queue → Dispatch behaviour](/features/print-queue/#dispatch-behaviour) for the full breakdown.

What this means:

- **Stagger is what spreads the bed-heating load** across time. Without it, three queued items on three idle printers all start essentially simultaneously and three beds heat at once.
- **You don't need stagger to avoid SQLite write races** — the startup-lock already handles that, regardless of the stagger setting.
- **Stagger costs throughput, deliberately.** Slots serialise starts and nothing else; a print already running is never slowed down by another printer waiting for a slot.

Use stagger when peak power draw during heating is the constraint. Skip it when your circuit can handle simultaneous bed heating.

- **The ETA forecast counts it.** *Ready ≈* on an order and *free at* on a printer already include the waiting a stagger cap imposes, group by group, seeded with the slots that are heating right now — so a farm that staggers hard does not read a date that assumes it does not. See [When will it be ready](/scenarios/when-will-it-be-ready/).

---

## :material-lightbulb: Tips

:::tip[Tag before you split]
Tag **every** printer with its phase before turning **Split by printer tags** on — an untagged printer holds a slot on every phase at once, so a half-tagged farm staggers harder than an untagged one.
:::

:::tip[Power Management]
Combine staggered starts with smart plug auto-off for full power management: stagger prevents peak draw at start, auto-off cuts idle power at finish.
:::

:::tip[Interval Tuning]
With **Wait for bed to heat** off, the interval is all that separates the starts: set it to the time your printers take to reach bed temperature (usually 2–5 minutes). With it on, the interval is only the pause after that.
:::

:::tip[Mixed farms]
Printers of different power on one circuit need [loads](#printer-loads), not a longer interval: a longer interval slows every start and still lets two big beds heat together.
:::
