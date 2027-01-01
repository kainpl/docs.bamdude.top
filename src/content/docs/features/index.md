---
title: "Features"
description: "Explore all BamDude features"
---

BamDude is packed with features to manage your 3D print farm. Explore them all below.

---

## :material-printer-3d: Printers & Monitoring

<div class="feature-grid">

<div class="feature-card">

### [:material-monitor: Status Monitor](/features/status-monitor/)
50 uniform tiles on Full HD, attention and ETA sorting, printer/queue views and scoped TV access.

</div>

<div class="feature-card">

### [:material-monitor-dashboard: Real-time Monitoring](/features/monitoring/)
Live printer status, temperatures, print progress, and HMS error tracking via WebSocket.

</div>

<div class="feature-card">

### [:material-camera: Camera Streaming](/features/camera/)
MJPEG live video streaming and snapshots from your printer's built-in camera.

</div>

<div class="feature-card">

### [:material-water-percent: AMS & Humidity](/features/ams/)
Monitor AMS slot status, humidity levels, and temperature. Remote drying and configurable presets.

</div>

</div>

---

## :material-clock-outline: Print Queue

<div class="feature-grid">

<div class="feature-card">

### [:material-printer-3d-nozzle: Per-Printer Queues](/features/print-queue/)
Independent queue per printer with drag-and-drop ordering, batch quantity, scheduled starts, and model-based assignment.

</div>

<div class="feature-card">

### [:material-timer-sand: Staggered Start](/features/staggered-start/)
Roll out batch prints in groups to avoid power spikes from simultaneous bed heating.

</div>

<div class="feature-card">

### [:material-swap-horizontal: Swap Mode](/features/swap-mode/)
A1 Mini plate swapper support with swap files, macros, and automatic plate clearing.

</div>

</div>

---

## :material-archive: Print Archive

<div class="feature-grid">

<div class="feature-card">

### [:material-archive-outline: Print Archiving](/features/archiving/)
Automatic 3MF archiving with metadata extraction, 3D preview, and duplicate detection.

</div>

<div class="feature-card">

### [:material-folder: File Manager](/features/file-manager/)
Browse, upload, and manage your local library of print files. Print directly or add to queue.

</div>

<div class="feature-card">

### [:material-view-grid-plus: Assemble Project](/features/assemble-project/)
Lay STL, OBJ and STEP models out densely — small parts inside larger ones — and save ready project 3MF files for several printers at once.

</div>

<div class="feature-card">

### [:material-cube-send: MakerWorld import](/features/makerworld/)
Paste a MakerWorld model link, pick a plate, and the 3MF lands in the File Manager with a link back to its page.

</div>

<div class="feature-card">

### [:material-bookshelf: Manyfold library](/features/manyfold/)
Browse and search a self-hosted Manyfold model library and import its files into the File Manager.

</div>

<div class="feature-card">

### [:material-hand-heart: PrintArmy](/features/drukarmy/)
Connect your own account of the Ukrainian volunteer 3D-printing community, search its print requests and take one: it becomes an order with its product and files, its quantity and progress stay the same on both sides, a test print goes to the curator with photos and a video, and the finished batch goes out with a report, photos and a waybill.

</div>

</div>

---

## :material-robot: Automation

<div class="feature-grid">

<div class="feature-card">

### [:material-power-plug: Smart Plugs](/features/smart-plugs/)
Zigbee, Tasmota, Home Assistant, REST/Webhook, and MQTT integration for auto power-on/off and energy monitoring.

</div>

<div class="feature-card">

### [:material-thermometer: Environment Sensors](/features/sensors/)
Zigbee temperature and humidity sensors on the same radio as the plugs — live readings beside your printers, history charts, and alerts when a room leaves its limits.

</div>

<div class="feature-card">

### [:material-printer-3d: Virtual Printer](/features/virtual-printer/)
Emulate a Bambu printer on your network to send prints directly from your slicer.

</div>

<div class="feature-card">

### [:material-code-braces: Macros](/features/macros/)
G-code macros triggered by print events with a built-in editor.

</div>

<div class="feature-card">

### [:material-bell-ring: Notifications](/features/notifications/)
Twelve delivery channels — Telegram, Discord, Email, Pushover, ntfy, Bark, Gotify, Notify!, CallMeBot (WhatsApp), Signal CLI API, Home Assistant, custom webhooks. Per-provider quiet hours, daily digest, customisable templates.

</div>

<div class="feature-card">

### [:material-robot-confused: Obico AI Failure Detection](/features/obico/)
Optional ML-driven print-failure detection. Configurable sensitivity and per-printer enablement; on sustained failure, can notify, pause, or pause-and-power-off via your smart plug.

</div>

</div>

---

## :material-send: Telegram Bot

<div class="feature-grid">

<div class="feature-card">

### [:material-robot: Bot Setup](/features/telegram-bot/)
Full printer control from Telegram with inline menus, print from library, and actionable notifications.

</div>

<div class="feature-card">

### [:material-shield-lock: Multi-Chat Auth](/features/telegram-auth/)
Per-chat authorization with roles, permissions, registration modes, and notification routing.

</div>

</div>

---

## :material-wrench: Maintenance & Settings

<div class="feature-grid">

<div class="feature-card">

### [:material-tools: Maintenance Tracker](/features/maintenance/)
Schedule and track maintenance tasks with interval reminders and detailed history.

</div>

<div class="feature-card">

### [:material-wrench-clock: Downtime and Repairs](/features/downtime/)
A journal of every stretch a printer could not print: the cause, the events, the work done and the parts used.

</div>

<div class="feature-card">

### [:material-package-variant: Spare Parts](/features/spare-parts/)
The farm's spare-parts stock: receipts at their prices, write-offs and inventory as acts, the parts on each printer with their hours, and the catalog of what fits which model.

</div>

<div class="feature-card">

### [:material-lock: Authentication](/features/authentication/)
Always-on authentication with role-based access control, 130+ granular permissions, MFA (TOTP / email OTP / backup codes), OIDC SSO, and LDAP.

</div>

<div class="feature-card">

### [:material-backup-restore: Backup & Restore](/features/backup/)
Full database backup and restore for data protection.

</div>

</div>

---

## :material-folder-multiple: Library, Inventory & Orders

<div class="feature-grid">

<div class="feature-card">

### [:material-package-variant: Spool Inventory](/features/inventory/)
Built-in filament inventory with cost / lot / purchase-date tracking, AMS slot assignment per printer, automatic per-print consumption, and a manufacturer-aware colour catalog.

</div>

<div class="feature-card">

### [:material-label-outline: Spool Labels](/features/labels/)
Draw label designs with the mouse — text, QR, barcode and a colour swatch — then print them on paper, on a sheet of stock, or straight to a label printer on your desk.

</div>

<div class="feature-card">

### [:material-clipboard-list: Orders, Products & Stock](/features/projects/)
Customers, orders of product × quantity, configurable products made of printed and purchased parts, and stock. A plan says what to print next; free parts and finished goods are tracked separately, and issuing goods creates a dispatch note.

</div>

<div class="feature-card">

### [:material-tune-vertical: Filament Calibration](/features/filament-calibration/)
In-app calibration wizard — pressure-advance and speed/quality towers sliced against your own presets, with Bambu Studio parity.

</div>

<div class="feature-card">

### [:material-tune-variant: K-Profiles](/features/kprofiles/)
Per-printer print profiles with dual-nozzle gating, import/export, and Git-backup integration.

</div>

<div class="feature-card">

### [:material-chart-bar: Stats & Energy](/features/stats/)
Cumulative print stats, per-print energy capture from your smart plug, date-range farm-wide totals, per-printer breakdowns.

</div>

</div>

---

## :material-puzzle: Integrations

<div class="feature-grid">

<div class="feature-card">

### [:lucide-spool: Spoolman](/features/spoolman/)
Two-way filament inventory sync with Spoolman.

</div>

<div class="feature-card">

### [:material-wifi: MQTT Publishing](/features/mqtt/)
Publish printer state to external MQTT brokers for Home Assistant and Node-RED.

</div>

<div class="feature-card">

### [:material-chart-line: Prometheus Metrics](/features/prometheus/)
Export printer telemetry for Grafana dashboards and monitoring systems.

</div>

</div>
