---
title: "Environment Sensors"
description: "Zigbee and Home Assistant sensors for printers and spool storage — readings, history, alerts, and optional print holds"
---

Pair a Zigbee temperature/humidity sensor and BamDude reads the room your printers stand in: current values wherever you are in the app, a chart of the last week, and a message when it leaves the limits you set.

Zigbee sensors use the **same radio as Zigbee smart plugs** — one dongle drives both. If you want Zigbee readings, set up the coordinator on the [Smart Plugs](/features/smart-plugs/) page. Home Assistant sensors use your existing HA server and do not need a Zigbee radio.

---

## :material-thermometer: What it is for

Filament cares about humidity. ABS cares about draughts. A print that warps at 3 a.m. and a print that warps at noon usually differ by something nobody was in the room to see.

BamDude records Zigbee readings and can notify you when they leave their limits. A Home Assistant sensor attached to a printer can also hold queued starts while its configured alert is active; this is optional and does not stop a print already running.

## :material-home-automation: Home Assistant sensors

Configure the Home Assistant connection in **Settings → Network**. Open **Settings → Smart plugs → Sensors** and press **Add sensor → Home Assistant** to bind a numeric or binary entity to a printer or spool-storage location. Zigbee and HA sensors share this one section; the source and place filters help find a binding. You can bind the same HA entity to several places; its card groups those uses while keeping their names, alert conditions, notifications, readings and histories independent. Printer bindings also have an optional **Block print** switch. Binary sensors can alert on either on or off; numeric sensors can alert above or below a threshold, including sensors without a unit. A sensor hidden on a printer or storage card remains manageable in Settings.

An alerting printer binding holds pending queued jobs until the condition clears. AutoQueue prefers a ready printer when it has another compatible choice. If Home Assistant is unavailable or the reading is old, the hold releases so a disconnected HA server cannot strand the queue. This is an operational hold, not a safety interlock; manual starts at the printer and prints already running are outside it.

**Inventory → Locations** also accepts HA entities for a spool-storage place. Temperature, humidity and battery readings have a guided picker; other numeric or binary entities remain available through the sensor API. A location binding can have its own alert and notification, but it never blocks printing. Replacing an entity starts a new history revision, so readings from different devices or units are not joined into one chart. HA readings share the sensor-history retention setting with Zigbee.

You can mix HA and Zigbee sensors in one place. Both appear as separate chips; when several visible sensors report the same quantity, choose the **primary** reading for its compact inventory display. Until you choose one, that compact value stays blank. The inventory table's temperature, humidity and battery columns are optional and initially hidden. With sensor-read permission, you can sort by these live readings across the full inventory; spools without a current reading appear last.

---

## :material-plus-circle: Adding a sensor

1. **Settings → Smart plugs → Zigbee** — press **Pair** and put the sensor in pairing mode (usually a long press on its button).
2. When it appears in the paired list, press **Add as sensor**.
3. Give it a name and, optionally, an initial room, printer or spool-storage place. Open **Edit sensor** to add more bindings. You can also start from **Settings → Smart plugs → Sensors → Add sensor → Zigbee** after pairing.

One physical sensor can be shown in several places. Each binding can have its own label, display order and alert limits. Removing a binding leaves the sensor, its other bindings and its single measurement history intact. A new binding starts with notifications off until you enable them for that target.

Removing a sensor from the list is **not** the same as removing it from the network: it stays paired and keeps its settings, so adding it back restores what it had.

:::tip[Which sensors work]
Any Zigbee sensor that reports through the standard temperature (`0x0402`), humidity (`0x0405`), CO₂ (`0x040D`) or PM2.5 (`0x042A`) clusters. Tested against the SONOFF SNZB-02DR2. A sensor that reports a quantity BamDude does not yet know is not broken — it simply shows the quantities it does know.
:::

---

## :material-eye: Where readings appear

| Where | What you see |
|---|---|
| **Sidebar**, next to the smart-switches button | Every sensor, its place, and what it reads right now. Available on any page. |
| **Printers page**, grouped by location | The readings for that place, in the group heading itself |
| **Printer card** | Readings explicitly bound to that printer |
| **Inventory → Storage Locations**, or a selected storage-location filter | Readings for that spool storage place |
| **Settings → Smart plugs → Sensors** | The full card: every quantity, when it last reported, battery, and the buttons for charts and limits |
| **Telegram bot**, a printer's **Plugs & sensors** | The readings bound to that printer, with alarms marked — see [the bot](/features/telegram-bot/#plugs-and-sensors) |

A sensor covers **the place it stands in and everything inside it**. One sensor on a workshop reads out above every shelf in that workshop — you do not need one per shelf. Where two sensors apply to the same group, both are shown, nearest first.

---

## :material-chart-line: History

Every reading is recorded. Press the chart button on a sensor — in the sidebar, in a group heading, or on its card — for the last 6 hours, day, two days or week, one quantity at a time.

Readings are grouped into short intervals so a week is a chart your browser can draw rather than tens of thousands of points, and the tooltip says how long each point covers. The lowest and highest the sensor actually reached are shown beside the chart, where the grouping cannot hide them.

How long history is kept is set in **Settings → Data Management → Retention**, alongside the other measurement histories.

---

## :material-bell-ring: Alerts

Press the bell on a sensor's card in **Settings → Smart plugs → Sensors**.

Each quantity gets a row: a lowest value, a highest value, or both. Leave a field empty for no limit — "not above 30" and "not below 20" are separate worries and a sensor may have only one of them.

### The margin

The third field. A reading hovering on the line would otherwise ring, clear, and ring again; the margin is how far back **inside** the limit the value must come before the alarm clears.

With a maximum of `30` and a margin of `1`:

```
32 ──────────╱╲──────────────────
30 ──────╱──────╲─────────── limit
29 ────╱────────╲───────── clears
       ↑ alarm       ↑ all-clear
```

A value bouncing between 29.5 and 30.5 stays silent after the first alarm. The margin applies **only on the way out** — 30.1 alarms immediately, because a limit of 30 means 30.

### Battery

Battery is in the list too. It is the one limit worth setting even if you never set another: a flat cell is what makes a sensor stop reporting, and a warning at 20 % arrives days before the silence.

### When a sensor goes quiet

Reported separately, and it matters more than it sounds. Every other alert depends on readings arriving — without this one, a dead sensor and a perfectly comfortable room look exactly the same.

A sensor is considered silent when it has not reported for longer than its own expected interval allows. You are told again when it starts speaking.

The window is derived, not fixed: the sensor's longest promised reporting interval times the `zigbee_sensor_stale_multiplier` setting (default `2`) — so telling a sensor to speak less often moves the threshold with it. A per-device staleness override in the [reporting dialog](#reporting-settings) wins over the derived value.

:::note[After a restart]
BamDude does not announce silence for sensors it has simply not heard from yet — it waits until it has been running longer than the window it is judging. Restarting does not produce a burst of false alarms.
:::

---

## :material-send: Where alerts go

Alerts travel the same road as every other notification — see [Notifications](/features/notifications/).

Each provider has two switches under **Event Settings**:

| Switch | Covers |
|---|---|
| **Sensor readings** | A reading left its limits, and when it came back |
| **Sensor went silent** | A sensor stopped reporting, and when it started again |

The pair is deliberate. Being told a room got hot and never told it cooled down is worse than not being told at all, so the alarm and its all-clear are one switch. What people do separate is *the room* from *the device*, which is why there are two.

Both are **off by default** — nothing starts talking to you because you upgraded.

**Telegram** is finer-grained, as everywhere: the switches live per chat, and there each of the five messages (above the limit, below it, back in range, silent, reporting again) can be chosen on its own.

**Quiet hours apply** exactly as they do to every other notification.

---

## :material-tune: Reporting settings

The gear on a sensor's card opens the same dialog smart plugs use: how often the device should report each quantity, and how much a value must change before it is worth sending.

Battery sensors sleep. Saving new settings does not wait for one to wake — the dialog says *accepted*, *confirmed by the device*, *refused*, *not asked yet*, or *the device did not answer*, so a setting still on its way is visibly still on its way rather than silently pending.

One more verdict is worth knowing: **the device stored something else**. Cheap sensors quietly clamp what you asked for to what their firmware will do — ask for a report every 10 seconds and get one every 60. The dialog shows what the device actually stored rather than what you typed, because the difference is the reason a sensor seems slower than you configured it to be.

---

## :material-help-circle: Troubleshooting

| What you see | What it means |
|---|---|
| **Not on the network** | The device is not on the mesh at all — a flat cell, out of range, or the radio is down. Its name, place and settings are kept. |
| **Not answering** | On the mesh, but silent past the point where BamDude still vouches for the value |
| A **dimmed** value | That one quantity is older than its own interval. Normal for battery, which reports every few hours. |
| No readings anywhere, all sensors at once | The radio. The sidebar and the sensors section both carry a status dot for it. |
| Readings but no alerts | Check the two provider switches above — both are off until you turn them on |
