---
title: "BamDude Bridge"
description: "Windows tray app that connects a workstation to BamDude — accepts sliced plates from Bambu Studio and drives USB label printers"
---

A small desktop app that connects a **Windows workstation** to your BamDude server. BamDude usually runs in a container on another machine, so two things are structurally out of its reach: a file your slicer just wrote to the local disk, and a label printer plugged into a USB port. Bridge does those things on your machine and hands the result to the server over its normal HTTP API.

It is a **bridge, not a second product**: it holds no database and has no opinion about what your library contains. It lives in the system tray — closing the window hides it, left-click brings it back, and **Quit in the tray menu is the only real exit**.

[:material-download: Download from GitHub Releases](https://github.com/kainpl/bamdude-bridge/releases){ .md-button .md-button--primary }

---

## :material-download-box: Install

Two builds, same job:

| Build | What you get |
|---|---|
| **Installer** (`…-setup.exe`) | Start Menu entry, uninstaller, fetches the WebView2 runtime if missing |
| **Portable** (`…-portable.zip`) | Unpack anywhere and run. Settings and logs still live under `%APPDATA%` / `%LOCALAPPDATA%`; registering the slicer hand-off still touches the registry |

:::caution[Unsigned binaries]
Neither build is code-signed yet, so SmartScreen warns on first run: **More info → Run anyway**.
:::

Bridge keeps itself current on both paths — the installed copy through the standard updater, the portable one through its own in-place update that never silently converts you to an installed copy.

## :material-lan-connect: Connect it to your server

In the settings window enter your **server URL** and an **API key**. The key needs two scopes:

- **Manage Library** — the slicer hand-off uploads plates into your library;
- **Print labels on a desk printer** — the label poller claims jobs and reports results.

A computer that only prints labels needs just the second one.

The connection check does more than ping: it **proves the key can actually write**, so a wrong-scope key fails at setup time rather than at the first real hand-off.

:::note[One identity per machine]
Bridge mints an installation id on first run and your server ties the adopted label device to it. Wiping `%APPDATA%\BamDude Bridge` mints a new id — the server then sees a brand-new, un-adopted device and quietly stops handing it work until you adopt it again.
:::

## :material-send: Role 1 — plates from Bambu Studio

Bambu Studio's **Send to Bambu Farm Manager Client** button hands a sliced plate to whatever app owns a specific URL scheme. Bridge registers itself as that receiver: the slicer exports a temporary 3MF, launches the URL, and Bridge uploads the file straight into your BamDude library.

- Registration is a **deliberate button in the settings window** — never something the installer does behind your back. If Bambu Lab's own farm client already owns the scheme, Bridge says so instead of silently taking over (a system has one handler per scheme — only one app can receive those files).
- Registering also adds a per-user autostart entry so a reboot doesn't break the hand-off; unregistering removes it.
- A successful hand-off pops a notification and **does not raise the window** — the slicer is in front of you. Only a failure brings the window up. The tray tooltip always carries the last outcome, and everything is logged, so a suppressed notification is never confused with a failed upload.

This integration is **Windows-only** — Bambu never implemented the hand-off for macOS.

## :material-label: Role 2 — label printers (Niimbot, USB)

The label role is **off unless you turn it on** — a Bridge installed only for the slicer hand-off never opens a serial port. Switch it on, pick the port, and Bridge reads the printer: model (and whether it is supported), firmware, serial, paper state, and what the cassette tag says — barcode, consumable type, usage.

From there it polls your server's label queue: BamDude renders the label to a 1-bit raster the moment you queue it (what you saw in the preview is what prints — even hours later), Bridge claims the job, prints, and reports back. See [Spool Labels](/features/labels/) for the server side.

- **The device is adopted by a human, not by the key.** A freshly seen printer shows up on the server disabled; you enable it in **Settings → Filament → Marking**. An API key proves the bridge is yours — it does not decide that the printer behind it may receive your labels.
- **The template is the truth, the cassette is the gate.** A design prints at exactly its own size or is refused — never scaled: fractionally scaling a 1-bit raster silently breaks barcode ratios. BamDude draws it at the printer's own resolution: 300 dpi for an M2_H, 203 dpi for the other supported models.
- **Out of paper pauses, it doesn't fail.** A job waits for you to drop a new roll in — that's a ten-second fix, not an error state.
- **Cassette sizes are asked once, server-side.** No Niimbot tag reports its size in millimetres; Bridge shows the barcode, and BamDude asks you once per cassette it hasn't seen. There is deliberately no size field in Bridge — a size that can be set in two places becomes two sizes.

:::caution[The NIIMBOT desktop app holds the port exclusively]
While it runs, nothing else can open the printer and the error is a bare "Access is denied". Close it first.
:::

## :material-package-variant: Role 3 — parcel labels on Windows printers { #windows-parcels }

Any printer installed in Windows, a label roll or an office printer with A4 or A3, can print the PrintArmy stickers and Nova Poshta labels of a [dispatch note](/features/projects/#link-waybill).

1. In Windows, set the printer's default paper and resolution. A 100 mm square has to fit the area it can print; A4 and A3 are used upright.
2. In Bridge, open **Label printer → Windows parcel printers** and press **Select** beside each printer you want. A printer that cannot be used says why. Printers that only write a file, such as PDF, are left out.
3. Press **Start parcel printers**. They then start together with Bridge; the tray menu stops and starts them too.
4. In BamDude, turn on label printers and approve each printer in **Settings → Filament → Marking**. Compare the last six characters of its id with the ones Bridge shows.
5. On the dispatch note, unfold **Print profiles**, choose the printer in **Desktop queue** and press **Print via Bridge**. BamDude names the document, the printer and the number of copies and asks before it sends anything.

- **A label is never printed twice by itself.** If Bridge does not say within five minutes how it went, BamDude tells you to check the printer. When the answer comes later, the status is put right. To print again, press the button again.
- **Submitted to driver** means that Windows took the page. Whether the label came out of the printer, only you can see.
- **Changed paper or resolution needs a new approval.** Bridge shows **Media changed**: press **Pair again**, approve the new entry in BamDude and choose it in the print profile. Forget the old entry once nothing waits in its queue.
- **The labels keep their size.** They are drawn once, for 203 or 300 dpi, and never scaled. 600 and 1200 dpi printers repeat each dot a whole number of times.
- **A label waits for a computer that is off** and comes out when Bridge is back. If the waybill has changed meanwhile, cancel the old job under **Settings → Filament → Marking**.
- The picture of a label is deleted from BamDude as soon as its job has ended. The documents saved with the dispatch note stay.

## :material-help-circle: Troubleshooting

<details>
<summary>The printer shows in Bridge but never prints anything</summary>

It is probably not **adopted** on the server yet — a new device arrives disabled by design. Enable it in **Settings → Filament → Marking** on the BamDude side.

</details>

<details>
<summary>"This API key is not valid"</summary>

The key was deleted, or it was made before BamDude 0.7.4: that upgrade [retired every older key](/features/api-keys/). Create a new one with the two scopes above and paste it into Bridge.

</details>

<details>
<summary>Jobs queue up but nothing comes out</summary>

Check the paper state in Bridge — an empty roll parks the queue rather than failing it. Also make sure the NIIMBOT desktop app is closed.

</details>

<details>
<summary>\"Access is denied\" when opening the port</summary>

The NIIMBOT desktop app (or another program) holds the serial port exclusively. Close it and reconnect.

</details>

<details>
<summary>No notification appeared after sending from the slicer</summary>

Focus Assist can suppress notifications. The tray tooltip always shows the last hand-off outcome, and the log beside the settings records everything — including whether the notification was accepted.

</details>

<details>
<summary>After reinstalling Windows / clearing AppData the printer went silent</summary>

A fresh installation id means the server sees a new, un-adopted device. Adopt it again in **Settings → Filament → Marking**.

</details>
