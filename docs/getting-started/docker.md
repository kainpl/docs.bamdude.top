---
title: Docker Installation
description: Deploy BamDude with Docker in one command
---

# Docker Installation

Docker is the easiest way to run BamDude. One command and you're done.

---

## :rocket: Quick Start

=== ":material-download: Pre-built Image"

    ```bash
    mkdir bamdude && cd bamdude
    curl -O https://raw.githubusercontent.com/kainpl/bamdude/main/docker-compose.yml
    docker compose up -d
    ```

=== ":material-source-branch: Build from Source"

    ```bash
    git clone https://github.com/kainpl/bamdude.git
    cd bamdude
    docker compose up -d --build
    ```

Open [http://localhost:8000](http://localhost:8000) in your browser.

The image carries the pinned Node.js that renders part thumbnails (v24.23.0; v22.23.5 on 32-bit ARM) — so nothing is downloaded at start-up.

It also carries the CAD component that makes [STEP thumbnails](../features/file-manager.md#step-thumbnails) — about 380 MB. On an architecture it has no build for — 32-bit ARM — everything else keeps working: STEP files are kept in the library, they just get no thumbnail, and the reason reads *the STEP component is not available on this server*. There is nothing to install by hand in a container; see [Troubleshooting → STEP thumbnails](../reference/troubleshooting.md#step-thumbnails).

---

## :material-cog: Configuration

### docker-compose.yml (host mode — Linux, recommended)

```yaml
services:
  bamdude:
    image: ghcr.io/kainpl/bamdude:latest
    build: .
    container_name: bamdude
    # Allow binding to privileged ports (322 RTSP, 990 FTPS) as non-root.
    cap_add:
      - NET_BIND_SERVICE
    # Linux only — Docker Desktop on macOS / Windows doesn't support host mode.
    # On those, comment this out and use the bridge-mode block below instead.
    network_mode: host
    volumes:
      - bamdude_data:/app/data
      - bamdude_logs:/app/logs
      # Optional: share virtual-printer certs with a parallel native install.
      #- ./virtual_printer:/app/data/virtual_printer
    environment:
      - TZ=${TZ:-Europe/Kyiv}
      - PORT=${PORT:-8000}
      # The entrypoint fixes the volumes' ownership, then runs BamDude as this
      # user: match the host user that owns your data (id -u && id -g).
      - PUID=${PUID:-1000}
      - PGID=${PGID:-1000}
    restart: unless-stopped
    # Time for a clean shutdown on `docker compose down`.
    stop_grace_period: 60s

volumes:
  bamdude_data:
  bamdude_logs:
```

### docker-compose.yml (bridge mode — macOS / Windows / strict networking) {#bridge-mode}

Docker Desktop on macOS / Windows doesn't support `network_mode: host`, and some hardened Linux setups prefer not to use it either. With bridge mode you have to map every port the printer talks to and every port the virtual printer listens on. Auto-discovery of physical printers stops working — add them manually by IP from the UI.

```yaml
services:
  bamdude:
    image: ghcr.io/kainpl/bamdude:latest
    container_name: bamdude
    cap_add:
      - NET_BIND_SERVICE
    ports:
      - "${PORT:-8000}:8000"            # Web UI + REST + WebSocket
      - "322:322"                        # Virtual-printer RTSP camera proxy
      - "990:990"                        # Virtual-printer FTPS control
      - "3000:3000"                      # Virtual-printer bind/detect
      - "3002:3002"                      # Virtual-printer bind/detect alt
      - "6000:6000"                      # Virtual-printer file tunnel
      - "8883:8883"                      # Virtual-printer MQTT
      - "2024-2026:2024-2026"            # Virtual-printer A1 / P1S range
      # FTP passive data: each VP gets a 10-port slice by its id (VP 1 -> 50000-50009, ...).
      # Three VPs shown; widen to 50000-500N9 for more, use 50000-50100 for proxy-mode VPs.
      - "50000-50029:50000-50029"
    volumes:
      - bamdude_data:/app/data
      - bamdude_logs:/app/logs
    environment:
      - TZ=${TZ:-Europe/Kyiv}
      - PORT=${PORT:-8000}
      - PUID=${PUID:-1000}
      - PGID=${PGID:-1000}
      # Required for FTP PASV to work behind NAT — set to the Docker host's
      # LAN IP. The slicer needs this to open the data connection.
      - VIRTUAL_PRINTER_PASV_ADDRESS=${VIRTUAL_PRINTER_PASV_ADDRESS:-}
      # Bridge mode, VP bound to a real printer: the same LAN IP, so the
      # slicer is told where to upload.
      - VIRTUAL_PRINTER_ADVERTISE_ADDRESS=${VIRTUAL_PRINTER_ADVERTISE_ADDRESS:-}
    restart: unless-stopped
    stop_grace_period: 60s

volumes:
  bamdude_data:
  bamdude_logs:
```

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `TZ` | `Europe/Kyiv` in the shipped compose (`UTC` when unset) | Your timezone (e.g., `America/New_York`) |
| `HOST` | `0.0.0.0` | Address BamDude listens on; `127.0.0.1` makes it reachable only through a reverse proxy on the same host (host networking; `docker-install.sh --bind` writes it to `.env`). With `ports:` (bridge mode, Docker Desktop) leave it `0.0.0.0` and put the address into the mapping instead: `"127.0.0.1:${PORT:-8000}:8000"`. |
| `PORT` | `8000` | Port BamDude runs on |
| `DEBUG` | `false` | Development only: logs every SQL statement and re-runs the newest migration on each start. Never on a production database; for verbose logs use `LOG_LEVEL=DEBUG`. |
| `LOG_LEVEL` | `INFO` | Log level: `DEBUG`, `INFO`, `WARNING`, `ERROR` |
| `LOG_TO_FILE` | `true` | Write logs to `/app/logs/bamdude.log` |
| `DATABASE_URL` | unset (SQLite) | A URL such as `postgresql+asyncpg://user:pass@host:5432/bamdude` uses your own server; for a separate PostgreSQL container use the shipped `docker-compose.postgres.yml` override — mind the host-networking note in [PostgreSQL Support](../features/postgresql.md). `embedded` (the PostgreSQL bundled with BamDude) is **not** available in Docker. |
| `TRUSTED_PROXY_IPS` | empty | Comma-separated reverse-proxy IPs trusted for `X-Forwarded-For` (set this when fronting BamDude with nginx / Caddy / Traefik) |
| `AUTH_REFRESH_COOKIE_SECURE` | unset (auto) | Force the refresh-cookie `Secure` flag. Auto-detect from request scheme by default. |
| `MFA_ENCRYPTION_KEY` | unset | URL-safe base64 Fernet key for at-rest encryption of TOTP / OIDC secrets. |
| `APP_URL` | `http://localhost:5173` | Public-facing base URL — used in password-reset / MFA emails, OIDC callbacks, and the Obico cached-frame URL. The **External URL** setting (`external_url`) in Settings → Network overrides this. |
| `PUID` / `PGID` | `1000` / `1000` | UID / GID BamDude runs as. The entrypoint starts as root, gives `/app/data` and `/app/logs` to this user when their owner differs, then drops to it. |
| `BAMDUDE_COMPOSE_DIR` | unset | The host directory holding your `docker-compose.yml` (`- BAMDUDE_COMPOSE_DIR=${PWD}`); **Settings → General → Updates** then starts its update commands with `cd` into it. |
| `VIRTUAL_PRINTER_PASV_ADDRESS` | unset | Override the FTP-PASV IP advertised by the virtual printer. Required in **bridge mode** (set to the Docker host's LAN IP); leave unset in host-mode. |
| `VIRTUAL_PRINTER_ADVERTISE_ADDRESS` | unset | The address slicers reach BamDude on, sent as the upload destination by a virtual printer bound to a real printer. Needed in **bridge mode** (the Docker host's LAN IP); leave unset in host-mode. |
| `JWT_SECRET_KEY` | auto-generated, persisted | Don't change on a running install -- it invalidates all issued tokens. |
| `USE_SYSTEM_TRUST_STORE` | unset (off) | Opt-in. Set to any non-empty value (e.g. `true`) to make the container trust self-signed certificates mounted into `/usr/local/share/ca-certificates`. See [Trusting a self-signed certificate](#trusting-a-self-signed-certificate) below. |

See [Installation > Environment Variables](installation.md#environment-variables) for the full list including optional integrations.

### Trusting a self-signed certificate

Some integrations live on HTTPS endpoints with **self-signed certificates** — most commonly a local Home Assistant instance, but the same applies to OIDC providers or any HTTPS client BamDude talks to. Rather than disabling TLS verification (which would weaken every connection), BamDude can add your own certificate(s) to the container's trust store.

1. Mount the host directory holding your `.crt` file(s) into `/usr/local/share/ca-certificates`
2. Set `USE_SYSTEM_TRUST_STORE=true`

On container start the entrypoint runs `update-ca-certificates --fresh` and exports `SSL_CERT_DIR=/etc/ssl/certs`, so the whole Python stack (Home Assistant integration, OIDC, any HTTPS client) trusts the certificate from then on.

```yaml
services:
  bamdude:
    image: ghcr.io/kainpl/bamdude:latest
    container_name: bamdude
    network_mode: host
    volumes:
      - bamdude_data:/app/data
      - bamdude_logs:/app/logs
      # Drop your self-signed .crt file(s) into this host directory.
      - /path/to/certs:/usr/local/share/ca-certificates
    environment:
      - TZ=${TZ:-Europe/Kyiv}
      - USE_SYSTEM_TRUST_STORE=true
    restart: unless-stopped

volumes:
  bamdude_data:
  bamdude_logs:
```

!!! warning "Fails loudly when misconfigured"
    The flag is **off by default**. When you set it but mount **no** `.crt` files, the container exits with an error rather than starting silently — an empty mount would otherwise look like the flag did nothing. It also needs the entrypoint to start as root: with a `user:` directive (or `docker run --user`) it cannot write to the system trust store and exits with an error. `PUID`/`PGID` are fine — the entrypoint updates the trust store as root and only then drops to that user.

---

## :material-database: Data Persistence

The shipped compose file mounts two named volumes; a third, optional bind-mount is commented out in it:

| Mount | Type | Holds |
|---|---|---|
| `bamdude_data:/app/data` | named volume | `bamdude.db` (SQLite), `archive/` (3MFs + thumbnails), `library/` (file manager), `certs/` (per-VP TLS material), uploads, backups |
| `bamdude_logs:/app/logs` | named volume | `bamdude.log` rotated app logs |
| `./virtual_printer:/app/data/virtual_printer` | bind-mount, optional | Per-VP slicer certificates, shared with a parallel native install on the same host |

Docker Compose v2 prefixes named volumes with the **project name** (the basename of the directory the compose file lives in), so the actual volume on disk is e.g. `bamdude_bamdude_data`, not `bamdude_data`. List all of them with `docker volume ls`.

!!! tip "Backup"
    To back up your data, copy the volume contents (or use the built-in [Backup & Restore](../features/backup.md) feature in **Settings → Backup**, which packages everything into a single zip). The application-level backup is preferred — it captures encryption-key metadata and scheduled-backup state that a raw `tar` of the volume leaves behind.

!!! warning "Renaming the compose folder = new empty volumes"
    If you upgrade by renaming `~/bamdude` to `~/bamdude-old` and unpacking a fresh checkout in its place, Docker Compose creates a **fresh, empty** `bamdude_bamdude_data` and your real data sits in the old `bamdude-old_bamdude_data` volume. This is the most common cause of "new container started empty after upgrade". See [Upgrading & Migration → Data persistence](upgrading.md#9-data-persistence-new-container-started-empty) for every scenario and its fix (named-volume namespacing, bind-mount path drift, container-layer-only data, PUID/PGID mismatch, accidental `down -v`, GUI-manager namespacing).

---

## :material-update: Updating

=== ":material-download: Pre-built Image"

    ```bash
    docker compose pull && docker compose up -d
    ```

=== ":material-source-branch: Built from Source"

    ```bash
    cd bamdude && git pull && docker compose build --pull && docker compose up -d
    ```

---

## :material-license: Licences

The image carries BamDude's licence and its third-party notices in `/app`:

```bash
docker exec bamdude cat /app/THIRD_PARTY_NOTICES.txt
```

`/app/THIRD_PARTY_NOTICES.txt` lists Python and its packages, the web interface's JavaScript packages, Node.js, Tailscale, the fonts, the Bambu Studio and OrcaSlicer resources, the HMS messages, the toolpath renderer, the STEP preview component and the AI client packages with each licence's text, and every Debian package of the image with its version and source package. The licence of each Debian package stays in `/usr/share/doc/<package>/copyright`; its source is the Debian source package of that version (sources.debian.org, snapshot.debian.org), and the file ends its first part with a written offer of the source of the GPL parts. **Settings → General → Updates → Licences** shows the same two files.

---

## :material-server: Advanced Setups

### Reverse Proxy (Nginx)

```nginx
server {
    listen 443 ssl http2;
    server_name bamdude.yourdomain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 86400;
    }
}
```

!!! warning "WebSocket Support"
    Make sure your reverse proxy supports WebSocket connections -- required for real-time printer updates.

### Network Mode Host

Host network mode is the usual choice for printer discovery and camera streaming on Linux:

```yaml
services:
  bamdude:
    network_mode: host
```

A container on a **macvlan** or **ipvlan (L2)** network has its own address on the LAN, so printer discovery and the virtual printer work there too, and the connection check passes it. **ipvlan in L3 mode** routes instead: no broadcast or multicast gets through, so discovery and the virtual printer's discovery cannot work — the connection check warns and points to macvlan or ipvlan L2. When the container's link kind cannot be read, the check reports the network mode as unknown rather than calling it bridge.

!!! note "macOS / Windows"
    Docker Desktop on macOS and Windows requires port mapping instead of host mode. Copy the [bridge-mode compose block above](#bridge-mode) — mapping just `ports: ["8000:8000"]` is enough for the web UI but breaks printer discovery, the virtual printer, and FTP archive downloads. Add physical printers manually by IP from the UI.

!!! warning "DEBUG=true on first boot of a big install"
    Setting `DEBUG=true` causes BamDude to re-run the latest migration on every boot. With several thousand archives that means walking every 3MF on disk before the API comes up — startup goes from seconds to minutes. Switch DEBUG off after the migration cycle settles.

### Signal notifications sidecar { #signal-notifications-sidecar }

The **Signal CLI API** notification provider talks to a [signal-cli-rest-api](https://github.com/bbernhard/signal-cli-rest-api) server. If you do not run one already, the shipped `docker-compose.signal.yml` override adds it next to BamDude; `docker-install.sh` offers it as a question (or `--signal`). By hand, list the override in `.env`:

```env
COMPOSE_FILE=docker-compose.yml:docker-compose.signal.yml
SIGNAL_API_PORT=8081
```

(With the PostgreSQL sidecar too, list all three files.) Then `docker compose up -d`. Two things remain yours to do:

1. **Link a number.** Open `http://127.0.0.1:8081/v1/qrcodelink?device_name=BamDude` in a browser on the server (from another machine: `ssh -L 8081:127.0.0.1:8081 user@server`, then the same URL on your laptop) and scan the QR code in Signal → Settings → Linked devices. Registering a brand-new number is possible too, but needs SMS/voice verification and usually a captcha — see [Notifications](../features/notifications.md#signal-cli-api).
2. **Create the provider** under Settings → Notifications → Add → Signal CLI API, with the linked number as the sender and the URL for your platform:

| Platform | Signal API URL |
|---|---|
| Linux, host networking (the default) | `http://127.0.0.1:8081` |
| Docker Desktop, bridge networking | `http://signal-api:8080` |

!!! warning "Loopback only"
    signal-cli-rest-api has no authentication of its own — whoever reaches the port can send from your number. The override publishes it on `127.0.0.1` only; do not change that to `0.0.0.0`. The loopback publish is kept on Docker Desktop as well, because your **browser** needs it for the QR page.

The account's keys live in the `bamdude_signal` volume and are **not** part of BamDude's backup — lose the volume and you link again. The sidecar runs signal-cli in its `json-rpc` mode (one long-lived daemon, about 160 MB resident before an account is linked) and is pinned to a release rather than `latest`, because a signal-cli upgrade can require re-linking.

---

## :material-help-circle: Troubleshooting

### Container Won't Start

```bash
docker compose logs bamdude
```

### Can't Connect to Printer

```bash
docker compose exec bamdude ping YOUR_PRINTER_IP
```

If using bridge network mode, try `network_mode: host` — or a macvlan / ipvlan L2 network, which also puts the container on the LAN.

---

## :checkered_flag: Next Steps

<div class="quick-start" markdown>

[:material-printer-3d: **Add Your Printer**<br><small>Connect your first printer</small>](first-printer.md)

[:material-arrow-up-circle: **Upgrading**<br><small>Upgrade and roll back safely</small>](upgrading.md)

[:material-help-circle: **Troubleshooting**<br><small>Having issues?</small>](../reference/troubleshooting.md)

</div>

> Originally based on [Bambuddy](https://github.com/maziggy/bambuddy) documentation.
