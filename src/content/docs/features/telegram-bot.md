---
title: "Telegram Bot Setup"
heading: "Telegram Bot"
description: "Full printer control from Telegram with inline menus"
---

BamDude includes a built-in Telegram bot (aiogram 3.x) for full printer control, monitoring, and notifications directly from Telegram.

---

## :material-robot: Overview

The Telegram bot provides:

- **Printer status** -- View all printers with real-time status
- **Print control** -- Pause, stop, and resume prints
- **Camera snapshots** -- View live camera images, with the print controls attached to the photo
- **Skip a failed object** -- Cancel one part mid-print instead of losing the plate
- **Speed control** -- Adjust print speed on the fly
- **Plugs and sensors** -- See a printer's power, switch its plugs, run its scripts and read its sensors
- **Print from library** -- Browse and start prints from your file library
- **Send the bot a file** -- It lands in the library, and can be printed straight away
- **Queue management** -- View and manage the print queue
- **Calibration** -- Trigger printer calibration routines
- **Maintenance** -- View and mark maintenance tasks as complete
- **Statistics** -- View print statistics
- **Actionable notifications** -- Inline buttons on print complete, failed, progress

---

## :material-cog: Setup

### Step 1: Create a Telegram Bot

1. Open Telegram and search for **@BotFather**
2. Send `/newbot` and follow the prompts
3. Choose a name and username for your bot
4. Copy the **bot token** provided by BotFather

### Step 2: Configure in BamDude

1. Go to **Settings** > **Notifications**
2. Add a **Telegram** notification provider
3. Paste the bot token
4. Enable the provider
5. The bot starts polling automatically

:::note[Bot-level config is intentionally minimal (m045)]
The Telegram provider row only stores `name`, bot token, `enabled`, and the optional **daily-digest schedule** (`daily_digest_enabled` + `daily_digest_time`). Per-event opt-ins, quiet hours, and the per-chat digest opt-in all live on each `TelegramChat` — see **Per-Chat Notification Preferences** below. The 24 `on_*` event toggles and `quiet_hours_*` columns that the provider row shares with email / ntfy / pushover / discord / webhook / homeassistant / callmebot are normalised to dispatch-transparent values for telegram (`on_*=True`, `quiet_hours_enabled=False`) — they do not drive any behaviour for the bot.
:::

### Step 3: Authorize Your Chat

1. Open your bot in Telegram and send `/start`
2. The bot will register your chat
3. Go to **Settings** > **Notifications** > **Telegram Chats** in BamDude
4. Authorize the chat and assign a group (role)

:::note[Several Telegram bots]
Each enabled Telegram notification provider is a bot of its own. BamDude polls them together in one session, but a provider's commands, chats, notifications and daily digest stay with that bot. A token identifies one bot and can belong to only one Telegram provider.
:::

:::note[Per-message permission checks]
Every command and inline-button press passes through `auth_middleware` before the handler runs. The middleware looks up the chat in `telegram_chats`, resolves its assigned group, and rejects the action unless the group holds the matching `resource:action` permission (e.g. `printers:control`, `archives:read`). Unauthorized chats see "У вас немає прав" / "You don't have permission" instead of executing the action.
:::

### When the bot takes no commands { #no-commands }

If Telegram does not answer – the network is down, or the server came up before the router – BamDude tries again until it does; nothing needs a restart. The same goes for a connection that breaks while the bot runs. Until then the provider's card in **Settings** > **Notifications** says **The bot is not taking commands** and why:

- **Telegram does not answer.** BamDude keeps trying, at most a minute apart.
- **Telegram does not accept its token.** BamDude does not try again: correct the token in the provider's settings.
- **Its token is in use elsewhere.** Another BamDude or another program runs the same bot, and the commands go there. Stop it, or give this BamDude a bot of its own.

Notifications can still arrive meanwhile: BamDude sends them to Telegram directly, without the bot's buttons.

What you press or send while the bot is away for a minute or longer, or while BamDude is stopped, is not carried out once it is back – an old **Stop** would stop another print. The bot says so in the chat once; repeat what you still need. A 👍 or 👎 on a print's message is still taken, unless BamDude was restarted meanwhile.

Administrators are told in the web interface too: at once when Telegram refuses the token, and after 5 minutes without an answer. See [When a channel stops delivering](/features/notifications/#channel-failure).

---

## :material-message-text: Commands

The bot only registers a small set of slash commands; everything else is driven by the **reply keyboard** that `/start` sets up. Treat the keyboard buttons (📋 Printers / 🖨️ Queue / 📊 Stats / 📷 Camera / etc.) as the primary navigation — typing `/printers` or `/queue` won't match a handler and the bot will fall through to the unknown-command path.

| Command | Description |
|---------|-------------|
| `/start` | Register chat and show the main reply keyboard |
| `/help` | Show available commands |
| `/status` | Quick status of all printers |
| `/camera` | Camera snapshot picker |

---

## :material-view-grid: Inline Menus

The bot uses inline keyboard buttons for navigation instead of text commands:

- **Printer list** -- Tap a printer to see details, control, or camera
- **Print actions** -- Pause, stop, resume with confirmation
- **Speed presets** -- Quick speed adjustment buttons
- **Camera** -- Request a live snapshot
- **Plugs & sensors** -- A printer's plugs with their live state, on / off and its Home Assistant scripts, then its sensors
- **Calibration** -- Start bed leveling, vibration compensation, etc.
- **Queue** -- Paginated queue view with status indicators; **Up** / **Down** move a waiting job (with its batch) one place among the waiting jobs of the same printer's queue

---

## :material-image: Camera Snapshots

Request camera snapshots directly in Telegram:

1. Select a printer from the list
2. Tap **Camera**
3. A snapshot is sent as a photo message

`/camera` does the same without going through the printer list -- straight to a
snapshot when you have one printer, to a picker when you have several.

### The controls come with the photo

If the printer is printing and your chat may control it, the snapshot arrives
with the same buttons the printer card carries: **Pause** or **Resume**,
**Stop**, **Speed**, and **Skip an object**. This is the point of the feature --
seeing a problem and acting on it should not require leaving the chat.

They are the *same* buttons, built in one place, so they cannot drift apart from
the ones on the printer card. State is read at the moment the snapshot is taken,
not inherited from whatever screen you came from.

A chat with view-only access gets a plain photo, and so does an idle printer.

:::note[Stop asks first]

**Stop** ends the print and discards every part on the plate, and here it
sits right under a picture you have just glanced at. It asks for
confirmation -- in the bot generally, not only under the photo.
:::

A print stopped from the bot is recorded as stopped by a person, like one
stopped from the printer card. It ends as cancelled, not failed: no *print
failed* notification goes out, the printer's queue is paused rather than put in
error, and the job's owner gets the *stopped* e-mail.

---

## :material-power-plug: Plugs and Sensors

A printer's [smart plugs](/features/smart-plugs/) and [sensors](/features/sensors/) are reachable
from its card in the bot.

### On the printer card

- **🔌 Power** -- the state and draw of the plug that powers the printer (see
  [which plug powers the printer](/features/smart-plugs/#which-plug-powers-the-printer)),
  e.g. *ON · 182 W*. It is what BamDude already knows -- the draw from the plug's
  collected readings, on / off from its own reports or from its last switch or
  check -- not a question to the device, so the card opens as fast as before;
  **—** means there is no recent reading. A Home Assistant script as the
  printer's plug draws no line.
- **⚡ Turn power on** -- at the top of the card of an offline printer whose power
  plug is a switch not known to be on. The tap turns the plug on and opens the
  **Plugs & sensors** screen, which reads the plug afresh.
- **🔌 Plugs & sensors** -- when the printer has a plug or a sensor the chat may
  see; marked **⚠️** while one of the printer's sensors is in alarm.

### The screen

The printer's power plug comes first (⚡), then its other plugs that have **Show
on Printer Card** on (🔌), and its Home Assistant scripts (▶). Each plug's state
and power are read from the device when the screen opens or is refreshed; a
device that does not answer within 5 seconds shows **No connection to the device**
without holding up the others. A plug whose settings are incomplete shows **needs
setup in the web app**. Below come the printer's sensors -- 🌡 temperature,
💧 humidity, 📟 anything else -- with **⚠️** on an alarm and **(stale)** on a
reading that is out of date or a sensor that is not reachable.

### Who may do what

| Permission | What the chat gets |
|---|---|
| `smart_plugs:read` | The **Power** line and the plugs on the screen |
| `smart_sensors:read` | The sensors on the screen and the **⚠️** mark |
| `smart_plugs:control` (with `smart_plugs:read`) | **Turn on** / **Turn off** under a switch, **Run** under a script, and **⚡ Turn power on** |

A switch shows **Turn off** when it is on, **Turn on** when it is off, and both
when its state is unknown. An MQTT plug without a command topic is only read.

**Turn off asks first**: the keyboard becomes **Yes, turn off …** / **Cancel**.
When the plug powers a printer that is printing, the question is the same warning
the web interface shows. A switch from the bot is the plug's own button in the web
interface: turning on re-arms auto-off, turning off a plug marked **This plug
powers the printer** marks the printer offline, and the printer's
[linked scripts](/features/smart-plugs/#when-a-linked-script-runs) run as after a switch
by hand.

Every tap asks again, at the moment it is pressed, whether the chat still has the
permissions and the printer in its scope, whether the printer is still in the bot
(not archived or deactivated), and whether the plug still belongs to that
printer; otherwise the bot refuses, for a changed plug with **The plug has
changed — refresh**. Each switch from the bot is written to the log with the bot,
the chat, the printer, the plug and the result.

---

## :material-content-cut: Skip Objects

Cancel a single failed part and let the rest of the plate finish. Tap
**Skip an object** on the printer card or under a camera snapshot.

The bot sends the plate seen from above with a numbered marker on each object,
and a keyboard of those same numbers below it. Press a number, check the name
the bot reads back, and confirm.

- Markers are placed by the same code the web overlay uses, so a number means
  the same part in the bot and in the browser.
- Objects you have already skipped stay on screen, greyed out and inert. They
  are not removed, because removing one would shift every button beside it.
- Large plates paginate, fifteen objects to a page.

**Skipping cannot be undone**, so the bot confirms by name rather than with a
bare "are you sure?", and explains itself when it cannot help:

| What you see | What it means |
|---|---|
| No **Skip an object** button | The printer reported it cannot skip parts at all |
| "This plate was sliced without object labels" | The slice needs both *Label objects* and *Exclude objects*; see [Printer Control](/features/printer-control/#skip-object) |
| "Only one object is still printing" | Skipping it would end the print, which is what **Stop** is for |
| The list appears without a picture | This 3MF carries no top-down plate render. The bot will not draw markers on the three-quarter view instead -- they would point convincingly at the wrong part |

---

## :material-upload: Send the Bot a File

Forward or upload a document to the chat and it goes into your file library.

1. Send the file
2. Choose which library folder it belongs in (a **Telegram** folder is offered
   by default and created on first use)
3. The bot saves it with the same checks, thumbnails and duplicate detection as
   a web upload

If the file is ready to print, the bot offers to print it or queue it right
there. Models and STLs are accepted too -- they are perfectly good library
files -- and the bot says plainly that they cannot be printed until sliced,
rather than offering a button that would fail at the printer.

Telegram's Bot API caps downloads at **20 MB**. A larger file is refused
immediately, by name and with the limit stated, rather than after a wait.

---

## :material-book-open: Print from Library (Scene/FSM)

Start a print from your file library using an interactive flow:

1. Tap **Print from Library** in the main menu
2. Browse files with pagination
3. Select a file
4. Choose target printer
5. Confirm to print or add to queue

Print now and both paths for adding to a printer's queue use the linked account's saved profile for the selected model. If that account has no profile for the model, BamDude uses the system profile. AutoQueue resolves the profile when it selects a printer.

The flow uses aiogram's FSM (Finite State Machine) for multi-step interactions.

---

## :material-printer-3d-nozzle: Add Printer (Scene)

Add a new printer directly from Telegram:

1. Enter the printer's IP address
2. Enter the access code (8-digit code from the printer's network settings)
3. BamDude connects, auto-detects the printer model + serial, and adds it to the database
4. Confirm to add. **Takes AutoQueue jobs** on this step is on; tap it to add the printer without [AutoQueue placing jobs on it](/features/auto-queue/#takes-autoqueue-jobs) at once

:::note[No mDNS auto-discovery]
Telegram's add-printer scene asks for the IP + access code explicitly -- there is no automatic LAN discovery from inside the bot. Find the IP on the printer's screen (Settings > Network) before starting the flow.
:::

---

## :material-bell-ring: Actionable Notifications

Notifications sent to Telegram include inline action buttons:

| Notification | Actions |
|-------------|---------|
| **Print Complete** | Clear plate / Repeat print / Defects… / No defects (not on a swap-mode printer) |
| **Result Not Checked** | Defects… / No defects |
| **Print Failed** | Clear plate / Repeat print when a held run is known |
| **Maintenance Due** | Mark done |
| **Print Progress** | Pause / Stop |

Every completion control is bound to the exact completed run shown on its card. An old button cannot clear or repeat a newer print on the same printer; open the current printer card if Telegram says the card is stale. **Defects…** names the printer, print and run in every prompt. It offers one message per part with buttons 0–5 (*other…* opens a reply-only number prompt); reply to that exact prompt so a late number cannot land on another print. Needs the plate-clear permission and the printer in the chat's scope.

**No defects** marks the print's result as [checked](/features/archiving/#checking-a-prints-result) without recording anything else: the message gains a line *✅ Checked, no defects – name*, and the **Defects…** / **No defects** pair leaves it while the plate buttons stay. It is not a verdict — the defect count stays what it is — and it asks the same permission and scope as **Defects…**. On a printer in [swap mode](/features/swap-mode/) the completion message carries **Defects…** alone: a successful swap already counts its print as checked with no defects, so **No defects** would only repeat it. Both buttons come with the optional [Result Not Checked](/features/notifications/#result-not-checked) reminder, swap printers included — it names only a print nobody has checked.

**Reactions answer too.** On a print-complete or reminder message, 👍 marks the print as checked, exactly like **No defects**, and the bot replies who confirmed; 👎 records nothing and opens the same prompt **Defects…** opens. Three things to know:

- **In a group the bot must be an administrator** — Telegram delivers reactions in groups only to administrator bots. In a private chat nothing needs setting up.
- **A reaction on a message sent before BamDude was last restarted does nothing.** The buttons on that message still work.
- A reaction that does not apply — from a chat without the permission, an anonymous group administrator, or on any other message — is ignored without an answer.

---

## :material-account-multiple: Multi-Chat Roles & Authorization

BamDude treats every Telegram chat (private *or* group) as an independent
identity with its own role. Add as many chats as you want — typical layouts:

- **Owner private chat** — `Administrators` group, gets every event.
- **Workshop group chat** — `Operators`, only print-lifecycle events.
- **Read-only viewer chat** — `Viewers` group, can browse status but cannot
  pause/stop prints.

The bot is **token-shared, role-isolated**: one bot user serves all chats, but
`auth_middleware` resolves the per-chat group on every keypress before letting
the handler proceed. A chat without a group (auto-registered, pending setup)
can read nothing and do nothing until an admin assigns one in
**Settings → Notifications → Telegram Chats**.

Optionally link a chat to a BamDude system user (`user_id`) for audit logging.
Linking does **not** override the group's permissions — the group is the
authority on what the chat can do.

---

## :material-bell-cog: Per-Chat Notification Preferences

Each Telegram chat has its own notification configuration, edited in
**Settings → Notifications → Telegram Chats → <chat>**. None of these
preferences leak between chats — set them once per chat.

### Event filter

Pick which of the 47 event types (`backend/app/models/telegram_chat.py::ALL_NOTIFY_EVENTS`) this chat should receive. This is the **sole** authority for telegram per-event filtering — the bot-level provider row does not gate events. The defaults mirror what most operators care about:

| Default events ON |
|---|
| `print_complete`, `print_failed`, `print_stopped`, `print_paused`, `plate_not_empty`, `filament_deficit`, `queue_job_waiting`, `queue_job_skipped`, `queue_job_failed`, `printer_queue_completed`, `plate_changer_empty`, `ams_drying_suspended`, `scheduled_drying_failed` |

Everything else (`print_start`, `print_progress`, `pause_coming_up` — the
[heads-up before a slicer pause](/features/notifications/#pause-coming-up) —
`print_outcome_unchecked` — the
[reminder about an unchecked result](/features/notifications/#result-not-checked) —
`printer_offline`, `maintenance_due`, AMS humidity/temperature, queue
lifecycle, etc.) is opt-in. A workshop chat can subscribe only to `print_failed`; an admin
chat can subscribe to everything.

`should_notify(event_type)` runs on every notification: the chat must be
**active**, **outside quiet hours**, and the event must be in its enabled
list before a message is sent.

### Progress-milestone floor

Beside the Progress Milestones checkbox each chat carries a **minimum
duration**: 25/50/75% messages are muted for prints estimated shorter than
that many minutes (empty or `0` = always send). Per chat — an admin's
60-minute floor doesn't decide for an operator's chat that wants 10. See
[Notifications](/features/notifications/) for how the duration is estimated.

### Printer scope

A chat can be limited to specific printers — all, one, or several — in the
chat's settings. The scope covers **both directions**: notifications arrive
only from the chat's printers, and the bot itself lists, snapshots and
commands only them (printer list, cameras, queue view, controls; a button
from an old message aimed at an out-of-scope printer is refused). Events
that name no printer (test messages, farm-wide news) still reach every
chat — with exceptions that go only to chats left on all printers: the
AutoQueue's **Queue needs attention** summary, **Filament out of stock** of an
AutoQueue job and alerts of a room or storage sensor (see [Notifications → Per-Printer Filtering](/features/notifications/#per-printer-filtering)).
This replaced the old provider-level printer filter — for telegram
the provider binding is migrated onto existing chats and then cleared, like
every other provider-level knob.

### Quiet hours

Suppress notifications during a daily window (e.g. 22:00 → 07:00). Both
same-day (`08:00 → 18:00`) and overnight (`22:00 → 07:00`) windows are
supported — the comparison wraps midnight automatically.

| Field | Purpose |
|-------|---------|
| `quiet_hours_enabled` | Master on/off toggle |
| `quiet_hours_start` | Start time, `HH:MM` (24-hour) |
| `quiet_hours_end` | End time, `HH:MM` (24-hour) |

Quiet hours apply to *all* events for this chat — there's no per-event
override. Pair with the event filter to keep critical events on while
silencing low-priority ones.

### Daily digest

Toggle `daily_digest` on a chat to opt that chat into the once-per-day
summary message. **The digest time is configured on the bot, not on the
chat** — every opted-in chat receives its digest at the time set
on the provider row's `daily_digest_time`. The chat-card surfaces a
`📅 HH:MM` badge sourced from the bot's configured time when both ends
opt in, or an amber `digest off` badge when the chat opted in but the
bot has digest disabled (the chat-side toggle is then a no-op until
the bot is on).

A digest longer than Telegram takes at once – 4096 characters, about
70–100 events – comes in several messages, numbered in the heading.
See [Daily Digest example](/features/notifications/#digest-parts).

The digest is sent at its configured time even when the chat is inside
its quiet hours. If sending fails, its events are kept for the next
attempt and dropped after 48 hours; events carried over from an earlier
day show their date.

#### Digest format

With the daily digest on, the chat's settings offer a **Digest format**:

| Format | What the chat gets |
|--------|--------------------|
| **Full event list** | Every event, line by line. This is the default |
| **Event counts** | One message: how many events there were, and how many of each type |
| **Yesterday’s production and farm status** | One report: what the farm made yesterday and how it stands now |

The production report has up to four parts:

- **Yesterday's production** – prints completed, failed and stopped, the
  output after recorded defects, the filament used and the estimated losses.
  A print belongs to the day it ended on, by the server's clock.
- **Orders** – up to five orders with their progress, the parts added
  yesterday and, when the last three days allow an estimate, the time left.
- **Stock** – full spools in reserve: untouched, 1.75 mm, one colour, without
  a tag and in no printer. With their weight and, when filament was used in
  the last week, how many days they last at that pace.
- **The farm now** – printers online and printing, paused queues, and what
  needs attention: printers without fresh data, paused prints, plates to
  clear, HMS errors, low filament and maintenance that is due.

A figure that is not known for every print is left out, not shown as zero.
**Include costs** adds the cost of the filament, the wear and the losses.

What the chat sees follows its group's permissions and its printers:

| Part | Needs |
|------|-------|
| Production | `printers:read`, `stats:read` and `archives:read_all` |
| Orders | The above, `orders:read` and access to every printer |
| Stock | The above, `inventory:read` and access to every printer |
| The farm now | `printers:read`; queues, low filament and maintenance also need `queue:read`, `inventory:read` and `maintenance:read` |

The production report is sent even on a day without a single event. When
there is nothing to report or the chat may see none of it, the event counts
come instead.

Both short formats have a **📋 Full event list** button when there were
events: it opens the list in the chat, page by page. Only the newest digest's
list opens, and only while the chat still has access to every printer in it.

Two safety rails on the dispatch path:

- **Skip-on-empty queue**: when a non-digest event fires with provider
  `daily_digest_enabled=True` but no chat has `daily_digest=True`,
  BamDude doesn't bother queueing the event into
  `notification_digest_queue` — saves the table from accumulating
  rows nobody will ever read.
- **Dedicated digest send path**: telegram digest send goes through
  `_send_telegram_digest_to_chats(provider, title, body)`, which fans
  out only to chats with `daily_digest=True` and bypasses the
  per-event `should_notify(...)` filter. This path also fixes a
  pre-refactor silent bug where the legacy code ran the digest body
  through `should_notify("unknown")` and rejected every chat — the
  queue filled up but no one received the digest.

---

## :material-translate: Internationalization

All bot UI strings are translatable. Strings are stored in `backend/app/data/telegram_ui_{lang}.json` and accessed via `t(lang, "telegram_ui", "key")`.

Currently supported: English (en), Ukrainian (uk).

---

## :material-lightbulb: Tips

:::tip[MarkdownV2 Formatting]
All dynamic text sent by the bot uses Telegram's MarkdownV2 format. Special characters are automatically escaped via `escape_md()`.
:::

:::tip[Group Chat Support]
The bot works in both private chats and group chats. Each chat is authorized independently with its own permissions.
:::

:::tip[Notification Routing]
Different chats can receive different notification events. Configure per-chat notification events in the web UI.
:::
