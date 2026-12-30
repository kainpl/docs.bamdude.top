---
title: "Home"
heading: "Your Farm.<br>Your Data.<br>Your Control."
description: "BamDude - Self-hosted 3D print farm management for Bambu Lab printers"
template: splash
tableOfContents: false
---

<style>
.content-panel:has(> .sl-container > h1#_top) { display: none; }
</style>

<div class="hero">

<div>

**BamDude** is a self-hosted 3D print farm management system for Bambu Lab printers. Monitor your fleet in real-time, queue and schedule prints, automate workflows with macros, and control everything from a Telegram bot.

Hard fork of [Bambuddy](https://github.com/maziggy/bambuddy) with per-printer queues, swap mode, staggered start, Telegram bot, macros, maintenance history, and more.

<div class="stats-row">

  <span class="stat-badge">:material-printer-3d: Multi-Printer</span>
  <span class="stat-badge">:material-cloud-off-outline: Works Offline</span>
  <span class="stat-badge">:material-open-source-initiative: Open Source</span>

</div>

[Get Started :material-arrow-right:](/getting-started/){ .btn .btn-primary }
[View on GitHub :material-github:](https://github.com/kainpl/bamdude){ .btn .btn-secondary }

</div>

</div>

---

## :material-help-circle-outline: Why BamDude

BamDude is a **fleet manager**, not a passive backend that just listens to your slicer. The classic "slice → print → BamDude logs whatever it can" flow is fine for one or two printers, but it falls apart the moment accurate history and real spool control start mattering.

The fleet-first flow flips it: **slicer → BamDude → printers.** Hit Print in your slicer, route it to a BamDude virtual printer in File Manager mode, then in BamDude pick how many printers and how many copies. BamDude dispatches the file, runs swap macros, watches progress, writes history, and tracks every gram of filament — across the whole fleet, from one place.

[Read the full pitch :material-arrow-right:](/why/){ .md-button }

---

## 🚀 Quick Start

<div class="quick-start">

[:material-download: **Installation**<br><small>Get up and running in minutes</small>](/getting-started/installation/)

[:material-docker: **Docker**<br><small>One-command deployment</small>](/getting-started/docker/)

[:material-printer-3d: **Add Printer**<br><small>Connect your first printer</small>](/getting-started/first-printer/)

[:material-arrow-up-circle: **Upgrading**<br><small>Upgrade and roll back safely</small>](/getting-started/upgrading/)

</div>

---

## ✨ Features

<div class="feature-grid">

<div class="feature-card">

### :material-monitor-dashboard: [Real-time Monitoring](/features/monitoring/)
Live printer status via WebSocket, shared MJPEG camera streaming with built-in diagnostics, HMS error tracking, and AMS humidity/temperature monitoring.

</div>

<div class="feature-card">

### :material-clock-outline: [Per-Printer Queues](/features/print-queue/)
Independent print queues per printer with drag-and-drop ordering, scheduled prints, staggered start, and swap mode for A1 Mini plate swappers.

</div>

<div class="feature-card">

### :material-archive: [Print Archive](/features/archiving/)
Automatic 3MF archiving with metadata extraction, 3D model preview, duplicate detection, and full-text search.

</div>

<div class="feature-card">

### :material-robot: [Telegram Bot](/features/telegram-bot/)
Full printer control from Telegram with inline menus, multi-chat authorization, role-based permissions, and actionable notifications.

</div>

<div class="feature-card">

### :material-code-braces: [Macros](/features/macros/)
G-code macros triggered by print events (start, end, pause). Built-in editor with per-printer and per-model configuration.

</div>

<div class="feature-card">

### :material-bell-ring: [Notifications](/features/notifications/)
Multi-provider alerts via Telegram, Discord, Email, Pushover, ntfy, Bark, Gotify, Notify!, CallMeBot (WhatsApp), Signal CLI API, Home Assistant, and custom webhooks. Per-provider quiet hours and daily digest.

</div>

<div class="feature-card">

### :material-cog-transfer: [Server-Side Slicing](/features/slicer-api/)
OrcaSlicer and Bambu Studio, installed on the computer or in containers, per-job slicer picker with reachability badges, bed-type override, inline multi-plate selection, owner-filter on preset dropdowns.

</div>

<div class="feature-card">

### :material-folder-multiple: [File Manager + Library](/features/file-manager/)
3MF / G-code / STL / STEP library with composite tag chips (format / readiness / modifiers / provenance), chip-row filter, per-plate gallery, 3D + G-code viewer with build-volume wireframe. Page-level drag-and-drop on File Manager + per-printer queue cards + the Auto-Queue panel.

</div>

<div class="feature-card">

### :material-source-branch: [Farm Auto-Queue](/features/auto-queue/)
One pool of work spread across the whole farm: jobs route to any printer whose loaded filament matches, with staggered starts, plate-clear gates and per-printer fallbacks.

</div>

<div class="feature-card">

### :material-power-plug: [Zigbee, With No Hub](/features/smart-plugs/)
BamDude drives the radio itself over USB or Ethernet — smart plugs and temperature / humidity sensors pair into a network it owns. No Home Assistant, no Zigbee2MQTT, no broker to keep alive.

</div>

<div class="feature-card">

### :material-lightning-bolt: [Energy and Cost per Print](/features/energy/)
Watt-hours captured against the archive of each print, with hourly snapshots behind the range figures and a dynamic tariff if your supplier publishes one.

</div>

<div class="feature-card">

### :material-palette-swatch: [Filament and Spools](/features/inventory/)
Spool inventory with usage tracking, colour resolution against a shared catalogue, printable labels, and two-way [Spoolman](/features/spoolman/) sync.

</div>

<div class="feature-card">

### :material-tune: [Calibration](/features/filament-calibration/)
Flow-rate and pressure-advance runs with the K-profiles they produce, plus device calibration — bed levelling, vibration, motor noise, nozzle offset — gated to what each model actually supports.

</div>

<div class="feature-card">

### :material-wrench-clock: [Maintenance](/features/maintenance/)
Per-printer service intervals counted in print hours, days, prints or grams of filament, with what is due surfaced on the printer card and markable from the web or the bot.

</div>

<div class="feature-card">

### :material-printer-eye: [Virtual Printer](/features/virtual-printer/)
Send from the slicer to a printer that is not there: the file lands in the library as something you can browse, tag and print later, rather than in the archive.

</div>

<div class="feature-card">

### :material-shield-account: [Authentication](/features/authentication/)
Always on. Permission groups per user, TOTP and email 2FA, OIDC single sign-on, and scoped API keys for everything that is not a browser.

</div>

</div>

[Explore All Features :material-arrow-right:](/features/){ .md-button }

---

## 🖨️ Supported Printers

| Series | Models |
|--------|--------|
| **X1 Series** | X1, X1 Carbon, X1E |
| **H2 Series** | H2D, H2D Pro, H2C, H2S |
| **P1 Series** | P1P, P1S |
| **P2 Series** | P2S |
| **X2 Series** | X2D |
| **A2 Series** | A2L |
| **A1 Series** | A1, A1 Mini |

**AMS Lite is supported on both A1 and A1 mini**, alongside external-spool printing. Available functions depend on the connected hardware and firmware; see the [printer capability matrix](/reference/printers/) and [AMS guide](/features/ams/).

---

## 🔧 Tech Stack

<div class="feature-grid">

<div class="feature-card">

### Backend
:material-language-python: Python
:material-api: FastAPI
:material-database: SQLAlchemy + SQLite / PostgreSQL

</div>

<div class="feature-card">

### Frontend
:material-react: React
:material-language-typescript: TypeScript
:material-tailwind: Tailwind CSS

</div>

<div class="feature-card">

### Communication
:material-transit-connection-variant: MQTT over TLS
:material-folder-network: FTPS
:material-web: WebSocket

</div>

</div>

---

## :material-heart: Where this came from

BamDude grew out of a volunteer workshop. Its author volunteers with
[**PrintArmy**](https://drukarmy.org.ua/ua/about-us) — Ukraine's largest volunteer 3D-printing effort
for the front line — printing, and running the FPV direction as senior curator.

Batches, deadlines and a farm that has to keep moving around the clock do not fit any off-the-shelf
tool, so every feature here earned its place on a real order first. That is also why Ukrainian is a
first-class locale rather than an afterthought.

[:material-account-plus: Join PrintArmy](https://app.drukarmy.org.ua/inv/ujnv7w8i){ .md-button }

## :material-handshake: Partners

<div class="grid cards">

-   ![PrintArmy](/assets/partners/drukarmy.png){ width="64" style="background:#fff;border-radius:12px;padding:6px;float:right;margin-left:12px" }

    **[PrintArmy](https://drukarmy.org.ua/ua)**

    ---

    Ukraine's largest volunteer 3D-printing community, printing for the front line. BamDude was born in this workshop — and if you have a printer, there is useful work waiting for it.

    [:material-account-plus: Join PrintArmy](https://app.drukarmy.org.ua/inv/ujnv7w8i)

-   ![Dragons of Defense](/assets/partners/dragons.png){ width="64" style="border-radius:12px;float:right;margin-left:12px" }

    **[Dragons of Defense](https://dragons.in.ua/)**

    ---

    A volunteer 3D-printing initiative: a 24/7 print farm making plastic gear for Ukraine's defense forces, with fully transparent finances — everything public, counted automatically.

    [:material-open-in-new: dragons.in.ua](https://dragons.in.ua/)

-   ![AdditHub](/assets/partners/addithub.png){ width="64" style="background:#fff;border-radius:12px;padding:6px;float:right;margin-left:12px" }

    **[AdditHub](https://addithub.com/)**

    ---

    Ukraine's #1 3D-printing marketplace: post a job and verified makers place blind bids — FDM, SLA and SLS printing, 3D modelling and post-processing.

    [:material-open-in-new: addithub.com](https://addithub.com/)

-   ![Kotushkin](/assets/partners/kotushkin.png){ width="64" style="background:#fff;border-radius:12px;padding:6px;float:right;margin-left:12px" }

    **[Kotushkin](https://kotushkin.com/)**

    ---

    Filament prices across Ukraine's 3D-printing shops: per kilogram, with stock and discounts. It sells nothing itself and takes no commission. The project made its own BamDude integration, so the prices are right on the [Inventory page](/features/inventory/#kotushkin).

    [:material-open-in-new: kotushkin.com](https://kotushkin.com/)

</div>

## :material-hand-heart: Support the project

BamDude is free and stays free — AGPL-3.0, no paid tiers, no pro edition. The most valuable support
is a bug report, a translation PR or a star on GitHub. If you would rather chip in:

| | |
|---|---|
| **Monobank jar** | [send.monobank.ua/jar/2vREyf3SrF](https://send.monobank.ua/jar/2vREyf3SrF) |
| **PayPal** | `pushkar.valeriy@gmail.com` |
| **USDT (TRC20)** | `TWe1MaXz7mpDZZqDkY7Az7NdZ6s9H5fvMF` |

---

<div style="text-align: center; margin-top: 3rem;">

<span style="opacity: 0.6;">Made with ❤️ for the 3D printing community</span>

</div>
