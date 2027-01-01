---
title: "OrcaBamDude"
description: "OrcaSlicer plugin that sends sliced plates to a BamDude farm over its HTTP API and shows the farm's printers in OrcaSlicer"
---

An OrcaSlicer plugin that sends sliced plates straight to your BamDude farm. Your farm's printers appear in OrcaSlicer's device list; **Print** and **Send** put a plate into a printer's queue or the library, exactly as if you had queued it in BamDude's web interface; and a **BamDude** tab in OrcaSlicer holds the connection settings, the farm, sending sliced files from an export folder to the AutoQueue and the history of what you sent.

[:material-puzzle: OrcaBamDude in the Plugin Hub](https://cloud.orcaslicer.com/p/3f28a583359d){ .md-button .md-button--primary }
[:material-download: GitHub Releases](https://github.com/kainpl/orca-bamdude/releases){ .md-button }

:::note[How it differs from the Virtual Printer]
The [Virtual Printer](/features/virtual-printer/) pretends to be a Bambu printer on your network, so it works with any slicer but only inside the farm's LAN. OrcaBamDude talks to BamDude's HTTP API with an API key: it works across a reverse proxy or from outside the farm, it chooses between the queue and the library for each send, and it follows what you sent. It needs OrcaSlicer 2.5 or newer.
:::

---

## :material-check-decagram: What you need

- **OrcaSlicer 2.5.0-rc or newer.** Earlier OrcaSlicer releases have no plugins at all — use the Virtual Printer there. On an older 2.5 build (alpha, beta) the plugin still shows the farm and the camera, but does not send, and its tab says why. The plugin has been tried in OrcaSlicer on Windows 11; on Linux and macOS only its tests have run.
- **A BamDude server with the slicer connector.** The connector is on by default; the plugin talks to it under `/api/v1/connector/`. Keep BamDude up to date: connecting, Print, Send, the history and the camera work with an older server too, but the [Device tab's controls](#the-device-tabs-controls) and sending from the [export folder](#export-folder-to-the-autoqueue) need one that has the commands for them; on an older one they are refused before anything is sent.
- **A BamDude API key** for the plugin — created below.
- **Your BamDude address as you open it in a browser**, port included: `http://farm.example:8000`, or the `https://` address of your reverse proxy. Plain `http://` is fine on a LAN or a VPN.

## :material-download-box: Install

1. Install the plugin one of two ways:
    - **From the Plugin Hub.** Signed in to Orca Cloud in OrcaSlicer, open [OrcaBamDude in the Plugin Hub](https://cloud.orcaslicer.com/p/3f28a583359d) and subscribe. **Plugins → Install plugin** in OrcaSlicer opens the Plugin Hub too; find OrcaBamDude there. Back in **Plugins**, click **Refresh** if it is not listed yet, and tick **Activate**.
    - **From a file.** Download `orca_bamdude_any.whl` from [Releases](https://github.com/kainpl/orca-bamdude/releases) and, if you like, check it against the release's `SHA256SUMS`. In OrcaSlicer: **Plugins → Install local plugin**, choose the file, then tick **Activate**.
2. OrcaSlicer asks once for the plugin's permissions (see [Permissions](#permissions)). Answer **Yes**.
3. Turn on **Preferences → Developer → Use printer agents instead of print hosts**. Without it OrcaSlicer offers no printer agents, and the plugin cannot appear in the printer preset.

**Updating.** From the Plugin Hub, a new version is offered under **Plugins**. From a file, it is the same file name: install the new file over the old one and activate the plugin again. Either way, agree to its permissions again — OrcaSlicer asks for every new version. The settings stay. If the tab still shows the previous version afterwards, close OrcaSlicer completely and start it again.

**Switching between the Plugin Hub and a file.** To OrcaSlicer they are two installations, each with its own settings. Remove one, then install the other: the new one says in a notification that the other's settings are there and offers them in the BamDude tab — the connection, the export and library folders. Nothing of them applies until you press **Use these settings**: the saved API key comes along with them, and OrcaSlicer asks for the address at its next start, as after any save there. **Not now** puts the offer off until OrcaSlicer starts again. The address set for a printer preset carries over as it is. The history of what you sent stays with the installation that sent it.

### Permissions

OrcaSlicer asks, when the plugin starts, for:

| Permission | Why |
|---|---|
| Its own threads | To talk to the farm without holding up OrcaSlicer's window |
| Reading OrcaSlicer's temporary model files | The sliced file that Print and Send hand over |
| A local camera relay on 127.0.0.1 | OrcaSlicer's video player cannot send an API key, so the plugin passes the farm's stream to it from your own computer |
| The farm address you configured | And nothing else |
| Reading the export folder | Only if you set one |
| Opening the BamDude dashboard in your browser | Your server's address only |

If you answer **No**, OrcaSlicer turns the plugin off; turn it on again with **Plugins → Activate**. The addresses that refusal was about are then not asked for again until you press **Ask at the next start** in the tab or change them, so one refusal does not come back at every start.

:::note[A new address is allowed at the next start]
OrcaSlicer grants network access only while it starts a plugin. After you save a new server address in the tab, **restart OrcaSlicer** and allow the address; until then the connection check stops at *OrcaSlicer's permission*.
:::

## :material-key: Create the API key

In BamDude: **Settings → API Keys → Create Key**. Name it after the computer (`OrcaSlicer — workstation`) and tick:

| Toggle | What the plugin does with it |
|---|---|
| **Read Status** | The printer list, their state, the camera, reading the library |
| **Manage Queue** | Putting plates into a printer's queue or the AutoQueue |
| **Manage Library** | Uploading the sliced file into the library |
| **Control Printer** | The Device tab's buttons: the light, pause and stop, temperatures, fans, axes, the AMS, slots, print options and K-profiles. Optional: without it the plugin sends and watches, and the buttons do nothing |

A key reaches the printers its owner may reach, and can never do more than its owner, so create it as a user who may queue and upload. A key limited to some printers (through the API) sees only those printers and cannot send to the AutoQueue, which picks the printer itself.

Copy the key when BamDude shows it — it is shown only once. More on keys: [API Keys](/features/api-keys/).

## :material-cog: Connect the plugin

Open the **BamDude** tab in OrcaSlicer.

1. **Server address** — the address you open BamDude at in a browser, with its port.
2. **API key** — paste the key into the field. When a key is already saved, the tab says so and never shows it; pasting a new key into the field replaces it on **Save**, an empty field keeps it, and **Remove the saved key** removes it on **Save**.
3. **Library folder** — where files sent from OrcaSlicer go in BamDude's library: **The library's root** or any folder the key's owner may upload into, except a read-only share. The plugin's window starts with it, and Send without the window uses it. It is saved the moment you choose it, without **Save**, and kept for each BamDude server separately, so a preset that points at another server has a folder of its own. A BamDude that cannot file the plugin's uploads into folders puts them in the root, and the tab says so.
4. **Send puts the file in the library without the window** — OrcaSlicer's **Send** and **Send all** then put the file straight into the library folder, without the plugin's window; see [Print and Send](#print-and-send). **Print** always opens the window. The switch is saved the moment you change it, without **Save**.
5. **Advanced** — leave it closed unless you need it:
    - **Certificate authority** — only for an `https://` address whose certificate your system does not trust, such as a self-signed one: paste the certificate as text, from `-----BEGIN CERTIFICATE-----` to `-----END CERTIFICATE-----`, never a file path. For an `http://` address or a certificate from a public authority leave it empty. Certificate checks can never be switched off.
    - **Proxy headers** — only for a proxy in front of BamDude that asks for headers of its own, such as a Cloudflare Access service token. Their values are never shown again.
6. **Save**, then restart OrcaSlicer if you changed the address, and allow the address when it asks.
7. **Check the connection.** The check goes step by step — OrcaSlicer's permission, server reachable, BamDude connector, API key, printers, rights — and says what is wrong at the first step that fails. The last step names the rights the key lacks for the printer list, the camera, the library and the queue, and apart from them what the [Device tab's buttons](#the-device-tabs-controls) lack: the plugin sends and watches without those.

:::caution[The settings outlive the plugin's data]
The connection settings are kept in OrcaSlicer's own plugin configuration file, `orca_plugins/config.json` in OrcaSlicer's data folder (`%APPDATA%\OrcaSlicer` on Windows) — not in the plugin's data folder. Clearing the plugin's data or reinstalling the plugin keeps the address, the key and the certificate. To start clean, use **Remove the saved key**, clear the fields and save. The key is stored there in plain text, as OrcaSlicer stores every plugin's settings, and is sent nowhere but to your server.
:::

## :material-printer-3d: Choose a farm printer

1. In your printer preset choose **Printer Agent → BamDude**, then **save the preset** (the save icon beside the preset's name; for one of OrcaSlicer's own presets it saves a copy under a name you give). The agent belongs to the saved preset: until it is saved, the farm's printers do not come into the Device list and Print and Send do not go through BamDude.
2. On the **Device** tab pick a farm printer. The list holds the printers your key may see whose model OrcaSlicer knows, under their BamDude names.
3. The first time, OrcaSlicer asks for an access code: any code will do — the API key is what counts.

The Device tab then shows the printer's state, temperatures, progress, AMS and external spool, and its live camera. A printer with two extruders (H2D, X2D, H2C) shows both: each extruder's temperature and hotend, each AMS on the side it feeds and both external spools, so OrcaSlicer's Print dialog also matches filament to the AMS on the left extruder. A printer BamDude cannot reach stays in the list and shows as unknown, never as idle.

Pick the printer whose model matches the preset you slice with: OrcaSlicer sends to the printer chosen on the Device tab.

### The Device tab's controls

The Device tab's buttons act through BamDude on the printer you connected, while BamDude reaches it: the chamber light, pause, resume and stop, the bed, nozzle and chamber temperatures, the fans and the air duct, the print speed, homing and the axes, extruding, loading and unloading the AMS, drying, RFID refresh and AMS calibration, a slot's filament and the K-profile it uses, the K-profile table, skipping objects, closing a printer error, the printer's print options and AI detectors, and its calibrations. Each goes to the farm as one of BamDude's own printer commands, so BamDude's rules decide; a command BamDude refuses shows a notification with its reason. The light, the speed level and the fans show the printer's state.

The buttons need the key's **Control Printer** toggle; reading the K-profile table needs only **Read Status**. Without it OrcaSlicer says "This printer is not configured with the hardware this control needs." and nothing is sent.

What BamDude has no command for, OrcaSlicer answers with "This control is not supported on this printer.": the flashing light, the buzzer, the air filter, camera recording, timelapse and resolution, drying by humidity, raw G-code, firmware updates, the H2C nozzle rack, the calibrations OrcaSlicer runs as a file, and the buttons of OrcaSlicer's printer-error window that resume, stop or ignore — close the window and use the Device tab's own pause, resume and stop. On a printer with two extruders the speed button shows no level, and loading or unloading the external spool from the Device tab is refused, because BamDude cannot tell which holder OrcaSlicer meant. Retrying or stopping a filament change is a BamDude command for the H3C and P3C only; for any other printer a notification says so.

## :material-send: Print and Send

OrcaSlicer's own **Print** and **Send** buttons open the plugin's window, **Send to BamDude**, over the plugin's copy of the sliced file. It shows the file's name, size and hash, the printer, and lets you choose:

| Field | Choices |
|---|---|
| **What BamDude does** | **Print when the queue allows** · **Add to the queue, start by hand** · **Only put it in the library** |
| **Library folder** | The library folder the file goes into, for a queued plate too. It starts with the tab's library folder; shown only when the server files the plugin's uploads into folders |
| **Plates** | Which plates of the file to queue. After Print, the plate you sliced is ticked; after Send none are, so a queue job is always your choice. Plates, copies and filament are dimmed while **Only put it in the library** is chosen |
| **Copies of each plate** | How many queue entries of each plate |
| **Filament** | **Chosen by BamDude** · **External spool only** · **The slots chosen in OrcaSlicer** (one plate only, and only while the printer's current state still shows those slots) |
| **Print options** | Bed levelling, flow calibration, nozzle offset calibration, timelapse and first-layer inspection, as OrcaSlicer's Print dialog set them. The window only shows them, and only after **Print**; change them in that dialog. BamDude does not support vibration calibration: when it is ticked there, the window says that it is not sent |

**Print** offers the queue first, **Send** the library first. A notification on OrcaSlicer's Prepare and Preview tabs says where the file went. After Send, OrcaSlicer's own message speaks of "the printer's storage" — that is OrcaSlicer's wording; the file is in BamDude's library.

With **Send puts the file in the library without the window** ticked on the tab, **Send** and **Send all** open no window: the file goes into the tab's library folder and nothing is queued. **Print** still opens it.

The notification names the folder the file is in. If the chosen folder cannot take the file — deleted meanwhile, no longer yours, a read-only or unreachable share — the file goes into the library's root and the notification says so. A file that was already in the library stays where it was; the notification names that folder.

What happens on the farm is BamDude's usual queue: [Print Queue](/features/print-queue/), with its routing, filament checks and start conditions.

### What you sent is followed

For a day, while OrcaSlicer is open, the plugin follows each send and says each step once: in the queue, printer chosen, printing, first layer started, finished, failed or cancelled. Nothing is repeated after a restart of OrcaSlicer.

When the server stops answering the key — the key lost a right or was revoked, the connector was switched off, the certificate is no longer accepted — following pauses: a notification says why, and the [history](#history) shows *Following what was sent is paused*. Put the cause right and press **Follow again** there. The queue on the farm goes on regardless.

### When something does not go as planned

- **Cancel in OrcaSlicer's dialog** returns at once; if the farm already had the request, the plugin asks it to stop what has not started yet.
- **Cancel in the plugin's window** sends nothing. OrcaSlicer's dialog then shows its general "Failed to send the print job"; the plugin's notification says the send was cancelled.
- **An answer the farm did not give in time** is shown as *not confirmed yet*, never as a failure, and is checked again when OrcaSlicer starts. Look it up in the tab's [history](#history) instead of sending the same plate twice.
- **A printer BamDude cannot reach** (switched off, say): OrcaSlicer's Print waits for the printer's firmware version, which the plugin passes on only when BamDude has read it from the printer, so Print's Send button stays grey after "Synchronizing device information timed out". Use **Send** instead: after about half a minute it opens the plugin's window, where the plate can still go to the queue. With **Send puts the file in the library without the window** ticked, Send puts the file in the library instead; untick it on the tab to queue the plate this way.
- **A printer that is printing or paused**: OrcaSlicer's own Print dialog keeps its Send button grey with "The printer is busy with another print job" while the printer prints, is paused, prepares a print or changes filament. OrcaSlicer checks this itself; the plugin passes on the printer's real state, which the Device tab needs. BamDude would take the plate — its queue waits for the printer. Use **Send**: its window offers **Print when the queue allows**, and the plate waits in the printer's queue. With **Send puts the file in the library without the window** ticked, untick it on the tab first. A paused queue in BamDude stops nothing here: the plate is queued and waits.
- **A refusal** names its reason in the notification — a right the key lacks, a file with no sliced plate, a file larger than the server takes (100 MB unless an administrator changed it), and so on.

## :material-tab: The BamDude tab

### Farm

The farm's printers with model, state, progress and remaining time, and **Camera picture** for a still from a printer's camera. **Live monitoring** reads the whole farm while it is on, and stays on until you switch it off — after a restart of OrcaSlicer too. While OrcaSlicer is minimised it reads nothing. **Refresh** reads once; **List the files** also reads the farm once when none has been read yet, because a send needs to know what the server allows.

### Export folder to the AutoQueue

This block is for sliced files already on disk — plates you sliced and exported earlier, or files someone gave you — not for the plate open in OrcaSlicer now: that one goes with **Print** (to the chosen printer's queue) and **Send** (to the library). Every file sent from here goes to the [AutoQueue](/features/auto-queue/): BamDude picks a free printer of the model the file was sliced for, which it reads from the file itself, just as when you add a file to the AutoQueue in BamDude.

1. **Export folder** — the full path of a folder on this computer, then **Save the folder**. OrcaSlicer asks for permission to read a new folder at its next start.
2. **List the files** shows the `.3mf` files in the folder and in two levels of its subfolders, at most 200 of them. Links are not followed, and a file leading outside the folder is not sent. A project that was never sliced is listed as well; sending it is refused with "the file holds no sliced plate".
3. **Send to the AutoQueue** beside a file opens the plugin's window with no choice of action: the plates (all ticked), the copies of each plate, the filament (**Chosen by BamDude** or **External spool only**) and the library folder. **Send** there puts the file in the library and its plates in the AutoQueue.

The list is good for ten minutes and for one send of each file. After that, or when a file changed on disk, the notification asks you to refresh it: press **List the files** again.

The AutoQueue needs a key that may queue and is not limited to some printers; with any other key the notification says so before anything is sent. A BamDude that cannot take the printer model from the file says so as well: update BamDude.

**Delete** beside a file and **Clear the folder** for every listed file delete them; the tab asks once first. Only the listed `.3mf` files are deleted — other files and folders stay — and a file changed since the list was read is left alone. OrcaSlicer itself asks before deleting each file and never remembers the answer, so clearing the folder asks once per file; a plugin with **Full access** in OrcaSlicer's plugin settings is not asked. Answering **No** stops the rest, and the tab says how many files were deleted.

### History

Every send with its last step. Depending on its state a row offers:

| Action | What it does |
|---|---|
| **Check** | Asks the farm what became of this send |
| **Go on** | Continues a send the farm never finished receiving, with the same identity, so nothing is queued twice |
| **Cancel what has not started** | Asks the farm to drop the queue entries of this send that have not started |
| **Send as new** | Sends the file again as a new operation, after you confirm — the farm may then print it twice |

A send made to another server, or before a restore of the server, is shown as *unknown* and is never sent again from there.

### Open BamDude

Opens your BamDude in the browser.

## :material-swap-horizontal: Another address for one printer preset

A printer preset can point the plugin at another address of the same farm — say, the LAN address at the farm and a public one elsewhere — with its own certificate. Edit it under **Printer settings → Printer Agent → choose BamDude again → Capabilities: Configure… → BamDudePrinter**; **Restore to global** removes it. Only the address and the certificate come from a preset: the API key and the proxy headers always come from the tab, because preset files are exported and synced. While a preset sets the address, the tab shows it read-only and names the preset.

## :material-restore: After a server restore, a new address or a new key

The plugin's printers belong to one server, its data and one key. After you restore BamDude from a backup, change its address or change the key, OrcaSlicer shows "Connect … failed" at every start until you choose the printer again on the Device tab; the old entries stay under *My Device*, which is OrcaSlicer's own list. Sends recorded under the old key are shown as *unknown* in the history.

:::note[Printers OrcaSlicer remembers]
OrcaSlicer keeps every printer it has seen in its own configuration file, `OrcaSlicer.conf` in its data folder (`%APPDATA%\OrcaSlicer` on Windows), under `local_machines`, and goes on listing it. After a new key, a new address or a restore the farm's printers come under new entries, and the old ones stay — so a printer can be listed twice, or a printer that is no longer on the farm still shows. The plugin cannot remove them. To clean the list, close OrcaSlicer, copy the file, and delete from `local_machines` the entries whose names start with `bamdude-`; the farm's current printers come back by themselves at the next start. The checksum line at the end of the file does not need changing: OrcaSlicer only notes in its log that the file was edited.
:::

## :material-help-circle: Troubleshooting

| What you see | What to do |
|---|---|
| **The plugin is not in the printer preset's Printer Agent list** | Turn on *Preferences → Developer → Use printer agents instead of print hosts*, and check that the plugin is activated |
| **Check: OrcaSlicer's permission** fails | The address was saved after OrcaSlicer started, or permission was refused. Restart OrcaSlicer and allow it; after a refusal, press **Ask at the next start** first |
| **Server reachable: the server could not be reached** | The address or port is wrong, or BamDude is not running. Open the same address in a browser on this computer |
| **Server reachable: the certificate was not accepted** | An `https://` server with a self-signed certificate: paste its certificate under **Advanced** |
| **A web page answered instead of BamDude** | Usually a proxy's sign-in page. Add the headers the proxy needs under **Advanced → Proxy headers** |
| **The server answered with a redirect** | Enter the final address — for example `https://` instead of `http://`; the plugin never follows a redirect |
| **API key: BamDude does not accept this API key** | The key was mistyped, revoked or expired. Paste a new one into the key field and save |
| **Rights: the API key lacks …** | Edit the key in BamDude and tick the toggle: **Read Status** for `printers:read`, `camera:view` and `library:read_all`, **Manage Queue** for `queue:create`, **Manage Library** for `library:upload`, **Control Printer** for what it names for the Device tab's buttons (there `kprofiles:read` belongs to **Read Status**). If the toggle is ticked already, the key's owner lacks the right |
| **Rights: This BamDude has no commands for the Device tab's buttons** | The key is fine: update BamDude. Sending, the farm's state and the camera work all the same |
| **The connector is switched off on the BamDude server** | An administrator switched the slicer connector off; it is on by default |
| **Printers: 0**, or none of a model OrcaSlicer knows | The key or its owner may reach no printer, or OrcaSlicer has no profile for their models — only printers of a model it knows are listed |
| **A send failed and the notification is gone** | Read the plugin's log, `logs/orca-bamdude.log` in the plugin's folder in OrcaSlicer's data folder (`%APPDATA%\OrcaSlicer` on Windows): `orca_plugins/plugin_data/orca_bamdude_any` when installed from a wheel file, `orca_plugins/plugin_data/_subscribed/<account>/<plugin id>` when installed from the Plugin Hub. It has every send's outcome with its reason (when the plugin could not write its history or copy the file, also the error's kind and number), every notification, OrcaSlicer's version and whether sending is on, the connection to the server lost and found again. It never holds the server's address, the key, an access code or a file path, so you can share it; the names of your files and printers are in it |
| **The file in the library is named after the objects on the plate, not after the project** | OrcaSlicer's Linux AppImage can lose a project name with Cyrillic or other non-Latin letters: its Send or Print dialog then shows an empty name, and the plugin takes the objects' names instead, with the plate's name or number when the project has several. To choose the name yourself, type it in that dialog before sending |
| **The Device list has printers that are not on your farm, or one printer several times** | OrcaSlicer's own memory of printers it has seen: see [Printers OrcaSlicer remembers](#after-a-server-restore-a-new-address-or-a-new-key) |
| **The farm's printers are not in the Device list, or Print speaks of a printer of another model** | The agent was chosen in the printer preset but the preset was not saved: [save it](#choose-a-farm-printer), then pick the farm printer on the Device tab |
| **A Device tab button answers "This printer is not configured with the hardware this control needs."** | The key lacks **Control Printer**: edit the key in BamDude and tick it. A BamDude without the printer commands for slicers answers the same; update it |
| **A Device tab button answers "This control is not supported on this printer."** | BamDude has no command for it: see [the Device tab's controls](#the-device-tabs-controls) |
| **"The file list is out of date" or "this file was already sent from the list"** | The export folder's list is good for ten minutes and one send of each file. Press **List the files** and send again |
| **The tab says "A key is saved" though you entered none** | It is a key from an earlier installation: the settings outlive the plugin's data. Paste your key to replace it, or remove it |

## :material-delete: Uninstall

Before removing the plugin, use **Remove the saved key** in its tab and save, since its settings may stay in `orca_plugins/config.json`. Then remove it under **Plugins** in OrcaSlicer, and revoke its API key in BamDude under **Settings → API Keys**.
