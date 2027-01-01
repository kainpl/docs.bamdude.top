---
title: "Privacy & Telemetry"
description: "What anonymized data BamDude sends, what it never sends, and how to opt out"
---

BamDude is self-hosted: your prints, files, printer credentials and inventory never leave your server. The only data BamDude ever sends out is (1) **anonymized usage telemetry** to guide development, and (2) the contents of an **in-app bug report** when you explicitly file one. Both are described in full below. A service you connect yourself – BamDude Cloud, a cloud account, [PrintArmy](/features/drukarmy/), a notification channel – is contacted only for what that connection is for. Of a PrintArmy request you take, your server keeps its number, the product with its files and print parameters, how many you took, your parcels, the photos of the batch and the photos and videos of test prints. The recipient's address is kept only in the dispatch note you make for the parcel. A report of a parcel sends PrintArmy the quantity, the waybill, your comment and the photos, without the data of the camera; a test print sends the print time of one kit, your comment, the photos and the video, without the data of the camera either.

## :material-chart-box: Anonymized usage telemetry

On by default (opt-out), with a notice on the first-run setup screen and a toggle in **Settings → General**.

Once a day BamDude sends a small anonymized snapshot to `https://cloud.bamdude.top/api/telemetry`, keyed by a random `install_id` generated once at first boot and stored in `DATA_DIR/.install_id` (mode `0600`). The id is **not** linked to any account, email, IP or hardware identifier — it only lets the collector fold a given install's daily snapshots into one row.

### What is sent

- App version + release channel
- OS platform / release / architecture, Python version, whether running in Docker
- Aggregate counts: archives, printers, spools, projects, smart plugs, users, AMS units
- Printer **models** (e.g. `P1S`, `A1`)
- Enabled integrations (Spoolman, Obico, OctoEverywhere, Telegram, OIDC, Git backup, slicer API, a slicer installed on the computer) as on/off flags
- Daily print counts (completed / failed / dispatch errors — attempts that never started printing) for the prints created on the current day of the server's time zone (`TZ`; UTC when it is not set), and that day's date

### What is never sent or stored

- No IP address — a coarse country is derived from the proxy header, then discarded
- No printer names, serial numbers or IP addresses
- No file names, file paths, project names, model files or thumbnails
- No user names, emails, passwords, tokens or any settings values

### How to opt out

- **Settings → General → Anonymous usage statistics** — toggle it off at any time. It takes effect immediately and also asks the collector to erase this install's data.
- Set `TELEMETRY_DISABLED=true` in the environment to disable it entirely.
- Point `TELEMETRY_RELAY_URL` at your own collector to keep the data in-house.

The daily send is fail-silent — it never blocks or disrupts the app.

## :material-cloud-outline: BamDude Cloud

Off until you pair the farm in **Settings → Network → Cloud Link**. From a paired farm the portal gets only the printers you ticked there:

- the printer's name and model, whether it is connected, what it prints and how far it is, its temperatures and errors, and events such as a finished print, which the portal keeps for 30 days; a camera frame and the spool list are sent when they are opened in the portal;
- its **serial number**, once you have agreed to that on the same page. By it the portal counts the places in your package and sees to it that one printer is not in two accounts. The portal does not keep the number itself: it keeps a fingerprint of it, made with a secret key, its last 4 characters, the printer's name on your farm, and when you ticked and unticked it. They stay after the farm is unpaired: that is how the portal knows a printer it has seen before.

Access codes, IP addresses and your files are never sent. None of this is combined with the anonymous telemetry above, which has no serial numbers.

## :material-bug: Bug reports

A bug report is sent **only** when you explicitly click **Report a Bug** and submit it. See [In-app Bug Report](/features/bug-report/) for exactly what's included — sanitized logs, an optional screenshot, and a support snapshot that never contains printer names, serials, IPs, access codes, passwords, emails, API keys, hostnames or user names. Submitted reports become GitHub issues on [`kainpl/bamdude`](https://github.com/kainpl/bamdude/issues).

Two parts of a report never reach the public issue: the **contacts** you leave (Telegram, phone, e-mail …) and the **support pack** (the last 24 hours of sanitised log with the system information). Of the environment answers the issue shows only the choices; your own words stay with the maintainer. Both go only to the relay, where only the BamDude maintainer sees them; contacts are erased 30 days after the issue is closed (or after the report was sent, if no issue was created), a pack 30 days after it is closed or 90 days after it arrived. Your server keeps neither.

## :material-server: Self-hosting the collector

Both endpoints default to the BamDude Cloud collector (`cloud.bamdude.top`), which holds the GitHub PAT and the telemetry database. If you'd rather not use it, run your own collector and point `TELEMETRY_RELAY_URL` and `BUG_REPORT_RELAY_URL` at it — BamDude never holds a PAT itself.
