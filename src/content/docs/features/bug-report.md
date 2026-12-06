---
title: "In-app Bug Report"
description: "Report bugs straight from the BamDude UI — debug log capture, screenshot, sanitized support info, contacts and a support pack sent privately, GitHub issue auto-created via the BamDude Cloud relay"
---

Every page in BamDude carries a floating red **Bug** button at the bottom-right corner. Click it to file a bug report against [`kainpl/bamdude`](https://github.com/kainpl/bamdude/issues) without leaving the UI — BamDude collects sanitized debug logs + a screenshot + a structured support snapshot, posts them to the BamDude Cloud relay, and returns the freshly-created GitHub issue number on success.

Adapted from upstream [Bambuddy `058f74a7` + `dc4d77b9` + `57092822`](https://github.com/maziggy/bambuddy/commit/058f74a7).

:::note[Why a relay?]
BamDude itself never holds a GitHub PAT. The PAT is on the relay's side (BamDude Cloud), where the relay creates the issue against the upstream repo on your behalf. That asymmetry is the whole point — shipping a PAT in the BamDude image would mean every self-hoster gets one, with no way to revoke selectively.
:::

## :material-bug: The flow

The bubble is a small floating action button — `Bug` icon, red circle, `bottom-right`. It does not block any page content. Clicking opens a slide-in panel that walks through six states:

```mermaid
stateDiagram-v2
    [*] --> form
    form --> logging: Start Debug Logging
    logging --> stopping: Stop Logging (or 5-min auto-stop)
    stopping --> review
    review --> submitting: Send report
    review --> form: Discard
    submitting --> success
    submitting --> error
    error --> review: Back to the report
    success --> [*]
    form --> [*]: Cancel
```

### :material-form-textbox: Step 1 — Form

The form asks for:

- **Description** *(required)* — what went wrong. Plain text, free-form.
- **How to reach you** *(optional)* — up to three contacts: Telegram, WhatsApp, Signal, phone, e-mail or other. Only an e-mail is checked for its format. Contacts are private: see [Contacts stay private](#contacts-stay-private) below.
- **Your environment** *(optional)* — how BamDude was installed and what sits around it; see [Your environment](#your-environment) below.
- **Screenshot** *(optional)* — paste from clipboard, drag-and-drop, or click to file-pick. The image is canvas-compressed to 1920px max dimension at JPEG quality 0.7 *before* upload, so even a 4K screenshot ends up well under 1 MB.
- **Send the support pack (24 hours of log, sanitized) privately to the maintainers** — ticked by default; **What's in the pack** below it lists the contents. See [Support pack](#support-pack) below.

A `<details>` block below the inputs shows exactly what data the report includes — and what it never includes (printer names, serials, IPs, access codes, passwords, IPs, emails, API keys, tokens, webhook URLs, hostnames, usernames). Read it before submitting if privacy is a concern.

### :material-record-rec: Step 2 — Logging

Click **Start Debug Logging** and BamDude:

1. Flips the global debug-log level to DEBUG (recording the previous value as `was_debug` for restoration).
2. Sends a fresh status push to every connected printer over MQTT, so the logs catch a current snapshot of every printer's state right at the start.
3. Renders a 3-step progress indicator + a `MM:SS` mono lap timer.

Now reproduce the bug in another tab. Detailed logs are captured continuously. The session **auto-stops at 5 minutes** as a safety cap — you can also click **Stop Logging** earlier when you've reproduced what you need. Neither sends anything: both lead to the review step.

You can also **close the panel** and reproduce the bug in the same tab — recording keeps running. While it does, the bug button turns amber (in the compact layout the header button pulses, and the debug-logging banner offers **Resume report**); opening it brings you back to this step with your description intact. A page reload does not lose the run either: BamDude picks it up again while the server is still logging. If the 5-minute cap fires while the panel is closed, the recording stops and the panel opens on the review step — nothing is sent until you click **Send report**. A run left unattended past the cap (the browser was closed) is not filed on the next visit — the log level is simply put back.

### :material-stop-circle: Step 3 — Stop, review, send

Hitting **Stop Logging**:

1. Pulls the last 200 sanitized log lines (printer names / serials / IPs / access codes / cloud emails / usernames are redacted on the server before they leave your install).
2. Restores the previous log level (so DEBUG mode doesn't stick around if you didn't have it on).
3. Shows the review: your description, how many log lines were collected, and the words **Nothing has been sent yet**.

The report goes to a public issue tracker, so it leaves only on its own click. **Send report** hands the sanitized logs + form fields + screenshot off to `POST /bug-report/submit`, which calls the configured relay. **Discard** drops the recording and the form. Closing the panel keeps the review; a page reload loses it, because the collected logs are held in the page's memory only.

### :material-check-circle: Step 4 — Success

The relay creates a GitHub issue and returns the issue number + URL. The panel shows a Thank-You + a clickable `View Issue #N` link. Done — you can close the panel and keep working.

With the support pack ticked, the panel adds that the pack is being uploaded in the background; **My reports** shows when it arrives.

### :material-alert-circle: Step 5 — Error

If the relay is unreachable, returns 5xx, or rejects the payload, the panel shows the error with a **Back to the report** button: the collected logs are kept, so the same report can be sent again without recording a second time. Every failed attempt is also logged in BamDude's `bug_reports` audit table for diagnosis.

## :material-shield-lock: What's sanitized

The `support_info` payload is built server-side by `_collect_support_info()` and `_get_recent_sanitized_logs()` — both intentionally narrow:

| Included | Never included |
|----------|----------------|
| App version | Printer names |
| OS / architecture / Python version | Serial numbers |
| Database row counts (only counts, not data) | IP addresses |
| Printer models, nozzle counts, firmware versions | Access codes |
| Connectivity status booleans | Passwords |
| Integration status (Spoolman, MQTT, Home Assistant) | Email addresses |
| Non-sensitive settings (e.g. log retention, theme) | API keys / tokens |
| Network interface count (no IPs) | Webhook URLs |
| Docker details (memory limit, network mode hint) | Hostnames |
| Dependency versions | Usernames |

Sensitive strings are pulled from the live database at sanitization time and replaced with placeholders like `[PRINTER]`, `[SERIAL]`, `[IP]`, `[ACCESS_CODE]`, `[USER]`, `[EMAIL]` in the logs. The replacement happens in BamDude before the payload leaves your install — neither the relay nor GitHub ever sees the originals.

One redaction does not work that way: if you sign in through LDAP, Distinguished Names become `[DN]`. A DN is per-user and comes from your directory, so there is nothing in the database to look it up by — it is recognised by its shape instead, and removed wherever it turns up. That matters because the leading `CN=` is the user's real name. The same rule applies to the [support bundle](/features/system-info/#sanitisation).

## :material-server: Your environment

A short block asks what BamDude cannot see from inside. Every answer is optional, each list ends with **Other** and a text field of up to 200 characters:

| Question | Choices |
|---|---|
| **How BamDude was installed** | Docker Compose · `docker run` · Portainer or another panel (Synology Container Manager, Unraid, CasaOS) · Windows installer · install script · git clone by hand · other |
| **Where it runs** | Linux server or PC · NAS (Synology, QNAP, TrueNAS) · Unraid · Proxmox (VM or LXC) · Raspberry Pi or another ARM board · Windows · macOS · other |
| **In front of BamDude** | nothing, direct access in the LAN · reverse proxy (nginx, Traefik, Caddy, NPM) · tunnel (Cloudflare, Tailscale Funnel) · VPN · other |
| **Where the database runs** | asked only with an external PostgreSQL: on the same host · another server in the LAN · managed cloud database · other |
| **Anything else about your setup** | free text, up to 1000 characters |

Above the questions the block shows what BamDude detects itself: the database (SQLite, the built-in PostgreSQL as a child process or as the installer's service, or an external PostgreSQL), whether it runs in a container and which, and the OS. The answers are a description of the install, not personal data: they are kept with it (the `bug_report_environment` setting) when a report is sent and fill the block in next time; clearing every answer before sending clears what was kept. They go into the report and into `support-info.json` of the support bundle and the support pack as `environment.reported_by_operator`, apart from what BamDude measured. The public issue shows only the choices, as a small table; an «Other» answer reads «other (described privately)», and your own words and the notes stay with the maintainer, like the contacts.

## :material-account-lock: Contacts stay private

Contacts go to the relay with the report and nowhere else:

- only the BamDude maintainer sees them, in the relay's closed admin page;
- they never appear in the public GitHub issue — the issue says only whether the reporter left a contact. An e-mail address is a contact like the others and is not printed in the issue either;
- the relay erases them 30 days after the issue is closed or deleted, or 30 days after the report was sent if no issue was created;
- your server keeps none of them: the unsent draft in the browser holds them until the report goes out, nothing else.

## :material-package-variant-closed: Support pack

With **Send the support pack** ticked, BamDude builds a support pack after the report is filed and uploads it to the relay in the background. The pack is the [support bundle](/features/system-info/#support-bundle) without the raw MQTT recordings:

- `support-info.json` — the same sanitised system information, with your environment answers and the log window it covers;
- `push-status/printer-N.json` — each printer's last status report, structurally redacted;
- `bamdude.log` — every log entry of the last 24 hours, yesterday's file included, sanitised the same way as the report's logs.

Limits: up to 200 MB of raw log, the newest entries kept, and a compressed pack of at most 50 MB — a larger one is rebuilt from half the log, three times at most, and then refused as too large. `support-info.json` › `log_window` says whether the log was cut and why.

The pack goes only to the relay, with a one-time key the relay gave for this report (valid 24 hours, until the pack is received), and is stored in a closed folder there; only the maintainer downloads it from the admin page. It never goes into the public issue. The relay deletes it 30 days after the issue is closed, or 90 days after it arrived at the latest. Your server discards its copy once the upload ends, whichever way.

**My reports** shows the pack's state beside the report: queued, uploading, received (with its size), not sent (with the reason), or *the relay does not take packs* (an older relay). A pack that failed for a reason a second try can mend — the connection, the relay's storage or daily limit, BamDude restarting mid-upload — has **Send the pack again** while the relay's key is valid; the pack is built again from the log of that moment. A pack too large or refused as not a ZIP is not offered again.

## :material-counter: Rate limiting

Two layers:

- **Client-side, per BamDude install** — 5 reports per hour. The counter is in-memory and resets on backend restart.
- **Relay-side, per IP** — 10 reports per hour by default (configurable on the relay). Behind Cloudflare, the relay reads the original IP from `CF-Connecting-IP`, so it's per real client even if many BamDude installs share an outbound NAT.

If you hit the limit, the panel shows a **Rate limit exceeded** message; wait an hour and try again.

## :material-cog: Configuration

One environment variable on the BamDude side:

| Variable | Default | What it does |
|----------|---------|--------------|
| `BUG_REPORT_RELAY_URL` | `https://cloud.bamdude.top/api/bug-report` | Where the bubble POSTs submissions. Set to empty string to disable the bubble entirely. Override to point at your own relay if you self-host one. |

No other config — gating is via permissions: starting and stopping a recording and **Send the pack again** require `settings:update`; sending a report, the environment block and **My reports** require `settings:read`. Both default Operator and Admin groups have these.

## :material-book-open-variant: Self-hosting the relay

If you don't want to use the BamDude Cloud relay (offline farm, air-gapped LAN, distrust of a third party), you can point BamDude at a relay of your own: set `BUG_REPORT_RELAY_URL=https://your-relay.example.com/api/bug-report` and restart. The relay BamDude Cloud runs is not published, so a relay of your own implements what BamDude asks of it:

- `POST <url>` takes the report (description, sanitised support info and logs, screenshot, `contacts`, `environment_survey`, `pack_requested`) and answers with the issue number and URL. To take support packs it also answers `pack_upload_url` and `pack_token` (with `pack_token_expires_at`); without them BamDude marks the pack *the relay does not take packs* and uploads nothing.
- `PUT <pack_upload_url>` with `Authorization: Bearer <pack_token>`, `Content-Type: application/zip` and a `Content-Length` takes the pack and answers 200; 401, 413, 415, 429 and 507 are read as an expired key, too large, not a ZIP, the daily limit and full storage.
- `POST <url>/status` answers the GitHub status of the issues BamDude asks about (see below).

BamDude sends a pack only to an `https` address, or to the relay's own address when the relay itself is plain `http`.

## :material-history: My reports

The form view of the dialog carries a collapsible **My reports** list — every report submitted from this install, newest first (up to 50), each with its current status and a link to the GitHub issue.

Statuses refresh the moment the list is expanded, through the relay's `POST /api/bug-report/status` proxy — the relay holds the GitHub token, so your install never needs one. Closed reports show as **fixed** or **not planned** (GitHub's `state_reason`); once a report reaches either terminal state it is never asked about again.

If the relay cannot be reached, the list still renders from the local table with a "showing last known statuses" notice — only the statuses can go stale, the list itself is always local.

A report with a support pack shows the pack's state on a second line, and **Send the pack again** when a retry can help — see [Support pack](#support-pack). While a pack is on its way the list refreshes itself every few seconds.

:::note[Self-hosted relay]
A self-hosted relay needs the status endpoint too (`POST /status` beside the submit route) — without it the list works, but statuses stay at `submitted`.
:::

## :material-database-cog: Audit table

Every submission attempt — successful or failed — writes one row to the `bug_reports` table:

| Column | Notes |
|--------|-------|
| `id` | PK. |
| `description` | What the operator typed. |
| `reporter_email` | Always empty — contacts (an e-mail included) are sent with the report and not kept on the server. |
| `github_issue_number` / `github_issue_url` | Set on success. |
| `status` | `submitted` / `failed` locally; refreshed from the GitHub issue to `open`, `closed` (fixed) or `not_planned` whenever the **My reports** list is opened. |
| `error_message` | Set on `failed` — relay error code, network exception, etc. |
| `email_sent` | True when the GitHub issue was created (the `email_sent` column name is a legacy from upstream — currently always tracks issue-creation success, not literal email delivery). |
| `created_at` | UTC timestamp. |
| `pack_status` | `none` (no pack asked for) · `pending` · `uploading` · `uploaded` · `failed` · `unsupported` (the relay takes no packs). A start after a stop mid-upload turns `pending` / `uploading` into `failed`. |
| `pack_error` | Why a pack failed: `too_large`, `token_expired`, `storage_full`, `rate_limited`, `not_a_zip`, `network`, `interrupted`, `build_failed`. |
| `pack_bytes` | The uploaded pack's size. |
| `pack_upload_url` / `pack_token` / `pack_token_expires_at` | The relay's one-time upload key for this report; erased once the pack is received or the key expires. |

Useful for diagnosis when an operator says "I submitted a bug report and got an error" — query the table by `created_at` desc + `status='failed'` to see the captured error message.

## :material-help-circle: Troubleshooting

**Bubble doesn't appear**

- Check that `BUG_REPORT_RELAY_URL` is set (default fires at runtime; the bubble won't render if the env var is explicitly empty).
- The bubble lives inside `<Layout>` so it needs the user to be on a regular authenticated page. The setup-required gate (`/setup`) and login pages don't render Layout.

**Submission fails with "Bug report relay is not available"**

- Relay-side issue. Either the relay is down, your network can't reach it, or the relay is rate-limiting your IP. Check from the server that `https://cloud.bamdude.top` answers (for example `curl -sSI https://cloud.bamdude.top`).
- If you're behind a strict outbound proxy, allow `cloud.bamdude.top:443`.

**The support pack says "not sent"**

- The reason is beside it. *The connection broke*, *the relay's storage is full*, *too many packs today* and *BamDude restarted during the upload* can be retried with **Send the pack again** while the key is valid (24 hours after the report). *The upload key has expired* cannot: attach a [support bundle](/features/system-info/#support-bundle) to the issue thread yourself, or file a new report. *Too large even with a shortened log* means the log of 24 hours does not fit 50 MB compressed even at an eighth of its size.

**Submission fails with "Rate limit exceeded"**

- Hit the per-instance 5/hour limit. Wait an hour, or restart the backend (the limit is in-memory and resets on restart — useful for testing).

**Issue created but maintainer never replies**

- Leave a contact in the next report. Without one, the issue is anonymous and follow-ups can only happen on the GitHub issue itself.

---

> The relay is part of BamDude Cloud (`cloud.bamdude.top`).
