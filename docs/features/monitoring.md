---
title: Real-time Monitoring
description: Monitor your printers in real-time
---

# Real-time Monitoring

BamDude provides live monitoring of all your connected Bambu Lab printers through WebSocket-based real-time updates.

!!! tip "A separate operator display"
    Open the [status monitor](status-monitor.md) for uniform tiles, attention-first ordering, separate printer/queue views and a signed-out TV. The working printer cards below remain available for control.

---

## :material-resize: Resizable Printer Cards

Adjust the size of printer cards to fit your screen:

| Size | Description |
|:----:|-------------|
| **S** | Compact fleet view — up to four cards per row |
| **M** | Default balanced view |
| **L** | More detail, fewer cards per row |
| **XL** | Maximum detail, single column |

Use the **+** and **-** buttons in the toolbar to adjust. Size preference is saved automatically.

**The S card is the fleet view.** It has no thumbnail: the model and the name share the first line (`X1C | X1C-01`), the second line carries the state, the pause chip, the recording badge, the plate pill and the maintenance pill. While printing it names the job, shows the progress bar with **remaining time, ETA and layers** in the same formatting the M card uses, and the «filament so far» line. After a print it names what finished and when, with the same **Repeat print / Clear plate** buttons the M card has. Whenever the printer's queue holds something, **Next: …** with a `+N` count sits above the footer. The select / expand / menu buttons live in the card's corner and appear on hover or keyboard focus (always on a touch screen), or while the printer is selected.

---

## :material-chart-bar: Status Summary Bar

The status bar at the top provides an at-a-glance overview of your fleet:

- :material-circle:{ style="color: #4caf50" } **X available** -- Idle printers ready for a job
- :material-circle:{ style="color: #4caf50" } **X printing** -- Printers currently running (pulsing dot)
- :material-circle:{ style="color: #9e9e9e" } **X offline** -- Disconnected printers
- :material-circle:{ style="color: #f44336" } **X problem** -- Printers with active HMS errors

When printers are active, the bar shows which printer will finish soonest with a progress indicator and time remaining.

---

## :material-monitor-dashboard: Printer Status

Each printer card displays real-time information:

### Temperature Readouts

| Sensor | Description |
|--------|-------------|
| :material-printer-3d-nozzle: **Nozzle** | Current hotend temperature |
| :material-radiator: **Bed** | Heated bed temperature |
| :material-home-thermometer: **Chamber** | Enclosure temperature (if available) |

!!! tip "Heater History"
    Each temperature row carries a small chart icon — click it to open the **Heater History** window. It plots nozzle, bed, and chamber traces (plus a second-nozzle trace on dual-nozzle **H2D**) against their target overlays, with current / average / min / max readouts and **6h / 24h / 48h / 7d** ranges. Samples are recorded once a minute and retained for **30 days** (configurable via the `printer_sensor_history_retention_days` setting), then auto-pruned. Readable by Operators and Viewers.

### Print Progress

When a print is active:

- **Progress bar** -- Visual completion percentage
- **Current layer** -- Layer X of Y
- **Time remaining** -- Estimated time to completion
- **Filament used** -- Grams consumed so far
- **Next pause** -- Where the next pause added in the slicer is, when there is one ahead — see [below](#next-pause)

### Next slicer pause { #next-pause }

A print with pauses added in the slicer shows where the next one is, as a line with a pause icon on the printer card, in every card size:

| The line reads | When |
|---|---|
| **Pause in ~12 min (layer 48)** | The printer runs at **Standard** speed, the file carries the slicer's time markers and the printer reports its remaining time. |
| **Pause in less than a minute (layer 48)** | The same, during the last minute — and when the printer runs behind the slicer's estimate. |
| **Pause at layer 48** | Otherwise: another speed mode, or a file without time markers. Only the layer is known. |

The minutes are the printer's own remaining time minus the time the slicer says is left at the pause, so they are an **estimate** — the tooltip says so. The slicer's times are for Standard speed; in any other speed mode the printer rescales its remaining time, and the line falls back to the layer alone rather than show a number nobody can vouch for.

**What counts as a pause.** A pause added at a layer in Bambu Studio or OrcaSlicer, read from the print's own file for the plate that is printing. Not counted: a filament change, a pause in the start sequence before the first layer, and G-code that BamDude adds to the copy sent to the printer ([G-code injection](gcode-injection.md)) — the pauses are read from the file as it was sliced. Two pauses on one layer are one. When a pause has been reached, the line moves on to the next one; while the printer waits on a pause's layer, that pause is already behind it.

**When nothing is shown:**

- the print has no pause ahead of it;
- BamDude has no file for the print yet — a print started from the printer's screen or a slicer shows the line once its 3MF has been fetched, and never when no 3MF could be fetched;
- the plate is printed **object by object** — its layer numbers start over for every object and cannot be compared with the printer's layer counter;
- the print is paused, or the printer is disconnected;
- the total number of layers of the print is not known yet;
- after BamDude restarts, until it has recognised the running print as the one it knows.

The API carries the same answer as the `next_pause` field of the printer status — `{"layer": 48, "minutes": 12}`, `minutes` being `null` when only the layer is known, or `null` as a whole when there is nothing to show.

To be told about a pause before it happens, subscribe to the [Pause coming up](notifications.md#pause-coming-up) notification.

### Connection Status

| Indicator | Status |
|:---------:|--------|
| :material-circle:{ style="color: #4caf50" } | Connected and communicating |
| :material-circle:{ style="color: #ff9800" } | Connecting / reconnecting |
| :material-circle:{ style="color: #f44336" } | Disconnected or error |

### Nozzle details (H2 series)

H2 printers expose extended nozzle metadata on hover:

| Printer | Card | What you see |
|---------|------|--------------|
| **H2D / H2D Pro** | L/R nozzle hover card | Side-by-side detail for both nozzles — diameter, type, flow, wear, used time and switch count (when the firmware reports them), max temp, serial. The active nozzle is highlighted **Active** vs **Idle**. |
| **H2S** | Single-nozzle hover card | Wear, serial, max temp on hover over the nozzle temp tile. |
| **H2C** | Nozzle rack card | 6-position tool-changer dock — every slot with diameter + filament colour, and its position number 1–6 underneath (the **R1**–**R6** the print dialog's rack picker names). Empty slots are placeholder tiles and keep their number; hover for full detail, including how long the nozzle has printed and how many times it has been switched in, when the firmware reports them. The card takes only the width its six slots need. |

!!! info "L/R semantics — Active vs mounted"
    The L/R card flags the nozzle the printer is **currently using**, not just which one is mounted. On dual-extruder jobs that swap mid-print the highlighting follows the live state.

### Fan Status

Real-time fan speeds in the Controls section:

| Fan | Icon | Colour | Description |
|-----|:----:|:------:|-------------|
| **Part Cooling** | :material-fan: | Cyan | Cools the printed layers |
| **Auxiliary** | :material-weather-windy: | Blue | Chamber airflow |
| **Chamber** | :material-air-filter: | Green | Exhausts hot air from the enclosure |

Active fans show their current speed %; inactive ones grey out at 0 %. A **print speed badge** (:material-gauge:) sits in the same row showing the live speed-preset percentage.

#### The second auxiliary fan (P2S / X2D)

The **P2S** (add-on kit) and **X2D** (fitted from the factory) carry a second auxiliary fan that is never reported as a plain speed field — it exists only inside the printer's air-duct data. It appears as its own badge, with its speed, and **you can set that speed from the badge**.

Nothing appears on a machine that doesn't have it: the printer lists only the parts actually fitted, so the badge is driven by the hardware, not by a list of model names.

!!! info "The fans are named the way your printer names them"
    The same fan position is not the same fan on every model — on the P2S the
    second auxiliary fan is the **left** one, on the X2D the **right** one, and on
    the X2D it is even called something different in cooling and in heating mode.
    BamDude reads those names from the Bambu Studio printer definitions it already
    ships, so a P2S says **Right Auxiliary Fan** rather than just "Auxiliary".

A fan that the current air-duct mode holds off — the P2S's left fan in heating mode, for instance — is **shown but not offered as a control**, because the printer accepts the command and ignores it.

### Door / lid sensor (X1 Series only)

X1 / X1 Carbon / X1E expose a door-open MQTT signal (printer status bit 23). When the printer reports the door open mid-print the card flags it; on other models BamDude doesn't fake the indicator — A1, P1, P2 and H2 series don't ship the sensor.

### AI failure-detection badge

When [Obico AI failure detection](obico.md) is enabled, each printer card carries an **AI** badge alongside the other health badges, so you can watch how detection is tracking an ongoing print without leaving the Printers page.

| Badge | Meaning |
|---|---|
| Grey | Detection is configured, but nothing is being watched right now |
| Green | The monitored print is classified **safe** |
| Amber | **Warning** — the score is rising |
| Red | **Failure** — the configured action has fired |

The tooltip carries the current score; clicking it goes to the full status and history. **A printer detection is not watching shows no badge at all**, rather than one implying it is covered.

The badge is readable by anyone who can see printers — it does **not** require permission to read settings, and it deliberately carries no configuration: the ML server address and the detection history stay where they were.

### Compact-mode state shadow

In **Small** card size the card's shadow says how the printer is doing instead of a status dot:

| Shadow | Meaning |
|:------:|---------|
| Neutral | Connected, no issues |
| :material-circle:{ style="color: #ff9800" } Amber | Print paused **or** an HMS warning (info / common severity) |
| :material-circle:{ style="color: #f44336" } Red | Print stopped (failed) **or** an HMS fatal / serious error (severity ≤ 2) |
| Faded | Offline |

An HMS error also prints its code and the catalogue's text under the printer's name; the name is underlined in the severity colour and opens the HMS dialog.

### Pause chip + live elapsed counter

When a printer is in the **PAUSE** state, an inline pill appears next to the printer name in the card header:

```
Bambu X1C  [⏸ Filament runout · 14m]
```

- **Reason text** (`pause_reason_label`) — resolved server-side from the printer's HMS error stack via `hms_errors.classify_pause_reason()`. Maps door-open codes / filament-runout codes / AI-detection codes / presence-check / file-pause-command into one normalised label. Internal pause triggers (e.g. plate-detect auto-pause) plant a hint that wins over HMS, since Bambu firmware always reports HMS `0300_8001` ("paused by user") for any pause command BamDude sends.
- **Live elapsed counter** — ticks every second client-side against `pause_started_at` (epoch float in the snapshot, stamped server-side on the RUNNING→PAUSE edge). Format: `Ns` under 1 min → `Nm` under 1 hour → `Nh Mm` afterwards.
- **F5-resilient** — the timestamp lives on the snapshot, not just in-memory, so the counter resumes from the correct value after page refresh.

The chip renders in both compact (xs) and expanded (sm) view modes.

### Pause / resume toast notifications

When a printer transitions RUNNING→PAUSE or PAUSE→RUNNING, the WebSocket connection delivers an immediate browser toast independent of the regular printer-status polling:

| Edge | Toast type | Body |
|---|---|---|
| **RUNNING→PAUSE** | warning (yellow) | `{printer} paused: {reason}` — e.g. `Bambu X1C paused: Filament ran out. Please load new filament.` |
| **PAUSE→RUNNING** | success (green) | `{printer} resumed (paused for Nm Ms)` |

These are local UI notifications — separate from the configured notification providers (Telegram / email / Discord / etc.) which fire the matching `print_paused` / `print_resumed` events. See [Notifications](notifications.md) for provider-side configuration.

### Status sorting + collapsible groups

When you sort by **Status**, **Model**, **Location**, or **Tag**, cards render inside collapsible section headers — click a header to fold / unfold the group. **Name** sort stays as a flat grid.

- Group collapsed-state persists per browser in `localStorage`.
- In selection mode each header gets a **Select All** button — selects every card in that group.
- Status groups order by priority: **Error → Printing → Paused → Finished → Idle → Offline**. The sort-direction toggle inverts the order.
- Grouping by **Tag** lists a printer under **each** of its tags; untagged printers gather under *No tag*. The section dot takes the tag's colour.
- The **Tags** control in the toolbar narrows the grid to printers wearing **every** selected tag (persisted like the status and location filters), and the search box matches tag names too.

Sorting **by status** in flat mode follows the same priority — printers needing attention float to the top:

1. HMS errors
2. Printing
3. Idle
4. Offline

### Sort by ETA — two orders

- **ETA (job)** orders printers by how soon their *current* print finishes: printing with a known time-remaining first (soonest on top, so you can stage the next job's filament), then prints that have just started without an ETA yet, then idle, then offline. It reads the same cached `remaining_time` the per-card ETA label already shows — no extra backend round-trip. What waits in the printer's queue does not count here.
- **ETA (queue)** orders printers by when they will actually be *free*: the running print plus everything queued behind it, including the auto-queue work the server would hand that printer. The number comes from the same server-side simulation the queue page's «estimated remaining» tile reads, answered per printer, so this order and that tile always agree. Same tiers as the first order: busy with a timed finish (soonest first), busy with a print nobody has timed yet, free now, offline.

Both orders are also offered on the [queue page](print-queue.md), under the same names.

### Group printers by location

Above the grid, group printers by **location** — the place picked on each printer card. Useful when the farm spans rooms / floors — collapse the room you're not watching.

A location is a real entity, not text typed per printer: you pick it from a list, and printers, sensors and auto-queue targets all point at the same row. That is what stops `Shelf 2` and `shelf 2` from becoming two different places — which would send auto-queue items to a location no printer has, silently and permanently.

The list itself lives under **Settings → Printing → Locations** — its own card, under the permission that governs locations rather than the one for permanently deleting a printer.

!!! note "Location lists are in alphabetical order"
    Everywhere: the filters on the printers, queues and maintenance pages, the
    picker in the printer and auto-queue dialogs, and the list under Settings.

    The order is the alphabet, not character code — where Ґ, Є, І
    and Ї sort before А, and anything typed in lower case falls to the very end, so
    a farm with places called *Ірпінь* and *Ангар* would see what looks like no order at
    all. Numbered halls also count properly: **Цех 2** comes before **Цех 10**,
    not after it.

### Search + filters

The toolbar on the Printers page has:

- **Search** — substring match on name, model, location, and serial number. Live (no Enter required).
- **Status filter** — `All`, `Online`, `Printing`, `Idle`, `Offline`, `Error`.
- **Location filter** — dropdown of the locations currently in use.

Filters AND together; an empty result-set shows a "No printers match" placeholder instead of an empty grid.

### Per-permission live state

WebSocket subscriptions are filtered server-side by the connected user's permissions. A Viewer connection sees the same live temperatures + state as an Operator, but doesn't receive macro-execution acks, dispatch progress for jobs they didn't queue, or any `printers:control`-gated signals.

---

## :material-alert-decagram: HMS Error Monitoring

The Health Management System monitors printer health in real-time.

| Status | Meaning |
|:------:|---------|
| :material-check-circle:{ style="color: #4caf50" } **OK** | No issues detected |
| :material-alert:{ style="color: #ff9800" } **Warning** | Minor issues |
| :material-alert-circle:{ style="color: #ff5722" } **Error** | Serious errors |
| :material-close-circle:{ style="color: #f44336" } **Fatal** | Immediate attention needed |

Click the HMS indicator to see error descriptions, codes, and recommended actions.

A **Clear Errors** button sends a `clean_print_error` command to dismiss stale errors without power-cycling.

### HMS notifications

A fault of severity *Fatal* or *Serious* is sent through the `printer_error` notification event:

- **Once per appearance.** Each fault is announced on its own — two faults on the same part of the printer are two notifications.
- **A flicker is not repeated.** A fault that disappears and comes back within 10 minutes is not announced again — unless the print state changed in between (the print was resumed, for example), or the fault was gone for 10 minutes or longer.
- **After a restart of BamDude**, faults it already announced stay quiet if the printer is still reporting them. A partial status update leaves the record in place until the printer reports the fault source. A report can confirm that a fault cleared even if the rest of the printer card looks the same, including when a new print starts. The clear still counts when another report brings back the same code immediately afterward.
- **The code is the one on the printer's screen.** A fault from the printer's HMS list is named by its full four-group code — `0500-0600-0002-0070` — in the notification title and in a queue job's failure reason. A `print_error` keeps its short `XXXX_XXXX` form.

### Where the descriptions come from

Descriptions are Bambu's own — the whole catalogue, around 8 400 codes across
sixteen models, the H3C and the P3C from Bambu Studio 02.09, not a selection —
and they are looked up **per printer model**. The same code can name
a different mechanism on a different machine: on an X2D `0300_401F` says the
*right* hotend is missing, and that machine has two.

An error with no description is still shown, with its code and a link to Bambu's
HMS reference, so a fault the printer's own
screen is showing is never invisible here.

Ukrainian is ours: Bambu ships sixteen languages and Ukrainian is not one of
them, so BamDude translates the catalogue itself — every model is translated in
full. A code Bambu adds later appears in English until it is translated, never
blank.

### Remediation actions

The HMS error dialog surfaces the same remediation buttons the printer's own screen offers — **Resume**, **Stop**, **Ignore & Resume**, "**Filament extruded, continue**", **Stop Drying**, **Turn off Fire Alarm**, and so on. Which buttons appear is driven per model and per error code from Bambu's catalog, so a filament-runout fault offers different choices than a chamber-temperature fault. A model with no buttons of its own for a code gets the ones every model shares; a button Bambu Studio itself does not draw is not shown either.

Click a button and BamDude sends the matching MQTT command, then waits for the printer to actually act on it before confirming — a QoS-1 publish is acked by the broker even when the firmware silently drops a malformed HMS command, so BamDude samples the printer state after ~2.5 s and reports a failure if nothing changed. Needs `printers:control`; a Viewer sees the errors but not the buttons.

**Stop Printing** in this dialog is a person's stop like the one on the printer card: the print ends as cancelled, not failed — no *print failed* notification, and the queue is paused rather than put in error.

!!! note "Refreshing the descriptions"
    The description catalogue ships as JSON under `backend/app/data/hms/`, one
    file per printer model. Re-import it from a fresh BambuStudio checkout with
    `python scripts/import_hms_catalogue.py --bs-checkout <dir>`, then run
    `python scripts/translate_hms_catalogue.py --export` to collect any new
    strings for translation, and `--import` to lay them out. `--import` writes
    `uk/` from the work file alone — seed it from the existing translations
    first (see `backend/app/data/hms/README.md`).

!!! note "Refreshing the catalog"
    The action catalog ships bundled as JSON (`data/hms_actions.json`). When Bambu adds codes in a firmware update, regenerate it with `python scripts/update_hms_actions.py`, or refresh one model with `--device <serial prefix>` — as Bambu Studio does, it asks Bambu for that model alone and keeps only that model's rows.

---

## :material-web: WebSocket Architecture

```mermaid
graph LR
    A[Printer] -->|MQTT| B[BamDude Backend]
    B -->|WebSocket| C[Browser]
    B -->|WebSocket| D[Browser 2]
    B -->|WebSocket| E[Mobile]
```

- **Auto-reconnect** on disconnect (3 s back-off)
- **Delta updates** — only changed data is sent
- **Multi-tab** support
- **< 1 second** typical latency
- **Visibility-sync recovery** — when a backgrounded tab returns to focus, BamDude pings the WS + invalidates React-Query so stale data refreshes immediately. A "Reconnecting…" toast only appears after a >2 s outage to suppress flicker on quick blips.

## :material-key-variant: Camera-stream tokens

Live MJPEG and snapshots come back as `<img>`/`<video>` GETs that can't carry an `Authorization` header. BamDude issues a short-lived (60 minute) query-param token from `POST /printers/camera/stream-token`; the frontend threads it through every camera URL automatically. Archive thumbnails, the job's cover and the other pictures take a separate media token from `POST /auth/media-token`, which every signed-in user gets. Tokens are scoped to the logged-in user — login / logout invalidates the cache, and the `useStreamTokenSync` hook walks the DOM to retrofit any `<img>` source rendered before a token landed. See [Camera Streaming](camera.md) for the gory details.

---

## :material-access-point: WiFi signal strength

Each card surfaces a WiFi-strength glyph from the printer's MQTT report:

| Glyph | Signal |
|:-----:|--------|
| :material-wifi-strength-4: | Excellent |
| :material-wifi-strength-3: | Good |
| :material-wifi-strength-2: | Fair |
| :material-wifi-strength-1: | Weak |

Weak signal is the most common cause of "printer drops mid-print" + intermittent FTP errors — fix the WiFi before chasing dispatch bugs.

A printer with an Ethernet port (X1E, X2D, the H2 family) that is wired with Wi-Fi off shows an **Ethernet** badge instead of the glyph. The X1 Carbon, P1S and P2S have no Ethernet port and always show their Wi-Fi signal.

---

## :material-timer-sand: Total print hours

The expanded card shows the printer's total print hours. The figure is the printer's own runtime counter plus its hours offset — the correction you set when you edit the total print time of a machine that arrived with hours on it. It is not summed from the archive, and it is the same figure hours-based maintenance counts from. The runtime counter grows only while BamDude sees the printer connected and printing; paused and offline time are not counted — see [Maintenance → Interval Types](maintenance.md#interval-types). Useful for:

- maintenance scheduling — pair with the [Maintenance](maintenance.md) feature to flag rod / nozzle / belt jobs at the right hour mark
- spotting heavily-used machines when you're load-balancing the farm
- post-mortem on early-failure printers — high accumulated hours often correlates with bed wear / belt slack

---

## :material-folder: Printer file browser

Browse and manage the files on a printer's storage right from the printer card — on the SD card, and on the built-in storage of printers that have it.

### Opening it

Click the **folder icon** (:material-folder:) on any printer card → modal opens against the live FTPS session.

### Which storage you are looking at

**X2D, P2S and the H2 family (H2C, H2D, H2D Pro, H2S)** keep files in built-in storage as well as on a card. On those printers the modal shows a **SD card / Internal storage** switch, and everything below works on both: listing, download, plate previews, Save to Library and delete.

- A printer with **no card inserted** opens on its internal storage rather than on an empty list.
- Printers with only a card — every A1 and P1 — show **no switch**: the card is their only storage.

!!! note "Why the switch is not on every printer"
    Internal storage is reached over a second, printer-native file channel that only the newer generation speaks. BamDude decides by what the printer reports about itself, not by model name.

### Navigation

- **Quick-access buttons** for `Root`, `Cache`, `Models`, `Timelapse` — jumps to the typical Bambu paths.
- **Breadcrumb path** with back-step navigation.
- Click folders to descend.

**On internal storage the shape is different**, and the modal reflects it:

| | SD card | Internal storage |
|---|---|---|
| Structure | folder tree | flat list |
| Path bar / breadcrumbs | yes | not shown — there is nothing to descend into |
| Quick-access | folder shortcuts | **Models** and **Timelapses** — two separate catalogues, not two directories |
| **Clear SD card** | yes | not offered |
| Free space | when the printer reports it | not shown — the printer does not report it on this channel |

The **Timelapses** button appears only on printers that actually keep recordings internally. That is a separate capability from keeping models: a machine can do one and not the other.

### When a folder can't be listed

An empty panel is not the only answer: the modal tells a folder that is empty from one the printer did not list completely.

| The panel says | What happened |
|---|---|
| **No files in this directory** | The printer listed the folder completely, and it is empty. |
| **This folder is not on the printer.** | The printer refused the folder, and the folder above it — listed completely — does not contain it. |
| **The printer refused to list this folder.** … | The printer refused the folder, and BamDude could not tell whether it exists. |
| **The printer's file service did not answer, so this folder could not be listed.** … | No connection, a transfer that failed, or an answer with a line BamDude could not read. |
| **The printer is taking longer than usual to list this folder.** … | The listing is still running. The refresh button (:material-refresh:) joins it instead of starting another one. |

A yellow banner at the top explains a slow or failed listing. If a complete listing is available from before, its entries stay below the banner, with the note **Showing the last complete listing of this folder.** The empty-folder message appears after a complete listing confirms the folder is empty.

!!! note "One transfer at a time"
    A printer's file service handles one session at a time, and BamDude sends it one at a time: a long download — a large timelapse, a 3MF being recovered — makes a listing wait until it has finished. The SD card and built-in storage each have a channel of their own.

### Selection + bulk operations

| Action | Single | Multiple |
|--------|--------|----------|
| **Download** | The file itself | One ZIP archive of the selection |
| **Save to Library** | Lands the 3MF as a Library file (BamDude-only) — folder picker prompts for destination | Same, batched |
| **Delete** | Confirm + delete | Bulk-delete with confirm |

The **Save to Library** path also auto-promotes bare `.3mf` filenames to `.gcode.3mf` when the bytes are sliced (probes the zip for `Metadata/plate_*.gcode`), so the Library's tag/parser pipeline classifies it correctly.

Click a file's checkbox to select it. **Shift**-click selects every file shown between the last file you clicked and this one, in the order and under the filter on screen; files the filter hides are never included. **Select All** and **Deselect All** do the same without a keyboard.

A selection follows what the printer says. A file leaves the selection when a complete listing no longer has it. While the printer has not answered — the list on screen is then the last complete one — the selection is kept and marked **list not confirmed**, and **Download** asks for a fresh listing first instead of acting on the old one.

### Downloading files

**Download** does not hold the file in the browser. BamDude prepares it on the server's disk and your browser then saves it like any other download, so a folder of timelapses does not have to fit in memory.

A strip above the buttons shows what is happening:

| The strip says | What it means |
|---|---|
| **Waiting for a free download slot…** | Two downloads are prepared at a time on the whole server; yours is next. |
| **Preparing the download…** / **Preparing file 3 of 12…** | Files are being read from the printer, with the amount received so far. **Cancel** stops it. |
| **Stopping the download…** | You cancelled; the transfer from the printer is being stopped. It reads **The download was cancelled.** only once it really has. |
| ***name* is ready** | The browser has started saving it. **Save** saves it again; **Discard** frees the space on the server. |
| ***N* of *M* files could not be downloaded** | The printer did not give some files; each is listed with the reason. **Save the rest** takes the archive without them. Nothing is saved until you choose. |

If no file at all could be read, the download fails and says so — you never get an empty archive.

You can close the window while a download is being prepared. BamDude asks whether to **Keep downloading** in the background or **Cancel the download**; open the file manager for that printer again to find it and save it. A download is visible only to the sign-in that started it: it is not listed in another browser, or after you sign in again. A prepared download is kept for an hour.

A download stops by itself, and nothing is handed out, when:

- your access to the printer's files is removed, your session is ended or your account is deactivated while it is being prepared;
- the selection grows past 10 GB, or the server would be left with less than its reserve of free space (5 % of the volume, at least 512 MB);
- it has been preparing for 45 minutes;
- a backup is restored.

One download takes at most 1000 files, from the storage you are looking at.

### Files a print is using

A printer reads the running job from its own storage, so deleting that file ends the print. BamDude refuses to delete:

- the file of the print in progress — running, paused or still being prepared — and the working copies the printer keeps of it in `cache`, on the card and in built-in storage alike;
- the file of a print that BamDude is about to start.

Other files are deleted as usual while a print runs. When several files are selected, each one is answered on its own: the files that stay are named with the reason and remain selected, and the rest are deleted.

**Clear SD card** works only on a printer that is connected and idle with no print about to start. If a print starts while the card is being cleared, the clear stops and reports how many files it had removed.

Nothing is deleted from a printer whose current state BamDude does not know — one that is disconnected or has stopped reporting. Wait for it to reconnect and try again.

### Sort + filter

| Control | Options |
|---------|---------|
| **Sort** | Name (A–Z / Z–A), Size, Date |
| **Filter** | Live substring match against the filename |

### Storage info

When the printer reports it, used / free space appears in the modal header. It is reported for the SD card only — see the table above.

### What BamDude leaves on the printer after a print

Set per printer, in its settings: **Clean up after print**. A newly added printer has it **on**; a printer added before the setting existed keeps whatever it is set to.

| | SD card | Built-in storage |
|---|---|---|
| **Clean up on** | The file BamDude sent is deleted, and so is the copy the printer made in `cache` | The copy the printer keeps is deleted |
| **Clean up off** | The file is moved out of the card's root into `cache`, and the saved print-parameters file is rewritten to match | The file is left exactly where the printer put it |

This clean-up never removes a file that a newer print is using, even when that print was started from the slicer or the printer's screen under the same name. It has two minutes; when they run out, the step in progress finishes and the rest is left on the printer.

The move on the card is not tidiness — it is protection. A printer will re-start whatever is sitting in the **root** of its card after a power cut, so a finished job left there can print itself again unattended. Nothing auto-starts from built-in storage, so there is nothing to move it away from.

!!! note "One upload is several files on the machine"
    BamDude sends `Cube.3mf`; the printer writes its own `Cube.gcode.3mf` into the card's `cache` and, if you have **store sent files to storage** switched on, into built-in storage as well. Cleanup clears all of them — and checks each file's contents first, because that same name is what a print sent straight from Bambu Studio leaves behind. A file that does not match is left alone.

---

## :material-image-multiple: Printer images

Customise the card by uploading a printer image:

1. Click the settings cog on a card.
2. Upload an image (~300×200 works best).
3. The image replaces the default card hero.

Per-printer; backed up with the rest of the install.

---

## :material-bell-ring: Status-change notifications

Wire any of these state changes to your notification channels:

| Event | Fires when |
|-------|------------|
| **Printer offline** | MQTT connection drops past the offline threshold |
| **Printer error** | A new HMS fault of severity Fatal or Serious — once per appearance, see [HMS notifications](#hms-notifications) |
| **Print complete** | Job finishes (printed-percentage = 100) |
| **Print failed** | Job ends with a non-success status |
| **First layer complete** | First layer finishes (early-fail catch) |
| **Pause coming up** | Shortly before a [pause added in the slicer](#next-pause) |

Configure under **Settings → Notifications** — see [Notifications](notifications.md).

---

## :material-bug: MQTT Debug Logging

A recording of a printer's MQTT traffic, kept in a file:

1. Open the printer card's menu and choose **MQTT Debug**.
2. **Start Logging** writes every message to and from the printer into `mqtt/mqtt-<date>-<printer id>.log` in the log directory, one message per line. It keeps running with the dialog closed and across a restart of BamDude; the card shows a **REC** badge with the file's size. Nothing limits that size, so stop it when you are done.
3. The dialog shows the last 500 messages of the file and refreshes every second: search the topic or payload, filter **Incoming** / **Outgoing**, click a message to expand its JSON.
4. **Download** saves the file as it is — unedited, so it holds the printer's serial number and local addresses. **Clear Log** empties the view and deletes the printer's recordings; a recording that is running carries on into a fresh file.

Recordings older than the log retention setting go with the old logs, except one that is still running.

---

## :material-lightbulb: Tips

!!! tip "Print Farm View"
    Use Small card size for monitoring many printers at once on a large screen or dedicated tablet.

!!! tip "Early Error Detection"
    Enable HMS error notifications to catch problems before they ruin a print.

> Originally based on [Bambuddy](https://github.com/maziggy/bambuddy) documentation.
