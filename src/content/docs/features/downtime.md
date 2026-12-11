---
title: "Downtime and Repairs"
description: "A journal of every stretch a printer could not print: why it stopped, what was done and which parts went in"
---

With **Extended maintenance** switched on, BamDude keeps a journal of printer downtime. A record covers one stretch a printer could not print, from the moment it stopped to the moment it printed again, and holds the cause, a description, the events that opened it, the maintenance tasks done during it, the [spare parts](/features/spare-parts/) used and photos.

---

## :material-toggle-switch: Turning it on {#turning-it-on}

On the **Maintenance** page, **Settings** tab, switch on **Extended maintenance**. The switch applies to the whole farm; changing it needs the `settings:update` permission. It is off on a new farm.

With it on, **Maintenance** in the menu opens a second level:

| Entry | What it is | Shown to |
|---|---|---|
| **Overview** | The [Maintenance Tracker](/features/maintenance/) as before. Its badge counts the tasks overdue and due soon: red when one is overdue, yellow otherwise | `maintenance:read` |
| **Downtime and repairs** | This journal. Its yellow badge counts the closed records still without a cause | `maintenance:read` |
| **Spare parts** | The [spare-parts stock](/features/spare-parts/): what is on the shelf, its acts, its parts' service life and the catalog | `spare_parts:read` |

Switching it off hides both pages, and the triggers below open nothing — no record and no [wait](#waits). A record left open still closes when its printer prints again. The records and the stock stay, and show again when the switch goes back on.

---

## :material-alert-octagon: What opens a record {#what-opens-a-record}

A record opens by itself when one of these happens:

| Event | When |
|---|---|
| **HMS** | The printer raises a serious HMS error while it is not printing — a printer that keeps printing is not down. A serious error raised while the printer was still printing opens the record when the printer pauses. A code on the farm's list of [HMS codes that open no record](#hms-codes) opens nothing. When the HMS notification takes a camera snapshot, the snapshot becomes a photo of the record. |
| **Print failed** | A print ends failed. A print a person stopped — from BamDude or on the printer's screen — and a calibration print open nothing. |
| **AI detection** | [Obico](/features/obico/) or [OctoEverywhere](/features/octoeverywhere/) detects a failure and its action pauses the print. A detection that only notifies opens nothing. The frame the detector judged becomes a photo of the record. The printer's own detection opens a record too when it pauses the print — spaghetti, a first-layer defect, a foreign object on the plate — with the detector **The printer itself**, the code and its text; the list of [HMS codes that open no record](#hms-codes) does not apply to it. |
| **Maintenance mode** | The printer is put into Maintenance Mode on the **Printers** page. |
| **Offline** | The printer drops off the network mid-print and stays off as long as the offline notification waits. The record starts at the moment it dropped. |

A pause that is no fault — the filament ran out, the door opened, a person paused the print — opens no record: it is a [wait](#waits).

A printer has at most one open record. Whatever happens while it is open joins it as another event, so a nozzle clog that raises three HMS errors and fails the print is one record with four events.

The record closes by itself when the printer prints again: a print starts or a paused print resumes, or the printer comes back online still printing. Leaving Maintenance Mode closes it as well. While the printer is in Maintenance Mode, a print started from its screen does not close the record.

A record never takes a printer out of the queue. Only Maintenance Mode does that, as it always has.

When you put a printer into Maintenance Mode on the **Printers** page and hold `maintenance:update`, BamDude asks **Why is … stopped?** Pick a cause, or **Skip** and give it later in the journal.

---

## :material-format-list-bulleted: The journal {#the-journal}

**Maintenance → Downtime and repairs**, tab **Journal**, lists the records, newest first, 50 to a page:

| Column | |
|---|---|
| **Printer** | The printer, by the name it had when the record opened |
| **Start** / **End** | An open record shows **ongoing** |
| **Duration** | Of an open record, up to now |
| **Cause** | Or **without cause** |
| **Who** | The person who last handled the record, or **System** for one the triggers opened and nobody touched |

The filters: **State** (All / Open / Closed), **Printer**, **Without cause only**, **From** / **To** (whole days, both included) and **Show «not downtime»**. Click a row to open the record.

### A record by hand {#a-record-by-hand}

**New record** opens a record yourself — for a stop the triggers could not see, or one in the past. Choose the **Printer**, the **Start**, the **End** (leave it empty for a downtime still going on), a **Cause** and a **Description**, then **Create**. The end may equal the start but not come before it.

A printer has one open record at most: when you open a second one for a printer that already has one, BamDude takes you to the open record instead.

When a printer itself asks for maintenance on its screen, **Record the maintenance** on the [Maintenance page](/features/maintenance/#printer-reminders) opens this form with the printer fixed, the cause **Planned maintenance** and the reminder's text as the description, and takes you to the record once it is created. The reminder becomes the record's first event, **The printer asked for maintenance**; if the printer has an open record already, the reminder is added to that one and you are taken there. Once the printer no longer shows the reminder, the record is refused: **The printer does not ask for this maintenance now**.

### One cause for several records {#bulk-cause}

Tick the records (the box in the header ticks the whole page), then **Assign cause**: choose the cause and, if you like, a description. A description you fill in replaces the description of every selected record.

---

## :material-timer-sand: Waits {#waits}

A printer that has work but waits for a person stands too, though nothing is broken: the filament ran out mid-print, the door opened, someone paused the print, or a job waits for the plate to be cleared. BamDude writes such a stop down as a wait, apart from the records, so the time the farm stood has a reason even when it was no fault.

A wait opens by itself when:

- a print pauses and the printer has no open record;
- a job in the printer's queue waits for the **Clear Plate** confirmation after the previous print. A plate left uncleared with no job waiting for it — a printer left for the night — is no wait. When that print ended while BamDude was stopped, the wait starts at the end the print's time estimate gives — or where the printer's previous wait ended, if later;
- BamDude started with [new automatic starts paused](/features/farm-startup/), and a connected printer that is not printing has a job of its own queue it could take — not one set to start later or by hand, or held back by a sensor interlock or by drying with [**Wait for drying to complete**](/features/ams/#queue-auto-drying) on. A plate to clear still comes first: that printer waits for its plate.

It closes when the print goes on or ends, when the plate is cleared or no job waits for it any more, when new starts are allowed again, and when a record opens: an incident that starts during a wait ends the wait at that moment, so a stretch is counted as one or the other, never both. A pause over a serious HMS error opens a record, not a wait. A record a person closes, or marks [not downtime](#not-downtime), while the printer still stands paused — a false alarm of the printer's own detection, say — leaves the rest of the pause a wait: it starts where the record ends and goes on until the print does. A wait shorter than a minute is dropped when it closes. A plate wait BamDude lost for a moment — after its restart or a short drop of the connection the printer counts as offline — and finds again for the same print within five minutes goes on as the same wait, and so does a wait for paused new starts; longer, it ends where the printer was lost. A printer has at most one open wait.

| Reason | When |
|---|---|
| **Filament ran out** | The pause came with a filament runout — of an AMS slot or of the external spool |
| **Door open** | The printer paused because its door was opened |
| **Pause in the file** | The sliced file pauses at this layer |
| **Paused by a person** | Someone paused the print, from BamDude or on the printer's screen — the printer does not tell the two apart |
| **Plate check** | The printer's check of the plate before the print stopped it |
| **Printer message** | An HMS code BamDude has no reason for; the list shows the code and its text |
| **Unknown** | The printer gave nothing BamDude can read |
| **Plate not cleared** | A job waits for the plate to be cleared |
| **New starts paused after restart** | The printer had a job it could take while new automatic starts stood paused after a restart |

The reason is what BamDude saw when the wait opened, and it stays.

The tab **Waits** lists them, newest first, 50 to a page:

| Column | |
|---|---|
| **Printer** | The printer, by the name it had when the wait opened |
| **Reason** | With the HMS code and its text when a code named it |
| **Start** | |
| **Duration** | Of an open wait, up to now |
| **Print** | The print that waited — a link to it in the archive; a calibration print, which the archive does not list, shows its name only |
| **Note** | |

A `~` before a time means BamDude was not watching then — it started while the printer stood paused, the printer left the pause while it was disconnected, or a print ended while BamDude was stopped — and the time is when BamDude saw it, or, for that print's end, the end its time estimate gives.

The filters: **Printer**, **Reason**, **From** / **To** (whole days, both included) and **Show «not counted»**.

With `maintenance:update`, the pencil on a row opens the wait. **Not counted** keeps it in the list and counts it in no figure — a test, a pause that was part of the job; a **Note** says why. The start, the end and the reason are what BamDude saw and are not edited, and a wait is never deleted.

---

## :material-chart-bar: Statistics {#statistics}

The tab **Statistics** sums the journal up for a period. **From** / **To** are whole days, both included; left empty, the period is all time up to now. **Group by** lays the rows out **By printer**, **By model** or **By cause**, the longest downtime first, and the row **Farm** under them is the whole farm of the printers you can see.

| Column | What it counts |
|---|---|
| **Failures** | The stops that started in the period and are not planned. A cause marked **Planned** makes its records planned; a record without a cause counts as a failure. Records of one printer that overlap — a record backdated beside the one BamDude opened — are one stop |
| **Downtime, h** | The time inside the period the printer's records cover, planned or not, an overlap counted once. An open record counts up to now |
| **Planned, h** | The planned records' part of that time |
| **Mean repair, h** | MTTR: the mean full duration of the period's failures whose records are all closed |
| **Print hours** | The hours printed in the period, counted as the [Stats](/features/stats/) page counts them |
| **Between failures, h** | MTBF: print hours per failure. Empty with no failure or no printing |
| **Repair cost** | What the [acts](/features/spare-parts/#acts) **For a repair** and **Installation** dated in the period cost: by the act's printer, or by cause by the cause of the act's record. A reversed act is not counted. Shown only to someone who holds `spare_parts:read` as well |

Records marked [not downtime](#not-downtime) count nowhere. **By cause**, a stop whose overlapping records name two causes counts under each. A figure that cannot be known shows **–**: a cause has no print hours of its own, so its **Between failures** takes the farm's print hours over its failures, and a deleted printer's records stay under the name it had (**By model**, in the row **Deleted printers**), without print hours. **Farm** is counted on its own, not added up from the rows above it: an act of no printer, or by cause of no record, adds to it alone. A user whose groups are limited to some printers sees the figures of those printers only, **Farm** included: no deleted printer's records or prints.

### The waits block {#wait-statistics}

Below the records, the block **Waits** counts the [waits](#waits) of the same period, grouped the same way — **By cause** lays them out by reason:

| Column | What it counts |
|---|---|
| **Waits** | The waits that started in the period |
| **Wait, h** | The time inside the period the waits cover. An open wait counts up to now |
| **Stood in all, h** | The records and the waits together, an overlap counted once: the whole time the printer stood. A reason row leaves it empty; **Farm** always has it |

Waits marked **Not counted** and records marked not downtime count nowhere. Failures, mean repair, between failures and the journal's «without cause» never see a wait.

---

## :material-file-document-edit: A record {#a-record}

| Part | What you can do |
|---|---|
| **Times** | Change **Start** and **End** and **Save times**. Under each, BamDude shows when the triggers saw it, so a corrected time can be checked against the observed one. An open record has no end to edit: **Close** ends it now. |
| **Cause** | **Set cause** or **Change cause**. |
| **Description** | Free text, plus the quick texts below it (**Scheduled maintenance**, **Clogged nozzle**, **Hotend replacement**, …), each of which adds itself to the text. **Save description** saves it. |
| **Events** | What the triggers saw: the event, its time, an HMS code and its text, the print (a link to it in the archive), the detector, the frame. A record made from the printer's reminder starts with that reminder. |
| **Maintenance done** | The printer's maintenance tasks. Tick the ones done during this downtime and **Mark done**: each resets its counter exactly as **Reset** on the Maintenance page does, and its history entry belongs to this record. A closed record dates them at its end, with the print hours of its end; a task reset since then keeps its later reset, and the record still gets its history entry. A task already marked done in the record is not recorded again, and a task marked done here cannot be taken back. |
| **Parts used** | What the repair took from the [stock](/features/spare-parts/#parts-used): **Write off for a repair** and **Install** write acts on the record's printer, and **Parts cost** adds them up. Needs `spare_parts:update` as well. |
| **Photos** | **Add photos** — PNG, JPEG or WebP, up to 20 MB each and 30 to a record — with a **Caption** each. The frames the triggers take stop at 10 to a record, so a record that keeps collecting errors leaves room for yours. |

The record also shows its duration, the printer's print hours at the start, who opened it and who handled it last.

### Not a downtime {#not-downtime}

**Not downtime** takes a record out of the journal: a test, a false alarm, a stop that was part of the day. An open record ends then, so the next stop opens a record of its own; if the printer still stands paused, the rest of the pause is a [wait](#waits). When the record holds an HMS event with a code, the dialog offers **And never open a record for this code again**, which puts the code on the farm's [list](#hms-codes). The **Show «not downtime»** filter brings such records back into view, and **It is a downtime** returns one to the journal.

### Deleting a record {#deleting-a-record}

**Delete record** needs the `maintenance:delete` permission. The record goes with its events, its photos and the parts noted in it before the stock was kept. The maintenance done in it stays in the maintenance history, and the stock's acts and installations stay without the link to the record.

---

## :material-tag-multiple: Causes and HMS codes {#causes-and-hms-codes}

The tab **Causes and HMS codes** holds the farm's two lists.

### Causes {#causes}

A cause is what a downtime is put down to. Ten come with BamDude, each in a category:

| Category | Causes |
|---|---|
| Hotend and nozzle | Nozzle clog, Hotend replacement |
| Extruder | Extruder grinding filament |
| Motion | Belt or rod problem |
| Bed and adhesion | Bed adhesion |
| AMS and feed | AMS feed problem |
| Electrics and board | Electrical fault |
| Firmware and connection | Firmware or network |
| Operator | Operator error |
| Planned maintenance | Planned maintenance |

There is also the category **Other**. **Add cause** needs `maintenance:create`; renaming a cause, its **Category**, **Planned** (a planned stop such as scheduled maintenance, counted apart from failures) and **Archive** need `maintenance:update`. A cause is archived, never deleted: the records that name it keep it. **Show archived** lists the archived ones, and **Restore** brings one back.

### HMS codes that open no record {#hms-codes}

A filament runout or a «device is busy» notice is part of a working day, not a stop. An HMS error whose code is on this list opens no record. A code is the full one — 16 hexadecimal digits for an HMS message, 8 for a print error — and `?` stands for any one digit, so `12??2?0000020001` is the filament runout of any AMS lite slot. Separators you type (`1200_2000_0002_0001`) are dropped.

The list starts with the routine codes, marked **built in**: the filament runouts and empty slots of the AMS, AMS lite, AMS-HT and AMS 3H, an external spool that has run out, is empty or is reported as tangled or jammed (an A1 reports the end of its reel that way), «device is busy» and «MQTT command verification failed». A runout that also reports a fault (purging went wrong, say) and a failed feed from the AMS are not on it and still open a record. A code without a note shows the HMS catalogue's text of a code it matches — for a code with `?`, as an example. You can remove any code, built in or not; an update never brings a removed one back.

Adding a code needs `maintenance:update`, removing one `maintenance:delete`.

---

## :material-send: From Telegram {#telegram}

The [Telegram](/features/telegram-bot/) alert of a printer error, a failed print, an AI detection or a printer that went offline carries a row of buttons while the printer has an open record:

- **Cause** — pick a category, then the cause.
- **Description** — your next text message becomes the record's description, replacing the one it had; **Cancel** leaves it.
- **Close downtime** — closes the record now.

The row is shown to chats whose group holds `maintenance:update`, and every tap checks again that the journal is on, the record still exists and its printer is inside the chat's printers. Parts used and photos are added on the web.

---

## :material-shield-account: Permissions {#permissions}

| Action | Permission |
|---|---|
| See the journal, the waits, the statistics, a record and its photos | `maintenance:read` |
| See the repair cost in the statistics | `maintenance:read` and `spare_parts:read` |
| Open, edit, close and dismiss a record; assign a cause; mark tasks done; add and delete photos; edit causes; add an HMS code; mark a wait not counted and write its note | `maintenance:update` |
| Add a cause | `maintenance:create` |
| Delete a record; remove an HMS code | `maintenance:delete` |
| Write off for a repair or install a part from a record; remove a part noted before the stock | `maintenance:update` and `spare_parts:update` |

A user whose groups are limited to some printers sees only those printers' records and waits. A record outlives its printer: deleting a printer closes its open record and its open wait, and its records and waits stay under the name it had, visible to users without a printer limit — as in the [maintenance history](/features/maintenance/#maintenance-history).

The journal, its waits and its photos are part of the [backup](/features/backup/).
