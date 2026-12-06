---
title: "Camera Streaming"
description: "Watch your prints in real-time with MJPEG streaming"
---

Monitor your prints visually with live camera streaming directly from your Bambu Lab printer.

:::note[API-key cameras]
Printer snapshots and streams accept `X-API-Key` or an API key as `Authorization: Bearer`, with the key's owner, camera permission and printer scope checked. A running key stream stops issuing private data within five seconds of revocation or loss of access, including when the camera is stalled; an uncertain access check closes that viewer. Already-issued HTTP, middleware or network buffers cannot be retracted. Key streams also have a five-minute lease. Disabling the slicer connector blocks new key streams; existing streams continue until access changes, restore closes them or the lease ends. Query-token links retain their existing policy.
:::

:::note[External camera compatibility]
HTTP camera redirects are checked before connecting; credentials stay on the original origin and HTTPS cannot downgrade to HTTP. LAN cameras and local restreams remain supported. Snapshot sources must return JPEG, PNG, WebP or BMP; GIF, error pages and JPEG with trailing padding yield no frame. If a camera stops returning snapshots after upgrading, check its output format and configure the final endpoint directly when redirects cross origins. Slow transfers share a budget of received image bytes; many large images can exhaust it and temporarily reject other captures. See the [transport policy](https://github.com/kainpl/bamdude/blob/main/docs/development/camera-transport-policy.md) for limits and validation boundaries.
:::

:::note[Source privacy]
Complete stream and snapshot URLs stay private, including for administrators. Editors show whether sources are configured, along with a safe host. Keep, replace or clear the two sources independently; clearing the primary source requires disabling it. Changes are saved explicitly, and a connection test does not save the draft. Testing a stored source requires permission to edit that printer or standalone camera as well as camera-view permission.
:::

---

## :material-video: Live Streaming

BamDude provides MJPEG video streaming from your printer's built-in camera, or from an external network camera.

### Opening the Camera

1. Click the :material-camera: camera icon on any printer card
2. The icon opens the camera the way this browser last chose. The arrow beside it offers both — an **embedded overlay** on the page or a **separate window** — opens it that way and remembers the pick for this browser, so two people watching one farm can each keep their own. **Settings → Camera → Camera View Mode** is only the default for a browser that has not chosen yet
3. Stream starts automatically

:::note[iPhone / iPad home-screen app]
When BamDude runs as a web app added to the iOS home screen, a camera always opens over the page, as the embedded overlay — such an app has no second window to open. A camera page opened directly there has a **Back** button, or a link to **Printers** when there is nothing to go back to.
:::

### Stream Controls

| Button | Action |
|:------:|--------|
| **Live** | Real-time MJPEG video stream |
| **Snapshot** | Single still image (lower bandwidth) |
| :material-refresh: | Restart the stream |
| :material-fullscreen: | Enter fullscreen mode |

---

## :material-view-grid: Camera Wall

The Printers page has two layouts, switched with the **Cards / Cam wall** toggle in the page header. **Cam wall** replaces the printer cards with a responsive grid of camera tiles — one glance at every camera in the farm.

The wall is an overview first: it shows snapshots, and one camera at a time goes live — the one you pick.

- **Tiles start as snapshots.** Every tile on screen refreshes a still frame, every **8 seconds** by default (the *snapshot interval* setting; the `/camwall` page starts at 10).
- **One live tile, and you choose it.** Click a tile to make it the live camera; click it again, or click another tile, and it returns to snapshots. Nothing ever picks a live camera for you, and scrolling the live tile off screen ends its stream.
- **Off-screen tiles pause.** A tile counts as visible once ≥40% of it is on screen. Scroll a tile out of view and it stops all network activity until it returns. Disconnected printers also render paused.
- **The live tile shares the tab's stream budget with the floating camera.** A tab holds at most **2 live camera streams** on HTTP/1.x or an unknown protocol, and up to 16 on confirmed HTTP/2 or HTTP/3; the wall's live tile and the floating camera viewer count together. When no stream is left for the wall, the tile you picked stays on snapshots and the wall says why.
- **A token (kiosk) wall has no live tile.** Its tiles cannot be clicked, so a wall opened with `?token=` shows snapshots only.

The protocol comes from completed browser API requests, including the browser-facing
hop through a reverse proxy. HTTPS alone does not prove HTTP/2. Missing browser
timing data keeps the two-stream cap. Separate tabs/windows do not share this
frontend budget, so it is not a browser-wide connection guarantee.

Snapshots share a two-request queue, cancel on exit and keep the last decoded
image while a replacement arrives. The bottom-right time is when this tab last
successfully updated the snapshot, not the printer's capture time. On a printer's
tile it is the clock alone, left of the card button — hovering it says when the tab
received the frame — and a narrow tile (size **S** on most screens) leaves it out so
the printer's name keeps its room. Failed refreshes
retain the previous frame and retry. Live streams keep the LIVE badge.

### Per-tile

Each tile shows:

- an **offline chip** when the printer isn't connected;
- an optional **status overlay** — *off*, a compact **state chip**, or **full** with progress %, layer count, and time remaining on printing/paused tiles. **Full** also shows every connected tile's nozzle (both on a dual-nozzle printer), bed and chamber temperatures — a heater the printer has no sensor for is left out — and a printing tile adds its finish time beside the time left (a paused one has none: it moves with the pause). On a narrow tile — size **S** on most screens — a printing or paused printer's tile leaves out the temperatures and the finish time, so its print rows keep their place;
- **Pause / Resume** and **Stop** while the printer prints or is paused, and the **chamber light**, on a printer's tile, with the same confirmations as the printer card. They need the `printers:control` permission; a user without it, an offline printer and a token (kiosk) wall get none. They appear on hover — or always, see [Wall settings](#wall-settings) — and a touch screen always shows them;
- an **HMS-error badge** when the printer has active (non-noise) HMS errors;
- **click** switches the tile between its live stream and snapshots; the card button on a printer's tile opens that printer's card. In the signed-in wall's full overlay, the job label falls back from the printer's subtask to its current print title and then its uploaded filename, so a firmware that omits one field does not leave a running tile anonymous.
- a **live tile whose stream ends** shows **Reconnecting…** and opens the stream again by itself. After several attempts in a row without a picture it shows **No signal** with a **Retry** button, instead of holding a frozen frame until the page is reloaded — see [Cameras reconnect by themselves](#cameras-reconnect).

### Tile size

The **S / M / L / XL** switch sets how many tiles fit in a row; **XL** is one tile per row. On the Printers page it is the same switch that sizes the cards: in wall view it sizes the tiles, and the two sizes are remembered separately in the browser. On `/camwall` the switch is in the wall's settings, under **Tile size**. The size changes the grid and nothing else.

### Wall settings

A gear button on the wall opens per-browser settings: **snapshot interval** (2–60 s), **status overlay** mode (*off* / *compact* / *full*) and **Tile controls** (*On hover* / *Always*) — and, on `/camwall`, the **tile size**. They persist in the browser's local storage: per-device, not synced to the account.

:::note[Permission]
The Cam wall toggle needs the `camera:view` permission — the same one the camera viewer uses. Without it the toggle is disabled.
:::

:::tip[Shared streams, no more frozen tiles]
Every viewer of a printer — a cam-wall tile, the embedded overlay, a popup window — subscribes to one shared fan-out stream. Closing one viewer does not freeze another: the stream only tears down when the *last* viewer disconnects.
:::

---

## :material-webcam: External Cameras

Connect external network cameras to replace the built-in printer camera. Useful for better angles, higher resolution, or printers in enclosures where the built-in camera is partially blocked.

### Supported types

| Type | Example URL/path |
|------|------------------|
| **MJPEG** | `http://192.168.1.50/mjpeg` |
| **RTSP** | `rtsp://192.168.1.50:554/stream` |
| **Snapshot** | `http://192.168.1.50/snapshot.jpg` |
| **USB (V4L2)** | `/dev/video0` |

### Configuration

1. **Settings** → **Camera**.
2. Find your printer in the **External Cameras** section.
3. Toggle the switch to enable.
4. Enter the camera **URL**.
5. Select the camera **Type**.
6. Click **Test** — BamDude opens the stream once, confirms a frame, then disconnects.

:::tip[RTSP authentication]
Embed credentials in the URL: `rtsp://user:password@192.168.1.50:554/stream`.
:::

:::tip[go2rtc and IP cameras: warm-up-frame skip + Snapshot URL override]
Many MJPEG sources — go2rtc most notably, plus several IP cameras — emit a "warm-up" / often-black frame on the byte that follows connection accept (the encoder's last keyframe before it catches up to live content). BamDude reads past the first frame and returns the second on every single-frame capture path (notification thumbnails, finish photo, layer-timelapse, plate detection, Obico inference). Slow / single-frame streams that don't deliver a second frame within the timeout fall back to the first so callers always get *something*. No configuration needed.

**Optional: Snapshot URL override.** For **MJPEG**, **RTSP**, and **USB** types you can also fill in a separate **Snapshot URL** below the live-stream URL. When set, BamDude fetches single-frame captures (notification thumbnails, finish photos, layer timelapse, plate detection, Obico inference) from this URL via plain HTTP GET — bypassing the warm-up dance entirely. Useful for go2rtc setups (`http://<host>:1984/api/frame.jpeg?src=<name>` is a dedicated single-frame endpoint that never returns the encoder's stale keyframe) or IP cams with a `/snapshot.jpg`-style endpoint. Click **Test** next to the Snapshot URL to verify it returns a valid frame. The live-view stream always uses the main URL; the override only changes single-frame captures, since polling a snapshot endpoint at 1 fps for live view would be a regression for everyone who doesn't have this problem. Hidden when camera type is `Snapshot` — the live URL is already a single-frame endpoint, so an override would be redundant. Leave blank to use the warm-up-frame skip on the live stream. A camera with a Snapshot URL also stops borrowing the viewer's frame for its stills — see *One camera, one reader* below.
:::

### USB / V4L2 setup

USB webcams work via the V4L2 path on Linux hosts:

```bash
# Install device-listing tools
sudo apt install v4l-utils

# Enumerate available video devices
v4l2-ctl --list-devices
```

In **Settings → Camera → External Cameras**, select **USB Camera (V4L2)** for the printer. Choose the camera from **Detected USB devices**. Use **Refresh** after connecting a device or changing the container mapping. BamDude checks whether the saved device node exists. Capture discovery can omit a present node, which you can select by entering its device path. Use **Enter device path manually** to supply a path such as `/dev/video2`, then save and use **Test** to check the source.

For Docker, pass the device through:

```yaml
services:
  bamdude:
    devices:
      - /dev/video0:/dev/video0
```

---

## :material-movie-roll: Layer-Based Timelapse (external cameras only)

When an external camera is enabled and the printer publishes per-layer-change MQTT events, BamDude automatically:

1. **Captures a frame** each time the print's layer counter advances.
2. **Stores frames** in a temporary directory during printing.
3. **Stitches a video** with **ffmpeg** when the print completes.
4. **Attaches** the resulting timelapse to the print archive.

:::note[External cameras only]
Layer-based timelapse only works with external cameras (MJPEG, RTSP, Snapshot, or USB). Built-in printer cameras use the printer's own timelapse feature instead — the printer does the stitching itself and BamDude attaches the resulting MP4/AVI.
:::

:::note[ffmpeg required]
Layer timelapse requires `ffmpeg` to be installed (included in the BamDude Docker image, install via `apt install ffmpeg` on bare metal).
:::

This produces dramatically higher-quality timelapses than fixed-interval capture because each frame corresponds to a clean state of the print (head parked off the part, between layers).

The video keeps the camera's resolution. The time a stitch may take grows with the number of frames, up to an hour.

**When the video cannot be made.** If the stitch fails or is interrupted (a restart, a restore from a backup), or its result can no longer be attached because the print's video was changed meanwhile, the frames are **kept** so the video can still be made by hand:

- they stay under `timelapse_frames/<printer id>/<session>/` in the data directory, as `layer_00001.jpg`, `layer_00002.jpg`, …, next to a `session.json` that says which print they belong to and why they were kept;
- they are kept for 24 hours, and at most 2 GB of kept frames in all — the oldest are removed first. The limits are applied the moment frames start being kept and again every hour;
- they are not part of backups.

Frames are removed once the video is attached. When the print itself failed or was cancelled, its frames are removed and no video is made.

**Limits while recording.** When the frames being recorded reach 10 GB, or the disk is down to its reserve (512 MB or 5 % of the volume, whichever is larger), BamDude stops capturing frames for that print and writes a warning to the log. The print is not affected, and the frames already captured are still stitched.

---

## :material-rotate-right: Camera rotation

A per-printer **Rotation** setting (`0` / `90` / `180` / `270`, on the printer's camera settings) for a camera that is physically mounted turned.

It applies to **everything BamDude produces from that camera**:

| Output | Rotated |
|---|:---:|
| Notification snapshot | :material-check: |
| Layer-timelapse frames — rotated **as captured**, before the video is assembled | :material-check: |
| Finish photo, from any of its five sources: pre-captured frame, external camera, an already-open live view, a fresh grab, or the still recovered from the printer's own timelapse | :material-check: |
| The printer's own timelapse **video** | :material-close: |

:::note[Why the printer's timelapse video is left alone]
It is left exactly as the printer recorded it — turning a finished video means
re-encoding it. Only the **still extracted from it** is straightened, so the
finish photo matches every other image while the video stays untouched.

A frame that was already rotated on capture is never rotated a second time.
:::

In the browser, a camera turned on its side (`90` or `270`) is fitted whole into its frame — in the floating window, on the camera page, on Cam Wall tiles (live and snapshot) and on the stream overlay — rather than being cut off along one side.

---

## :material-numeric-1-circle: One camera, one reader

A Bambu printer's firmware permits exactly **one** camera connection, and a USB camera permits exactly **one** V4L2 handle. A capture that races another reader does not degrade — it **fails**.

BamDude enforces that on two axes:

- **Background capture vs a viewer.** While anyone is watching the live view, every background consumer — layer timelapse, finish photo, AI failure detection, the plate check, notification snapshots — **reuses the live view's frame** instead of opening its own connection. This is true for the built-in printer camera, and **external cameras publish their frames the same way** — otherwise watching an external camera during a print would mean the layer timelapse records almost nothing and the finish photo arrives empty.
- **Background capture vs background capture.** With nobody watching, each consumer would correctly conclude it is competing with no one — and then open its own connection at the same moment as the next one. Two captures 207 ms apart are enough to knock over a running camera-wall stream. So **simultaneous captures share one connection:** the first opens it, the rest wait for the same frame.
- **A single picture vs a viewer.** A snapshot request, the camera test, a notification photo and a Telegram photo are answered with the live view's frame while somebody is watching — a printer's camera and a standalone one alike — never by a second connection. A view that is still starting has no frame to lend yet: for that moment a snapshot answers *busy — try again in a moment* (HTTP `503` with `Retry-After`), and the camera test says the camera is in use by its live view.
- **A camera with its own Snapshot URL.** An external camera that has a **Snapshot URL (optional)** filled in is the exception to borrowing the viewer's frame: snapshots, notification photos, finish photos, layer-timelapse frames and the plate check take the still from that address even while somebody is watching the stream. It is a plain HTTP request beside the stream, not a second reader of it. Only when the still cannot be fetched is the live view's frame used instead. AI failure detection (Obico) keeps taking the live view's frame while somebody is watching.

:::note[It coalesces; it does not cache]
A capture that arrives *after* the shared one finished still takes a fresh
frame. Plate detection and the finish photo decide things about a running
print from these images, and a stale frame is worse than a slow one — a finish
photo showing the bed already lowered is the failure this avoids.
:::

:::note[Only a fresh frame counts]
A live frame older than ten seconds is not used at all, and a stream that keeps repeating one frame is not taken for a fresh picture: the plate check before auto-eject, finish photos and AI failure detection are never handed a stale one.
:::

### A printer that reports no camera

A printer says in its own status (`ipcam_dev`) whether it has a usable built-in camera. When it explicitly reports none, BamDude does not ask it for single frames — snapshots and the Camera Wall's snapshot tiles, the finish photo, the plate check, AI failure detection, Telegram and cloud snapshots — so they do not each wait out the capture timeout, and the chamber light is not switched on for them. A frame that is already here — the live view's buffer or a recent snapshot — is still served, and an external camera is not affected. **Diagnose** still really tries the camera, so you can check a printer whose report looks wrong. The skip begins only once the printer has said so on its current connection, ends as soon as it reports a camera again, and the log names it once as `builtin_camera_unavailable`. The live view itself is unchanged.

---

## :material-application-cog: Isolated camera worker

BamDude always starts a supervised local camera worker. There is no inline
camera transport or fallback. One-shot captures, built-in Bambu chamber/RTSPS
live view, and external MJPEG, RTSP and snapshot
live views use an authenticated local JPEG relay; browser URLs, tokens, and the
normal shared-viewer behaviour do not change. A disconnected browser relay
releases the child-side producer instead of leaving a camera or `ffmpeg` process
held open. The relay accepts at most 64 active sources and drops JPEGs over
2 MiB, bounding queued live frames to 128 MiB per process.

If its containment or local connection fails, camera functions become
unavailable; the application health endpoint and unrelated printing/queue work
continue. Jobs that explicitly require a camera check may wait for recovery.
The worker restarts with bounded backoff after a process failure. Check
**Information → Camera worker** for the reason and next retry time. A Virtual Printer
camera passthrough is a worker-owned, byte-for-byte raw TCP lease; its other
functions keep running during a camera outage.

Process isolation does not replace a hardware test. Camera firmware, Wi-Fi, `ffmpeg`
and hardware-decoder behaviour still depend on the host and the camera model.

---

### Restart and INFO diagnostics

The former `CAMERA_RUNTIME` environment variable is ignored; remove it from
your `.env` when convenient. The first startup attempt and cleanup can delay
HTTP readiness by up to about 40 seconds on a failing host. A development
reloader can add a Python launcher process; count worker-ready log entries and
child PIDs, not just all Python processes.

The normal backend log includes worker ready/stopped records, viewer attach/detach,
relay start/first frame/end, and completed-session metrics. Match the printer and
session/identity fields; they connect parent records to the child. First-frame
latency and frame counts describe backend delivery, not proof of browser rendering.
`viewers_gone` after close is normal. `subscribers=0` confirms that no browser viewer
remains on that relay; another viewer legitimately keeps the shared source alive.

Download the current log from **Information → Log Files**. DEBUG is not required for this
basic diagnosis. Worker forwarding bounds record size and rate and redacts
credentials/URLs; it does not log each video frame. Keep an issue's time and
printer name when sending a log to support. Isolation does not automatically
enable VAAPI/D3D11 or remove HTTP/1 browser connection limits.

---

## :material-magnify: Zoom & Pan

| Method | Action |
|--------|--------|
| **Mouse wheel** | Zoom in/out (100% - 400%) |
| **Click and drag** | Pan when zoomed |
| **Pinch gesture** | Touch device zoom |

---

## :material-cog: Technical Details

```mermaid
graph LR
    A[Printer Camera] -->|RTSP| B[ffmpeg]
    B -->|MJPEG| C[BamDude API]
    C -->|HTTP Stream| D[Browser]
```

| Requirement | Details |
|-------------|---------|
| **ffmpeg** | Must be installed (included in Docker image). Needed for the RTSP camera on the X1 / X2 / H2 / P2 series; the A1 / P1 chamber-image protocol does not use it. |
| **Camera enabled** | Must be enabled in printer settings |
| **Developer Mode** | Required for camera access |

:::tip[Pointing at ffmpeg — `FFMPEG_PATH`]
If `ffmpeg` is installed but not on the running service's PATH — most often a fresh Windows install whose PATH change hasn't reached an already-open shell — an RTSP camera (X1 / X2 / H2 / P2) connects but shows **no frames**. Set **`FFMPEG_PATH`** in your `.env` (or the environment) to the full path of the ffmpeg binary and BamDude uses it directly, skipping the PATH search:

```
FFMPEG_PATH=C:/Users/you/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_.../bin/ffmpeg.exe
```

Left unset, behaviour is unchanged (PATH + common install locations are searched). The Docker image and native installers bundle ffmpeg, so this is typically only needed for local Windows development.
:::

---

## :material-video-box: OBS Overlay

BamDude includes a streaming overlay at `/overlay/{printer_id}` combining camera feed with real-time print status. It opens in a browser where you are signed in, or anywhere else — OBS included — with a long-lived Streaming Overlay token in its address: see [OBS Streaming Overlay](#obs-streaming-overlay).

Customize with query parameters: `?size=large&fps=30&show=progress,eta,filename`

---

## :material-key-variant: Stream Token Gate

Camera endpoints (live stream, snapshot, plate-detection reference) are not Bearer-token-friendly -- a `<img src>` tag can't attach an `Authorization` header. BamDude routes these through a short-lived query-param token instead:

1. The frontend hits `POST /api/v1/printers/camera/stream-token` to mint a token tied to the current user (TTL 60 min).
2. The token is appended as `?token=...` to every camera URL via `withStreamToken()` in the API client.
3. Already-rendered DOM nodes (e.g. an `<img>` mounted before the token arrived) are retrofitted by `rewriteMediaSrcWithToken()`.
4. The token is keyed by `user.id` in React-Query so login/logout invalidates the cache.

Tokens are stored in `auth_ephemeral_tokens` so they survive backend restarts and work behind multi-worker deploys. Operators don't need to do anything -- this is invisible plumbing -- but the implication is that copying a camera URL out of the browser only works for the lifetime of the embedded token.

:::note[The job's cover and other pictures take a different token]
The cover image on a printer card, archive and library thumbnails and the other pictures are not the camera: they take a **media token**, which every signed-in user gets and which the server checks against the permission for what the picture shows. A user without camera access sees them; a camera token does not open them. See [API → Camera streams and binary endpoints](/reference/api/#camera-streams-and-binary-endpoints).
:::

### Long-lived tokens for Home Assistant / Frigate / kiosks / OBS

The 60-min UI-side token is the wrong shape for a wall-mounted dashboard, a Home
Assistant camera entity, or a Frigate front-end that re-fetches the same URL for
months. BamDude mints **long-lived tokens** for those cases.

**Settings → Camera → Camera and monitor tokens → Create new token.** (The **API Keys** tab
keeps a card of the same name that leads here.) Give it a name,
pick a **scope** (below) and a lifetime (1–365 days, default 90), and click
Create. The token is shown **exactly once**.

:::danger[Shown once only]
BamDude stores only a pbkdf2 hash, so the plaintext can never be retrieved
again — and a stolen database dump can't be replayed against the camera
endpoints. If you lose the token, revoke the row and create a new one.
:::

#### Scopes

Each scope is a **separate grant**. They never widen one another, and creating
one never changes what an existing token can do.

| Scope | Reaches |
|---|---|
| **Camera stream only** | The camera stream and snapshot endpoints, nothing else. The right choice for Home Assistant, Frigate, or anything embedding a single camera. |
| **Cam Wall** | Those same streams **plus** the read-only [Cam Wall feed](#cam-wall-on-a-tv-or-kiosk): the name, connection state and print progress of every printer the token's owner reaches ([Printer access](/features/authentication/#printer-access)) — but **never the print filename**. |
| **Streaming Overlay** | One printer's camera stream **plus** the live print status the [OBS overlay](#obs-streaming-overlay) draws — which *does* include the filename shown on screen. |

The boundaries are deliberate and enforced in both directions: a Camera-stream
token is refused by both the Cam Wall and overlay feeds; a Cam Wall token is
refused by the overlay feed (the wall is trusted never to name the part on the
bed, so folding the two together would silently widen every wall token already
handed out) and vice versa. **None** of them exposes a printer's IP address,
serial number or access code, or reaches any other BamDude API.

**Status monitor** is a separate, metadata-only scope in the same panel. It opens the [operator monitor](/features/status-monitor/) for all non-archived printers its owner reaches, with no cameras, filenames or printer control. It cannot be used as a camera token, and camera scopes cannot open the status monitor.

#### Token properties

| Property | Detail |
|---|---|
| Format | `bblt_<prefix>_<secret>`. The 8-character `prefix` is indexed so a lookup doesn't scan the table; it's also how you tell rows apart in the UI when you've forgotten which device holds which token. |
| Storage | The `long_lived_tokens` table, separate from the 60-minute browser tokens — the ephemeral sweeper never touches these. |
| Hashing | pbkdf2_sha256 over the full token, same as the rest of the codebase's password hashing. |
| Maximum lifetime | **365 days.** "Never expires" is rejected by design: a leaked permanent token would be an irrevocable footgun. Rotate annually as part of normal credential hygiene. |
| Audit | `last_used_at` is stamped on each successful use (rate-limited to once a minute, so an MJPEG keep-alive doesn't hammer the DB). Tokens idle for 30+ days get a warning chip. |
| Revocation | Effective on the next request — there is no caching layer to wait out. |
| Scope of a token | **All printers.** These tokens are not narrowed per printer; a Camera-stream token can pull any printer's stream. Use the per-printer [API keys](/features/api-keys/) if you need that narrowing. |

Administrators see an extra **All users** section listing every active token in
the install — useful for triage if one is suspected of being leaked, or to
enforce farm-wide hygiene.

Camera scopes require `camera:view`, plus the API-key permission for the action:
`api_keys:create`, `api_keys:read` or `api_keys:delete`. Access to the Settings UI
also needs `settings:read`. A **Status monitor** token instead needs printer and
queue read permissions along with the API-key permissions; it does not require
camera access. See the [monitor setup guide](/features/status-monitor/).

URL shape: `/api/v1/printers/{id}/camera/stream?token=<token>` — the same
query-param contract as the short-lived flow, so Home Assistant's generic camera
platform, Frigate's `mjpeg_streams`, or a plain `<img src>` all work with no
further plumbing.

### Cam Wall on a TV or kiosk

The Cam Wall has its own URL, so you can bookmark it or point a wall-mounted
screen at it:

```
http://your-bamdude:8000/camwall
```

Opened in a browser you're signed in to, that's the same wall the Printers page
shows — tiles stay clickable and the settings popover works as usual.

A TV or a Raspberry Pi in kiosk mode has no login, so it authenticates with a
**Cam Wall**-scoped token in the URL instead:

```
http://your-bamdude:8000/camwall?token=bblt_<prefix>_<secret>
```

A token wall is deliberately reduced to what a passive display needs:

- **No settings popover, no click-through.** Nobody is standing at a TV.
- **Snapshots only.** No tile goes live on a token wall: every tile on screen
  refreshes a still frame on the snapshot interval.
- **Compact status overlay only.** The state badge is shown; the print filename
  is not. The feed behind the page doesn't serve filenames *at all*, so the part
  on the bed is never named to a room anyone can walk into.
- **No printer addresses or serial numbers**, for the same reason.
- **Archived printers don't appear.** Printers in maintenance mode still do —
  they're still on the farm.

Because a kiosk browser is awkward to configure (you can't open devtools on a
wall-mounted TV), the wall's settings can come from the URL:

| Parameter | Meaning | Range |
|---|---|---|
| `interval` | Seconds between snapshot refreshes | 2–60 |
| `status` | Status overlay: `off` or `compact` (a token wall cannot select `full`) | — |
| `size` | Tile size: `s`, `m`, `l` or `xl`. Wins over the size this browser remembers — the only way to size a wall on a TV | — |

```
http://your-bamdude:8000/camwall?token=bblt_…&interval=10&size=l
```

An out-of-range number is brought into its range and an unreadable value falls back to the default, rather than producing
a wall you can't fix from the same URL. A kiosk never writes these back to the
browser, so opening a kiosk link once won't overwrite your own wall preferences.

:::caution[The URL is the credential]
Anyone who can read that URL — off the screen, out of the browser history,
out of the kiosk's config file — can watch the wall. Treat it like a key. If
a display is retired or compromised, revoke the token and the wall goes dark
on its next request.
:::

### Revoking a token

1. **Settings → Camera → Camera and monitor tokens**.
2. Find the row by name or by `lookup_prefix`.
3. Click **Revoke**, confirm in the modal.

Any device using that token loses access on the next request — no grace period, no caching layer to wait out. The row's hash is removed from the DB so even DB-dump replay won't work.

---

## :material-image-frame: Cover Thumbnails

`GET /api/v1/printers/{id}/cover` returns the thumbnail of whatever the printer is *currently* printing. It is served exclusively from the local archive directory -- BamDude never initiates an FTP download from this endpoint. While a print is active and its 3MF hasn't been attached yet, the endpoint returns 404 and the UI falls back to a generic placeholder. Expect that for the opening minutes of any print started outside BamDude: its archive row is created the moment the print starts, and the 3MF is fetched off the printer afterwards -- on a P1S that fetch has been measured at over eight minutes. Once the file lands, whether from that fetch or a later `archive_download_retry` attempt, the endpoint starts returning the real PNG without any client action.

---

## :material-application: Embedded vs Window Mode

The camera viewer has two modes, configurable per-user in **Settings > Camera**:

- **Embedded** -- The viewer is a floating window over the page. There is one such window for the whole app: it stays open while you move between pages, and opening another camera replaces the one it shows. The page header's status bar continues to drive the rest of the UI.
- **Window** -- The viewer launches in a separate browser window (or PWA window). Useful for parking a single camera on a second monitor.

Embedded is the right default for live monitoring; window mode is for setups where the camera lives on a different screen from the printer dashboard.

### Embedded viewer features

When using embedded mode, the camera appears as a floating window with the following affordances:

- **Draggable** — click and drag the header to reposition.
- **Resizable** — drag the bottom-right corner to resize.
- **Persistent position** — position and size are remembered per printer across sessions.
- **Open on every page** — the window is not tied to the Printers page: it stays open, with its stream running, while you go to the queue, the archive, Settings or anywhere else in the app, and it comes back after a page reload.
- **Closes by itself** — when you sign out, when its printer or camera is removed or switched off, or when your right to view cameras is taken away. The next sign-in does not reopen it.
- **Lets go in a hidden tab** — once the browser tab has stayed hidden for five minutes, the window releases its stream, and with it the printer's single camera connection; it resumes the moment the tab is shown again. Looking something up in another tab for a minute restarts nothing.
- **Minimize** — collapse to the title bar and stop the live request; expand to start it again.
- **Close** — click X to close the viewer.
- **One viewer** — clicking another printer, or a standalone camera, replaces the current camera and cancels the old stream. Old saved multi-camera lists restore only the last camera.

:::tip[Embedded mode for the whole farm]
Use the single floating viewer to inspect a printer; use Camera Wall for the whole fleet.
:::

---

## :material-tune: Snapshot mode & FPS settings

For lower bandwidth, switch the per-camera mode to **Snapshot** instead of **Live**:

- Captures a single frame on demand, click refresh to fetch a new one.
- Ideal for cellular connections, slow networks, or cheap kiosks that don't need motion.

The default frame rate for live mode is 15 FPS. Tune via the URL `?fps=N` parameter or the per-camera setting:

| FPS | Use case |
|-----|----------|
| **5** | Low bandwidth / A1/P1 cameras (hardware limit) |
| **10–15** | Balanced (15 is default) |
| **20–25** | Smoother video |
| **30** | Maximum quality (X1 / H2 / P2 only — also works for USB) |

:::note[FPS limits by camera type]
- **External cameras** — capped at 15 FPS.
- **A1 / P1 printers** — capped at 5 FPS (hardware limitation).
- **X1 / H2 / P2 printers** — up to 30 FPS.
:::

:::note[Higher FPS = more bandwidth]
Higher frame rates consume more network bandwidth and server resources — for a multi-printer farm running 30 FPS on every viewer at once, plan accordingly.
:::

---

## :material-connection: Stream cleanup & auto-reconnect

BamDude properly cleans up camera streams to prevent orphaned `ffmpeg` processes:

- **Window close** — stream stops automatically.
- **Tab hidden** — stream pauses to save resources.
- **Page unload** — `ffmpeg` process terminated.
- **Refresh** — old stream stopped, new one started.

### Stall detection

The browser periodically checks if the stream is still receiving frames:

- **Check interval** — every 5 seconds.
- **Detection** — compares last frame timestamp.
- **Threshold** — stalled if no new frames received for **>5 seconds**.

### Automatic recovery

When a stall is detected:

1. Detects no frames received within threshold.
2. Closes the stalled connection.
3. Reconnects automatically.
4. Resumes streaming.

For a brief break, the first RTSP reconnect is immediate. Repeated failures use a
short, capped exponential delay with per-stream jitter, so a whole farm does not
retry in one burst when an access point or switch returns. Closing the viewer
interrupts that wait; it does not leave a reconnect task behind.

:::tip[Network blips]
If your network briefly drops, the stream will automatically recover once the connection is restored — no manual intervention needed.
:::

### Cameras reconnect by themselves {#cameras-reconnect}

A camera connection that drops is dialled again by BamDude itself, for as long as somebody is watching — nobody has to reload a page:

- **Built-in cameras of every series.** Both the RTSP camera of the X1 / X2 / H2 / P2 series and the chamber-image camera of the A1, A1 mini and P1 series are redialled.
- **External cameras.** MJPEG and RTSP streams are redialled the same way.
- **Reconnects are counted in a row, not over the stream's whole life.** A connection that delivered pictures for a while gives the attempts back, so a camera that drops now and then keeps coming back. A camera that never delivered a picture is not retried — the view ends at once instead of keeping you waiting through every attempt.
- **A stream that repeats one frame is redialled.** An RTSP stream — a printer's or an external camera's — that keeps sending the very same picture is closed and dialled again. If the fresh connection shows that same picture, the scene is simply still: the camera is alive, and it is only checked again much later.

What a viewer sees meanwhile:

| View | While the stream is away |
|---|---|
| **Cam Wall live tile** | **Reconnecting…**, then the picture again. After several attempts in a row without a picture: **No signal** with a **Retry** button. |
| **Stream overlay** | The picture is taken down and the stream opened again. After several attempts: **No signal** — and the overlay keeps trying on its own. |
| **Camera window and floating viewer** | The stall detection and automatic recovery described above. |

A view opens exactly one stream and closes it when it goes; a retry never runs beside a stream that is still open.

**A changed camera takes effect at once.** When a printer's camera source is saved — a new external camera, or a switch back to the built-in one — the running stream is ended and the views already open reconnect to the new source; nobody keeps watching the old camera until they reload.

---

## :material-stethoscope: Camera diagnostics

When a camera won't stream, BamDude can run a built-in diagnostic that tests the connection stage by stage and tells you *which* link in the chain is broken. A **Diagnose** button sits next to **Retry** on the viewer's error state, and a small stethoscope icon lives in the always-visible control bar (between :material-refresh: Refresh and :material-fullscreen: Fullscreen) for a pre-flight check before you even start streaming.

It calls `POST /api/v1/printers/{id}/camera/diagnose` and shows the results inline in a modal: one row per stage with a pass / fail / skipped marker, the per-stage duration in milliseconds, and a translated remediation hint. A **Run again** button re-runs the whole check without closing the modal.

### Stages

| Stage | What it checks |
|-------|----------------|
| **`tcp_reachable`** | Opens a raw TCP socket to the camera port — `322` for RTSPS, `6000` for chamber-image — with a 3-second timeout. It distinguishes a **timeout** ("printer not reachable"), a **refused** connection ("camera port closed — check LAN-Only Mode + Developer Mode"), and a **host-unreachable** error. |
| **`first_frame`** | Captures one JPEG end-to-end with a 15-second timeout, using the same pipeline that powers `/camera/snapshot`. Proves the full path actually delivers an image, not just an open port. |

:::note[Live-stream shortcut]
If a viewer is already watching the camera **and** the buffered last frame is fresher than 10 seconds, the diagnostic skips the real test and reports the stream as live / healthy. Opening a fresh socket would kick the live viewer off on firmwares that allow only a single camera connection — so when there's already proof the camera works, BamDude doesn't disturb it.
:::

The result also carries metadata for support triage: the protocol (`rtsp` / `chamber_image`), the port, the profile in use (`default` or a model-specific name), the mirrored Bambu Studio catalog resolution when known, and a summary code. The catalog is descriptive only; it never chooses a camera transport over live evidence.

If the `first_frame` check joined a camera capture that was already in progress,
the dialog says **Shared concurrent capture**. That is a successful result which
avoided opening a second socket to a printer that allows only one reader; **New
camera capture** means this diagnostic opened the capture path itself.

---

## :material-image-area: Camera Snapshot on Print Complete

BamDude can automatically capture a camera snapshot when prints complete:

1. **Settings → General**.
2. Enable **Capture snapshot on print complete**.
3. Snapshots are saved to the print's archive folder and surface in the archive's photo gallery.

This creates a visual record of every completed print. It is **off by default**:
an installation with no explicit saved setting does not keep background frames,
take finish photos, or add notification images. Enabling it does not enable the printer's own timelapse;
that remains the per-print choice made by the slicer or printer.

:::note[How BamDude picks the moment]
The ideal moment is the last object layer, while the print is still on the bed and before the End G-code parks the toolhead, swaps the plate or clears it. BamDude tries three sources in order of quality:

1. the printer's internal "end" stage, if the firmware reports it;
2. the crossing into the final layer, caught from the printer's status updates;
3. a rolling snapshot taken **while the print was still running** — the fallback for firmware that reports neither (the A1 Mini is the known case).

That third source is why a photo of an auto-swapped plate does not come back empty. The rolling snapshot refreshes at most every 25 seconds and stops updating the instant printing ends, so what it holds is the finished print rather than the aftermath. It's only taken when finish photos are enabled, never carries over between prints, and is skipped while you're watching the live camera so the stream isn't interrupted.
:::

---

## :material-cctv: Other cameras (not tied to a printer)

An external camera above is a **replacement** for one printer's camera: that printer's live view, finish photo, plate check and failure-detection frames all come through it. A camera that watches a room, a shelf or a filament dryer is a different thing, and lives in its own list.

1. **Settings → Camera → Other cameras → Add camera.**
2. Give it a **name** (it is what the tile, the button and the window title say, so it must be unique), pick the **type** — MJPEG, RTSP, Snapshot or USB — and enter the **URL** or device path. The same optional **Snapshot URL** override and **rotation** as above are available.
3. Optionally pick a **Location** — the same places printers and Zigbee sensors are filed under.
4. **Test** opens the source once and confirms a frame, exactly as it does for a printer's camera.

Where it then appears:

- **The camera wall**, after the printers and in name order, on both the signed-in wall and a `?token=` kiosk wall. On the signed-in wall the tile can be picked as the live one like any other, and a kiosk wall shows its snapshots; it carries no print status, because there is no print.
- **The Printers page**, as a button on the heading of the location you filed it under, beside that location's sensor readings. Clicking it opens the floating window or a browser window, following the same **Camera view mode** setting the printer cards use.

**Show on the wall** switches a camera off without deleting it: the tile and the button disappear and its stream and snapshot routes stop answering, while the settings stay for later.

:::note[What a standalone camera never does]
It does not take finish photos, check the build plate, feed failure detection, record a layer timelapse, or switch a chamber light on: every one of those belongs to a printer, and this camera has none. It also never replaces a printer's camera — if you want that, use **External Cameras** above.
:::

:::tip[One connection per camera]
Everyone watching the same standalone camera shares one upstream connection, so a USB camera — which allows exactly one reader — does not drop the first viewer when a second opens it. A snapshot taken while somebody is watching reuses the live frame rather than opening a competing reader. Closing one view of a standalone camera does not stop it for the others.
:::

:::caution[The kiosk list carries no URL]
A kiosk wall authenticates with a token in its URL, and an RTSP camera's credentials live inside its own URL. The kiosk feed therefore serves a name, a rotation and a location and nothing else — the same reason it never serves a printer's serial number.
:::

---

## :material-lightbulb-on: Light for the camera

A dark chamber makes a dark photo. BamDude can switch the chamber light on for the camera and off again afterwards — for every use of it: a photo in Telegram, a browser stream, the Camera Wall, the finish photo, the plate check, the camera diagnostics. (A standalone camera above has no printer, so none of this applies to it.)

1. **Settings → Camera → Light for the camera.** Off by default — nothing changes for a farm that does not switch it on. This is the master switch: with it off, nothing below applies.
2. In the same card, the **External cameras** list, per printer: **Light for the camera** — *As on the farm* / *No*. The printer that must not glow towards the window says *No*. The selector is shown only while the farm toggle is on, and not for a connected printer that has reported no controllable light.
3. **Also for Obico failure detection** — a separate toggle, off by default, shown only when the farm toggle is on and Obico or OctoEverywhere detection is enabled; it covers both. The detector looks at the camera every few seconds for the whole print, so with this on the light stays on for the whole print.

Two rules make it safe to leave on:

- **Only a light that is off is switched on.** A light that was already on — you switched it, or the firmware did at print start — is never touched, before or after.
- **Only a light BamDude switched on is switched off**, and only once nobody is using the camera any more. If you switch the light off yourself during a stream, BamDude does not switch it back on; if you switch it on yourself, BamDude does not switch it off after.

How it behaves in practice: a one-off photo waits for the printer to confirm the light before the frame is taken (no fixed pause, no dark first photo), and the light goes off about ten seconds after the last use, so two photos in a row do not blink it. Several browser tabs on one printer are one switch-on and one switch-off. The Camera Wall in snapshot mode keeps the light on for as long as the wall is open, and lets it go within one refresh interval after the wall is closed. The layer-based timelapse deliberately does not take the light — it would flash on every layer; leave the light on yourself if the timelapse needs it. Neither does the frame BamDude keeps during a print for the finish photo (with **Capture finish photo** on, it is refreshed every few layers): the finish photo itself still takes the light when it shoots, but when it comes from that kept frame — an A1 Mini, whose firmware never marks the end of printing, gets it that way — it shows the chamber as it was lit during the print. The printer's own timelapse lights itself.

One use does not wait for the toggle: the **build plate check** (below) lights the plate for its comparison whatever the settings say — its reference was calibrated with the light on, and a check in the dark would pause a print for nothing. It does so through the same mechanism: confirmed by the printer instead of a fixed pause, and never touching a light that was already on.

The plate check lights the chamber even while somebody is watching the camera. It judges only a frame taken after the light came on — never one from the dark moments before — and then gives the chamber back to the dark it found.

An explicit "light on" is yours to keep. If you switch the light on — from the printer card, the API or a macro — while it is lit only because BamDude lit it for the camera, it stays on afterwards instead of going off with the camera's own timer.

:::note[A1 / A1 mini]
These printers do not switch their light on at print start the way the X1 and P1 series do, so a photo from the bot on a dark A1 was always dark. This setting is what fixes that.
:::

:::note[After a restart]
Nothing here is remembered across a BamDude restart. A light switched on for a stream that was open when BamDude restarted stays on; the next use finds it on and, by the second rule, leaves it alone.
:::

---

## :material-scan-helper: Build Plate Empty Detection

Automatically detect if objects are left on the build plate before a print starts. If detected, the print is paused and a notification fires.

### How it works

1. **Calibrate** — capture reference images of your empty build plate.
2. **Enable** — toggle plate detection on for the printer.
3. **Auto-check** — when any print starts, BamDude compares the current camera view to your references.
4. **Auto-pause** — if objects are detected, the print is immediately paused.

### Calibration

Store up to **5 reference images** per printer for different plate types (textured, smooth, high-temp, etc.):

1. Click the **scan icon** on the printer card to open the modal.
2. Ensure the build plate is **completely empty** and **chamber light is ON**.
3. Click **Calibrate Empty Plate**.
4. Optionally add a label (e.g. `Textured PEI`, `Cool Plate`).
5. Repeat for each plate type you swap between.

Reference images belong to their printer: deleting a printer removes them, and a printer added afterwards starts with none.

:::tip[Multiple references]
The system automatically selects the best-matching reference when checking. Calibrate every plate type you actually use for accurate detection.
:::

### Enabling detection

The printer card has a **split button**:

| Button part | Action |
|-------------|--------|
| **Main (scan icon)** | Toggles detection on/off. |
| **Chevron (▼)** | Opens the calibration / management modal. |

When enabled, the button shows a green border.

### ROI (Region of Interest) editor

Adjust which part of the camera view is analysed:

1. Open the plate-detection modal.
2. Scroll to **Detection Area (ROI)**.
3. Click **Edit**.
4. Choose **Rectangle** and adjust X / Y / Width / Height, or choose **Polygon** and place the vertices around the plate on the original camera image. Vertices can be moved or deleted; numeric coordinates also allow precise editing.
5. Save.

The preview shows the detection area. A polygon compares only pixels inside its contour, which helps exclude the frame or background around a perspective view of the plate. It must have at least three distinct vertices, a nonzero area and no crossing edges. Returning to Rectangle clears the polygon and restores rectangular comparison. Editing the area does not rewrite calibration images.

For polygon checks, a missing or unreadable reference, changed image dimensions or camera failure is **unavailable**, not an empty plate. A normal print detected at print start is paused for inspection in that case; internal firmware calibration jobs are excluded. Existing rectangular checks retain their legacy start policy. Prepared-file auto-eject dispatch uses a fresh camera check and waits on any unavailable result, for either shape.

### Detection mechanics

1. Captures the current camera frame (or uses the buffered frame if a stream is active).
2. Applies heavy Gaussian blur to both current and reference images.
3. Normalises both for consistent comparison.
4. Extracts the ROI region.
5. Calculates pixel-difference percentage.
6. If difference > 1%, plate is considered "not empty".

### Notifications when objects detected

- Print pauses immediately.
- Toast notification appears in BamDude.
- Push notification sent (Telegram / Discord / Email / Pushover / ntfy / HA — whatever you have wired up).
- WebSocket event broadcast for integrations.

### Requirements

| Requirement | Details |
|-------------|---------|
| **OpenCV** | `opencv-python-headless` (already installed in the Docker image). |
| **Chamber light** | Switched on for the check by BamDude if it is off, whatever the *Light for the camera* setting says, and off again after. Calibrate with it ON. |
| **Calibration** | At least one reference image required. |

### Troubleshooting

**False positives (detects objects when plate is empty)**

- Calibrate with chamber light ON (same as during prints).
- Adjust the ROI to exclude printer frame edges and AMS units.
- Add multiple calibrations for different lighting conditions.

**False negatives (doesn't detect objects)**

- Ensure chamber light is ON.
- Recalibrate — plate surface may have changed (resin residue, sticker peel, scratches).
- Confirm objects are within the ROI area — anything outside the green box is ignored by design.

---

## :material-help-circle: Troubleshooting

**Stream won't start**

1. Is the printer on? Camera requires power.
2. Is the camera enabled in printer settings?
3. Is `ffmpeg` installed? (Included in the Docker image.)
4. Is Developer Mode enabled? (Required for camera access on Bambu printers.)
5. For external cameras, verify the URL with `curl` from inside the BamDude host: `curl -I http://192.168.1.50/mjpeg`.
6. Running in Docker? If default bridge networking doesn't reach the printer, switch to `network_mode: host`.

**Stream freezes**

- Network congestion or WiFi drops — try lowering FPS to 5 or 10.
- Check the printer's WiFi signal strength (poor signal causes erratic frame delivery).
- Try snapshot mode instead — it doesn't depend on a continuous stream.

**A Cam Wall tile or the overlay shows *No signal***

- The view lost its stream and several reconnects in a row brought no picture — see [Cameras reconnect by themselves](#cameras-reconnect). On the wall press **Retry**; the overlay keeps trying on its own.
- Run **Diagnose** from the camera viewer to see which stage fails.
- A snapshot that answers *busy — try again in a moment* means a live view of that camera is still starting. Ask again.

**High latency (1–3 second lag)**

This is normal for MJPEG over HTTP and stems from RTSP buffering, ffmpeg processing pipeline, and HTTP-stream chunk boundaries. Cannot be eliminated entirely. Reduce by:

- Lowering FPS to reduce per-frame buffering.
- Using snapshot mode for monitoring vs streaming.
- Switching to an external camera with hardware MJPEG output (skips the RTSP→MJPEG transcoding).

**Black screen**

- Camera may be initialising — wait 5–10 seconds and refresh.
- Confirm camera works in Bambu Studio first; if it fails there, it's a printer-side issue, not BamDude.
- Check user-permission grants — `camera:view` is required.

**Docker: camera not working**

If camera streaming doesn't work in Docker, try host networking:

```yaml
services:
  bamdude:
    network_mode: host
    # remove the ports: section when using host mode
```

Default bridge networking with NAT works in most setups. Host mode is only needed when your network configuration prevents NAT'd traffic from reaching the printer's RTSP port.

---

## :material-api: API endpoints

For developers and integrations:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/printers/{id}/camera/stream` | GET | MJPEG live stream. |
| `/api/v1/printers/{id}/camera/snapshot` | GET | Single JPEG frame. |
| `/api/v1/printers/{id}/camera/stop` | POST | Stop active streams for the printer. |
| `/api/v1/printers/{id}/camera/test` | GET | Test camera connection (returns success/failure without streaming). |
| `/api/v1/printers/camera/stream-token` | POST | Mint a 60-min query-param stream token (see Stream Token Gate above). |

### OBS Browser Source recipe

Embed the live stream in OBS as a Browser Source:

1. In OBS, click **+** under Sources.
2. Select **Browser**.
3. URL: `http://your-bamdude:8000/api/v1/printers/{id}/camera/stream?token=<long-lived-token>` (use a **long-lived camera token** — short-lived ones expire mid-stream).
4. Width / height to match your scene (e.g. 1920×1080).
5. **OK**.

For a richer overlay with status text, see the next section.

---

## :material-video-box: OBS Streaming Overlay

The dedicated overlay page combines the camera feed with real-time print status — one Browser Source instead of separate camera + text sources. URL shape:

```
http://your-bamdude:8000/overlay/{printer_id}
```

:::caution[OBS needs a token]
Everything the overlay draws — print status, printer name, the camera feed —
is behind authentication. It works in a browser where you are **already
signed in**, but OBS is a fresh browser with no session, so the plain URL
above renders a blank overlay.

This has nothing to do with *how* you reach the server: a reverse proxy,
Cloudflare Tunnel or remote domain changes nothing, and an incognito window
fails identically. What OBS needs is a token.
:::

### Streaming Overlay token

1. **Settings → Camera → Camera and monitor tokens.**
2. Create a token with the **Streaming Overlay** scope and copy it.
3. Append it to the overlay URL, with the printer number matching the printer's
   own URL on the Printers page (`/overlay/1` is printer 1, and so on):

```
http://your-bamdude:8000/overlay/1?token=bblt_<prefix>_<secret>
```

In token mode the overlay skips the WebSocket entirely and refreshes on a 2-second
poll — the token can't open a WebSocket, and the poll is the feed.

:::caution[Treat the URL like a key]
Anyone who can read that URL can watch the printer's stream and see the print
filename. It cannot reach the printer's address, serial number or access
code, and it cannot enumerate your other printers — a Streaming Overlay token
opens the overlay of the printers its owner may view, and nothing else. Revoke it from the same
Settings page to cut the overlay off.
:::

### Overlay builder

You do not have to write the address by hand. The **Streaming Overlay** card under **Settings → Camera**, below the tokens, builds it: pick the **Printer**, tick the **Fields to show**, set the options, and press **Copy** beside the **Overlay URL** — or **Open** to see it in a tab. **Show preview** draws the overlay right in the card; it opens a real camera stream, so it stays off until you ask for it.

| In the builder | What it sets |
|---|---|
| **Fields to show** | `show`, and **Camera feed** for `camera` |
| **Design** — *Classic* / *Version 2* | `design` |
| **Background transparency** (Version 2 only) | `backgroundTransparency` |
| **Layout** — *Fit the browser source* / *Landscape (1920 × 1080)* / *Portrait (1080 × 1920)* / *Both: landscape and portrait* | `layout`. *Both* gives two addresses, each labelled with the browser source size to set in OBS. |
| **Text size**, **Frame rate** | `size`, `fps` |
| **Custom progress colours** — **Start colour**, **End colour** | `progressFrom`, `progressTo` |
| **Logo** — **Show the logo on the overlay** | `logo` — see [Your own logo](#your-own-logo) |

- **Creating a token.** **Create token** beside the token field asks for a **Token name** and **Valid for (days)** — 90 by default, 365 at most — creates a Streaming Overlay token for your account and puts it into the address. It then appears in the token list above, where you can revoke it. The button needs the `camera:view` permission. Copy the address straight away: once you leave the page, the token cannot be shown again.
- **The token stays hidden until asked for.** The address on screen shows `****` in place of the token, and the eye button (**Show token** / **Hide token**) reveals it. **Copy** and **Open** always use the real address.
- **Importing an existing address.** Paste an address from a scene into **Import an overlay address** and press **Import** to edit it. Only its settings are read: the address built here always points at this server, and a token in it is used as it is.
- **Your choices are remembered in this browser** — printer, fields, design, layout, sizes and colours — so the builder reopens as you left it. **The token never is**: it is kept in the open page only and is never stored in the browser, so after a reload you paste or create it again. **Reset choices** returns to the defaults and leaves the token in place.

### Your own logo {#your-own-logo}

The overlay can carry your logo — one per installation, drawn above the BamDude mark in the corner of the overlay, in both designs.

- **Upload it in the builder.** In the **Logo** block of the Streaming Overlay card, **Upload a logo** takes a PNG, JPEG or WebP picture of up to 2 MiB and at most 4 million pixels; an animated picture is refused, and so is any other format, SVG included. **Replace the logo** and **Remove logo** are in the same block. All three need the right to change settings (`settings:update`); everyone else sees the saved logo and can still switch it on for an address.
- **What is stored.** Never the file as sent. The picture is turned upright, scaled down to 512 pixels on its longer side and saved again as a PNG without its metadata — no EXIF, no GPS position, no camera serial number.
- **Showing it.** Tick **Show the logo on the overlay** and the address gets `logo=1`. An address without that parameter looks exactly as it did, and an installation with no logo saved draws none whatever the address says. Removing the logo takes it off every overlay that shows it, including the ones already in a scene.
- **Who can see it.** Anyone who has an overlay address: a Streaming Overlay token reads the logo the same way it reads the overlay's status.
- **Backups.** The logo is part of a [backup](/features/backup/) and comes back with a restore.

### What's included

| Element | Description |
|---------|-------------|
| **Camera feed** | Full-screen live camera view. |
| **BamDude logo** | Branding in the top-right corner. |
| **Your logo** | The installation's own logo, above the BamDude mark — opt-in, see `logo` below. |
| **Filename** | Current print file name. |
| **Status** | Printing, Paused, Idle, etc. |
| **Progress bar** | Visual progress with percentage. |
| **Layer count** | Current layer / total layers. |
| **Time remaining** | Estimated time left. |
| **ETA** | Estimated completion time. |
| **Printer name and model** | The printer's name and its model — opt-in, see `show` below. |
| **Temperatures** | Nozzle, bed and chamber — opt-in, see `show` below. |

### Customising via query parameters

| Param | Values | Effect |
|-------|--------|--------|
| `token` | a **Streaming Overlay** token | Needed wherever the overlay opens without a signed-in session — OBS, a kiosk. |
| `show` | comma-separated, any of: `printer`, `model`, `filename`, `status`, `progress`, `layers`, `eta`, `nozzle`, `bed`, `chamber` | Which elements appear. Without the parameter the overlay shows `progress,layers,eta,filename,status`. |
| `size` | `small` / `medium` / `large` | Text and logo scale. `medium` is default. |
| `fps` | `1`–`30` | Live-stream FPS. Clamped server-side per camera type. |
| `camera` | `true` (default), `false`/`0` | `false` hides the camera feed and shows status on a black background. |
| `progressFrom`, `progressTo` | a colour as six hex digits, e.g. `00ae42` | Your own progress-bar colours: a gradient from `progressFrom` on the left to `progressTo` on the right. Give only one, or the same colour twice, for a plain bar. A leading `#` is accepted, but leave it out of an address — there it starts the fragment. |
| `design` | `2` | Selects the **Version 2** design. Absent, or anything else: **Classic**. |
| `backgroundTransparency` | a whole number `0`–`100` | Version 2 only: how see-through its dark panels are, in percent. `0` is solid; at `100` only the text and the bar are left. |
| `layout` | `landscape` / `portrait` | Draws the overlay on a fixed canvas — 1920 × 1080 or 1080 × 1920 — and scales it to the browser source. Without the parameter the overlay is sized by its window. |
| `logo` | `1` | Draws the installation's [own logo](#your-own-logo) above the BamDude mark, in both designs. Only the exact value `1` counts, and nothing is drawn while no logo is saved. |

A value the overlay does not understand is ignored, never an error: that option simply keeps its default. Every option above is opt-in, so an overlay address already pasted into a scene keeps working and looks exactly as it did.

Notes on the fields:

- `model` draws the printer's model beside its name; `show=model` alone draws only the model.
- `nozzle`, `bed` and `chamber` are shown whether or not a print is running, and only when the printer reports them: a second nozzle appears on a two-nozzle printer, and the chamber only on models with a real chamber sensor.

The two designs: **Classic** lays the text over the picture. **Version 2** frames it — printer and model in a corner, the job in a panel below, and a stacked arrangement in a portrait source — and its dark panels can be faded with `backgroundTransparency` so another source in your scene shows through them.

Examples:

```
# Compact corner overlay with full status
/overlay/1?size=small&show=progress,layers,eta,filename,status

# Status-only display, no camera (low-bandwidth scenario)
/overlay/1?camera=false&show=progress,eta,status

# Maximum quality, full screen
/overlay/1?size=large&fps=30&show=progress,layers,eta,filename,status,printer

# Version 2 with half-transparent panels, as a portrait output for a vertical stream
/overlay/1?design=2&backgroundTransparency=50&layout=portrait&show=printer,model,filename,progress,eta

# Your own progress colours, plus temperatures
/overlay/1?show=progress,layers,eta,nozzle,bed&progressFrom=ff6a00&progressTo=ffd000
```

### Idle state

When no print is running, the overlay still works — it shows the camera feed plus an "idle" / "offline" message and the BamDude logo. Useful for streaming farm cleanup, plate swaps, or off-hours.

### Offline printer

When the printer goes offline — in the middle of a print too — the overlay says **Printer offline** (in Version 2, in the status field) and takes progress, layers, time and temperatures off the screen, so a broadcast never shows frozen figures that look live. The file name stays: it still names the job that was running.

### When the camera stream drops {#when-the-camera-stream-drops}

The overlay does not hold a frozen frame until somebody reloads the source. When its stream ends it takes the picture down and opens the stream again by itself. After several attempts in a row without a picture the camera area reads **No signal** — and, because nobody can press a button on a broadcast, the overlay keeps trying on its own. The print data keeps updating all the while. A token that was revoked or has expired is not retried.

### Troubleshooting overlay

**Overlay blank in OBS but fine in your browser**

- This is almost always a **missing token**. Your browser is signed in; OBS is
  not. Add `?token=…` with a **Streaming Overlay** token — see above.
- Verify the URL in a **private / incognito** window, not your normal one. If it
  fails there, it will fail in OBS for the same reason.

**Overlay not loading at all**

- Check that OBS can reach your BamDude server (same network, no VPN restrictions).
- Right-click the source in OBS → **Refresh cache of current page**.

**Camera not showing in overlay**

- Confirm the printer is connected.
- Confirm camera streaming works in BamDude directly first — the overlay uses the same stream.
- Signed in, status updates over WebSocket; in token mode it always polls every
  2 seconds instead (a token can't open a WebSocket).

**Camera area shows *No signal***

- The overlay lost its camera stream and several reconnects in a row brought no picture. It keeps trying on its own — see [When the camera stream drops](#when-the-camera-stream-drops).
- Check the camera in BamDude itself: the overlay uses the same stream.
- A token that was revoked or has expired is not retried. Create a new one and update the address in OBS.

---

## :material-lightbulb: Tips

:::tip[Multiple Cameras]
Use Camera Wall for multiple cameras. Embedded mode keeps one viewer and switches it when you select another printer.
:::

:::tip[Bandwidth Conservation]
Close camera windows when not actively watching to save server resources.
:::

:::tip[Mobile viewing]
Camera streaming works on mobile with full touch support — pinch to zoom, drag to pan when zoomed. Access via the camera icon on each printer card.
:::

> Originally based on [Bambuddy](https://github.com/maziggy/bambuddy) documentation.
