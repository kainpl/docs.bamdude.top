---
title: "BamDude Mobile"
description: "Community app for Android, iPhone and iPad: walk the ready plates, record defects, watch the printers, queues and orders of a BamDude farm"
---

A phone and tablet app for the person at the racks. It shows which printer finishes next, takes you round the plates that are ready to collect, records defects on the spot, and shows the queues, the cameras and what an order still lacks. The interface is in English and Ukrainian.

[:material-download: Android – GitHub Releases](https://github.com/UVCXanth/bamdude-mobile-app/releases/latest){ .md-button .md-button--primary }
[:material-github: Source code](https://github.com/UVCXanth/bamdude-mobile-app){ .md-button }

:::note[A community project]
[UVCXanth](https://github.com/UVCXanth), a BamDude contributor, writes and publishes the app. It is not part of BamDude and has releases of its own; report a problem with the app in [its repository](https://github.com/UVCXanth/bamdude-mobile-app/issues). Screenshots are in its README.
:::

---

## :material-check-decagram: What you need

- **Android 7.0 or newer**, or an **iPhone or iPad with iOS 15 or newer**. The Android app is a file to download; for Apple devices you build it yourself on a Mac.
- **The address of your BamDude**, port included and nothing after it: `https://farm.example` or `http://192.168.1.20:8000`. An address with a path is refused, and so is a server that redirects: enter the final address.
- **A BamDude account or an [API key](/features/api-keys/).** An account signs in with its user name and password, and with its [two-factor code](/features/authentication/#login-flow-with-2fa) when it has one. The app has no single sign-on: for an account that signs in only through SSO, ask an administrator for an API key.

**HTTPS or HTTP.** Over `https://` the server's certificate must be one the phone trusts; the check cannot be switched off. Over `http://` the app connects only to a private address – `10.x`, `172.16.x`–`172.31.x`, `192.168.x`, or a private IPv6 one – and only after you tick **I trust this network**, because the sign-in then travels unencrypted. A Tailscale `100.x` address is not one of these. For HTTPS, see [Reverse proxy](/getting-started/reverse-proxy/).

## :material-download-box: Install

**Android.** Download the `.apk` from [Releases](https://github.com/UVCXanth/bamdude-mobile-app/releases/latest) and open it on the phone; Android asks you to allow installing apps from that source. The release carries a `.sha256` file to check the download against. To update, install the newer file over the old one.

**iPhone and iPad.** There is no App Store or TestFlight version. Build the app in Xcode on a Mac and install it with your own Apple signing: [the author's guide](https://github.com/UVCXanth/bamdude-mobile-app/blob/main/docs/ios.md).

**Explore demo** on the sign-in screen opens a sample farm. It needs no server and sends nothing to a printer.

## :material-key: Sign in

Enter the server address, choose **Account** or **API key** and press **Sign in**. **Remember me** keeps the session in the phone's protected storage. **Sign out or switch server**, in the app's settings, removes it.

What you can do in the app is what your group, or the key, may do in BamDude, on the printers it reaches. For a key, tick in **Settings → API Keys → Create Key**:

| Toggle | What the app does with it |
|---|---|
| **Read Status** | Everything the app shows: printers, queues, cameras, files, spools and orders |
| **Control Printer** | Clearing plates and recording defects with them, pause, resume and stop, the light, temperatures, skipping an object |
| **Manage Queue** | Adding files to a queue, moving, starting and removing jobs, pausing a queue |
| **Manage Inventory** | Assigning a spool to a slot, confirming a new full one |
| **Manage Workshop** | Corrections and dispatch in orders, and customers' names |

A lost phone is a lost key: give the phone a key of its own, so you can [revoke](/features/api-keys/#revoking) that one alone.

## :material-routes: What it does

### Rounds

**Overview** puts the plates that wait to be collected first. Set **Round order** once, by dragging the printers into the order they stand in; it is kept on this device. **Start round** then takes you from plate to plate. On each one, remove the parts, press **All good** or count the defects of each part, and confirm that the plate is clear. A plate you leave ungraded is cleared without a verdict. You can skip a plate and come back to it at the end.

:::caution[Clearing a plate can start the next print]
The confirmation is BamDude's own [plate confirmation](/features/print-queue/#clear-plate-confirmation). Confirm only when the plate is really empty, or press **Pause queue** first.
:::

### Tasks, plan and filament

- **Tasks** – what waits for a person: BamDude's [To do](/features/print-queue/#to-do) list together with the printers that are paused, failed or offline and the paused queues.
- **Plan** – what finishes within 30 minutes and an hour, and the forecast for the next 12 hours. It assumes that each plate is collected at once.
- **Filament** – the weight of the jobs in a printer's queue against what is left on its spool. It judges only a printer that feeds from one external spool, and leaves out the AutoQueue and the current print.

### Printers and cameras

A printer's page shows the job, temperatures, slots, queue and a camera snapshot. From it you pause, resume or stop the print, switch the light, set a temperature while the printer is idle, and skip one failed object when the file allows it. **Cameras** shows snapshots of several printers at once, not live video.

### Queues and files

**Queues** pauses and resumes a printer's queue and moves, starts, skips, copies or removes jobs, those of the AutoQueue too. **Files**, under **More**, adds a sliced plate from the library or the archive to one or several queues or to the AutoQueue. Jobs wait for a manual start unless you switch that off.

:::note[Swap Mode]
A job added from the app to a printer's own queue carries no swap macros, so on a printer in [Swap Mode](/features/swap-mode/) the plate is not changed after it unless the file holds its own change. Add those jobs to the AutoQueue, which takes the macros from your saved print options, or queue them in BamDude's web interface.
:::

### Spools

Under a printer's slot, assign a spool from the list or scan the QR code of its [BamDude label](/features/labels/). It works with the built-in inventory and with Spoolman; the QR code only with the built-in one. **Fitted a new spool** confirms the next full spool of a stock group, where [automatic assignment](/features/inventory/#automatic-stock-assignment) is set up. Resume the print separately.

### Orders

An [order](/features/projects/#orders) shows production and dispatch apart: what is issued, what can be issued now and what is missing. In an active order you correct the defects of a print, assemble, receive and issue goods with a waybill number, and [recount the parts](/features/projects/#recounting-actual-loose-parts) in the box.

### Labels on the racks

**Printer QR codes**, under **More**, shows a code for each printer, and an order has one of its own. **Scan tag** opens that printer or order. On Android the same address can be written to an NFC tag. The codes work only with the server address they were made for.

## :material-bell: Notifications and widget

On **Android** the app notifies you when a print finishes, pauses or fails, and, if you ask for it, when a printer goes offline, when a print is about to finish and when enough plates wait for a round. A home-screen widget shows how many printers print, wait and need attention. While the app is closed, both work only with **Background refresh** on, which needs HTTPS and a remembered sign-in and checks every 15 minutes or less often – Android decides. For an alert the moment it happens, use BamDude's own [notifications](/features/notifications/).

On **iPhone and iPad** there are no notifications. An optional [Live Activity](https://github.com/UVCXanth/bamdude-mobile-app/blob/main/docs/apple-activity.md) shows the farm's counts on the lock screen, from the last time the app was open.

## :material-help-circle: Troubleshooting

| What you see | What to do |
|---|---|
| *HTTP requires a private address* | The address is public or a Tailscale `100.x` one. Use HTTPS |
| *TLS verification failed* | The phone does not trust the certificate, or it is for another name. Use one from a public authority |
| *Server redirected the request* | Enter the address the browser ends up at, usually the `https://` one |
| *No printers available* | The account or the key reaches no printer: check its group's [printer access](/features/authentication/#printer-access) |
| *You don’t have permission for this action* | The group or the key lacks the right; see [Sign in](#sign-in) |
| *Outcome unknown* | The connection broke while a command was on its way. Look at the printer, the queue or the order's history before you repeat it |
| A button or a list is missing | The server may be older than the app: update BamDude |
