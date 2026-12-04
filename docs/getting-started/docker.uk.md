---
title: Інсталяція Docker
description: Розгорніть BamDude за допомогою Docker однією командою
---

# Інсталяція Docker

Docker -- найпростіший спосіб запустити BamDude. Одна команда -- і готово.

---

## :rocket: Швидкий старт

=== ":material-download: Готовий образ"

    ```bash
    mkdir bamdude && cd bamdude
    curl -O https://raw.githubusercontent.com/kainpl/bamdude/main/docker-compose.yml
    docker compose up -d
    ```

=== ":material-source-branch: Збірка з вихідного коду"

    ```bash
    git clone https://github.com/kainpl/bamdude.git
    cd bamdude
    docker compose up -d --build
    ```

Відкрийте [http://localhost:8000](http://localhost:8000) у браузері.

Образ несе закріплений Node.js, що рендерить мініатюри деталей, (v24.23.0; v22.23.5 на 32-бітному ARM), — тож під час старту нічого не завантажується.

Він несе й CAD-компонент, що створює [мініатюри STEP](../features/file-manager.uk.md#step-thumbnails), — близько 380 МБ. На архітектурі, для якої збірки немає, — 32-бітному ARM — усе інше працює далі: файли STEP лишаються в бібліотеці, просто без мініатюри, а причина каже *компонент STEP недоступний на цьому сервері*. У контейнері нічого ставити руками не треба; див. [Вирішення проблем → Мініатюри STEP](../reference/troubleshooting.uk.md#step-thumbnails).

---

## :material-cog: Конфігурація

### docker-compose.yml (host mode — Linux, рекомендовано)

```yaml
services:
  bamdude:
    image: ghcr.io/kainpl/bamdude:latest
    build: .
    container_name: bamdude
    # Дозволяє bind на привілейовані порти (322 RTSP, 990 FTPS) як non-root.
    cap_add:
      - NET_BIND_SERVICE
    # Тільки Linux — Docker Desktop на macOS / Windows host-mode не підтримує.
    # Там закоментуй цей рядок і використай bridge-mode-блок нижче.
    network_mode: host
    volumes:
      - bamdude_data:/app/data
      - bamdude_logs:/app/logs
      # Опційно: поділ virtual-printer сертів з паралельною натив-інсталяцією.
      #- ./virtual_printer:/app/data/virtual_printer
    environment:
      - TZ=${TZ:-Europe/Kyiv}
      - PORT=${PORT:-8000}
      # Entrypoint виправляє власника томів і запускає BamDude від цього
      # користувача: став UID/GID власника даних на хості (id -u && id -g).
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

Docker Desktop на macOS / Windows не підтримує `network_mode: host`, та й деякі hardened-Linux setups його уникають. У bridge-режимі треба замапити кожен порт, з яким говорить принтер, і кожен порт, який слухає віртуальний принтер. Авто-discovery фізичних принтерів вмирає — додавай по IP вручну з UI.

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
      # FTP passive data: кожен VP отримує 10 портів за своїм id (VP 1 -> 50000-50009, ...).
      # Тут три VP; для більшої кількості — 50000-500N9, для VP у режимі proxy — 50000-50100.
      - "50000-50029:50000-50029"
    volumes:
      - bamdude_data:/app/data
      - bamdude_logs:/app/logs
    environment:
      - TZ=${TZ:-Europe/Kyiv}
      - PORT=${PORT:-8000}
      - PUID=${PUID:-1000}
      - PGID=${PGID:-1000}
      # Обов'язково для FTP PASV за NAT — постав LAN-IP Docker-хоста.
      # Слайсеру це треба, щоб відкрити data-з'єднання.
      - VIRTUAL_PRINTER_PASV_ADDRESS=${VIRTUAL_PRINTER_PASV_ADDRESS:-}
      # Bridge-режим, VP привʼязаний до справжнього принтера: той самий LAN-IP,
      # щоб слайсер знав, куди вантажити.
      - VIRTUAL_PRINTER_ADVERTISE_ADDRESS=${VIRTUAL_PRINTER_ADVERTISE_ADDRESS:-}
    restart: unless-stopped
    stop_grace_period: 60s

volumes:
  bamdude_data:
  bamdude_logs:
```

### Змінні середовища

| Змінна | За замовчуванням | Опис |
|--------|------------------|------|
| `TZ` | `Europe/Kyiv` у штатному compose (`UTC`, якщо не задано) | Ваш часовий пояс (наприклад, `America/New_York`) |
| `HOST` | `0.0.0.0` | Адреса, яку слухає BamDude; `127.0.0.1` робить його доступним лише через реверс-проксі на тому ж хості (host-мережа; `docker-install.sh --bind` записує її в `.env`). З `ports:` (bridge, Docker Desktop) лишайте `0.0.0.0`, а адресу ставте в мапінг: `"127.0.0.1:${PORT:-8000}:8000"`. |
| `PORT` | `8000` | Порт, на якому працює BamDude |
| `DEBUG` | `false` | Лише для розробки: логує кожен SQL-запит і на кожному старті повторно проганяє найновішу міграцію. Ніколи на робочій базі; для докладних логів — `LOG_LEVEL=DEBUG`. |
| `LOG_LEVEL` | `INFO` | Рівень логування: `DEBUG`, `INFO`, `WARNING`, `ERROR` |
| `LOG_TO_FILE` | `true` | Запис логів у `/app/logs/bamdude.log` |
| `DATABASE_URL` | не задано (SQLite) | URL на кшталт `postgresql+asyncpg://user:pass@host:5432/bamdude` — власний сервер; для окремого контейнера PostgreSQL є штатний override `docker-compose.postgres.yml` — зверніть увагу на застереження про host-мережу в [Підтримці PostgreSQL](../features/postgresql.md). `embedded` (PostgreSQL у комплекті з BamDude) у Docker **недоступний**. |
| `TRUSTED_PROXY_IPS` | порожньо | Розділені комою IP реверс-проксі, що довіряються для `X-Forwarded-For` (встановлюйте, коли BamDude стоїть за nginx / Caddy / Traefik) |
| `AUTH_REFRESH_COOKIE_SECURE` | не задано (auto) | Примусово встановити прапорець `Secure` для refresh-cookie. За замовчуванням -- автовизначення зі схеми запиту. |
| `MFA_ENCRYPTION_KEY` | не задано | URL-safe base64 Fernet-ключ для at-rest шифрування TOTP / OIDC секретів. |
| `APP_URL` | `http://localhost:5173` | Публічний базовий URL — використовується в password-reset / MFA листах, OIDC callback-ах і Obico cached-frame URL. Налаштування **Зовнішній URL** (`external_url`) у «Налаштування → Мережа» перебиває цю змінну. |
| `JWT_SECRET_KEY` | автогенерація, зберігається | Не змінюйте на запущеній інсталяції -- це анулює всі видані токени. |
| `PUID` / `PGID` | `1000` / `1000` | UID / GID, від якого працює BamDude. Entrypoint стартує від root, віддає `/app/data` і `/app/logs` цьому користувачу, якщо власник інший, і переходить на нього. |
| `BAMDUDE_COMPOSE_DIR` | не задано | Каталог на хості з вашим `docker-compose.yml` (`- BAMDUDE_COMPOSE_DIR=${PWD}`); тоді **Налаштування → Загальне → Оновлення** починає команди оновлення з `cd` у нього. |
| `VIRTUAL_PRINTER_PASV_ADDRESS` | не задано | Перевизначити FTP-PASV IP, який анонсує віртуальний принтер. Обов'язково в **bridge mode** (LAN-IP Docker-хоста); у host-mode лиши порожнім. |
| `VIRTUAL_PRINTER_ADVERTISE_ADDRESS` | не задано | Адреса, за якою слайсери досягають BamDude; віртуальний принтер, привʼязаний до справжнього, передає її як адресу завантаження. Потрібна в **bridge mode** (LAN-IP Docker-хоста); у host-режимі не задавай. |
| `USE_SYSTEM_TRUST_STORE` | не задано (off) | Opt-in. Постав будь-яке непорожнє значення (напр. `true`), щоб контейнер довіряв самопідписаним сертифікатам, змонтованим у `/usr/local/share/ca-certificates`. Див. [Довіра до самопідписаного сертифіката](#trusting-a-self-signed-certificate) нижче. |

Повний перелік, включно з опціональними інтеграціями, див. у [Інсталяція > Змінні середовища](installation.uk.md#змінні-середовища).

### Довіра до самопідписаного сертифіката { #trusting-a-self-signed-certificate }

Деякі інтеграції живуть на HTTPS-ендпоінтах із **самопідписаними сертифікатами** — найчастіше це локальний Home Assistant, але те саме стосується OIDC-провайдерів чи будь-якого HTTPS-клієнта, з яким говорить BamDude. Замість того, щоб вимикати TLS-перевірку (це ослабило б кожне з'єднання), BamDude може додати твій власний сертифікат(и) у trust store контейнера.

1. Змонтуй host-директорію зі своїми `.crt`-файлами у `/usr/local/share/ca-certificates`
2. Постав `USE_SYSTEM_TRUST_STORE=true`

На старті контейнера entrypoint виконує `update-ca-certificates --fresh` і експортує `SSL_CERT_DIR=/etc/ssl/certs`, тож увесь Python-стек (інтеграція Home Assistant, OIDC, будь-який HTTPS-клієнт) надалі довіряє сертифікату.

```yaml
services:
  bamdude:
    image: ghcr.io/kainpl/bamdude:latest
    container_name: bamdude
    network_mode: host
    volumes:
      - bamdude_data:/app/data
      - bamdude_logs:/app/logs
      # Поклади свій самопідписаний .crt у цю host-директорію.
      - /path/to/certs:/usr/local/share/ca-certificates
    environment:
      - TZ=${TZ:-Europe/Kyiv}
      - USE_SYSTEM_TRUST_STORE=true
    restart: unless-stopped

volumes:
  bamdude_data:
  bamdude_logs:
```

!!! warning "Падає голосно при невірній конфігурації"
    Прапорець **вимкнений за замовчуванням**. Якщо ти його виставив, але **не** змонтував жодного `.crt`-файлу, контейнер виходить з помилкою замість тихого старту — інакше порожній mount виглядав би так, ніби прапорець нічого не зробив. Також entrypoint має стартувати від root: з директивою `user:` (або `docker run --user`) він не зможе писати в системний trust store і вийде з помилкою. `PUID`/`PGID` не заважають — entrypoint оновлює trust store від root і лише потім переходить на цього користувача.

---

## :material-database: Збереження даних

Стандартний compose-файл монтує два named-volumes; третій, опційний bind-mount у ньому закоментований:

| Mount | Тип | Що зберігає |
|---|---|---|
| `bamdude_data:/app/data` | named volume | `bamdude.db` (SQLite), `archive/` (3MF + мініатюри), `library/` (file manager), `certs/` (TLS-матеріал per-VP), uploads, бекапи |
| `bamdude_logs:/app/logs` | named volume | `bamdude.log` -- ротовані логи застосунку |
| `./virtual_printer:/app/data/virtual_printer` | bind-mount, опційний | Сертифікати слайсера per-VP, спільні з паралельною native-інсталяцією на тому ж хості |

Docker Compose v2 додає до named-volumes префікс **імені проєкту** (basename директорії, де лежить compose-файл), тому реальний том на диску -- наприклад `bamdude_bamdude_data`, а не `bamdude_data`. Перерахуй усі через `docker volume ls`.

!!! tip "Резервне копіювання"
    Щоб зробити бекап, скопіюй вміст volumes (або скористайся вбудованою функцією [Резервне копіювання та відновлення](../features/backup.md) у **Settings → Backup**, яка пакує все в один zip). Application-level бекап -- кращий варіант: він зберігає метадані ключа шифрування і стан scheduled-бекапів, які сирий `tar` тома не захоплює.

!!! warning "Перейменування compose-папки = нові порожні volumes"
    Якщо оновлюєшся, перейменувавши `~/bamdude` у `~/bamdude-old` і розпакувавши свіжий checkout на старе місце, Docker Compose створить **свіжий, порожній** `bamdude_bamdude_data`, а реальні дані залишаться в старому `bamdude-old_bamdude_data`. Це найпоширеніша причина "новий контейнер запустився порожнім після оновлення". Див. [Оновлення та міграція → Персистентність даних](upgrading.uk.md#9-data-persistence-new-container-started-empty) -- там розписані всі сценарії і їх фікси (namespacing named-volumes, дрейф bind-mount шляхів, дані лише в container-layer, невідповідність PUID/PGID, випадковий `down -v`, namespacing у GUI-менеджерах).

---

## :material-update: Оновлення

=== ":material-download: Готовий образ"

    ```bash
    docker compose pull && docker compose up -d
    ```

=== ":material-source-branch: Зібраний з вихідного коду"

    ```bash
    cd bamdude && git pull && docker compose build --pull && docker compose up -d
    ```

---

## :material-license: Ліцензії

Образ несе ліцензію BamDude і сторонні ліцензії в `/app`:

```bash
docker exec bamdude cat /app/THIRD_PARTY_NOTICES.txt
```

`/app/THIRD_PARTY_NOTICES.txt` перелічує Python і його пакети, JavaScript-пакети вебінтерфейсу, Node.js, Tailscale, шрифти, ресурси Bambu Studio та OrcaSlicer, повідомлення HMS, рендерер траєкторій, компонент прев'ю STEP і пакети AI-клієнта з текстом кожної ліцензії, а також кожен пакет Debian в образі з версією і вихідним пакетом. Ліцензія кожного пакета Debian лежить у `/usr/share/doc/<пакет>/copyright`; його джерело — вихідний пакет Debian тієї самої версії (sources.debian.org, snapshot.debian.org), а на початку файла є письмова пропозиція надати джерела GPL-частин. **Налаштування → Загальне → Оновлення → Ліцензії** показує ці самі два файли.

---

## :material-server: Розширені налаштування

### Зворотний проксі (Nginx)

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

!!! warning "Підтримка WebSocket"
    Переконайтеся, що ваш зворотний проксі підтримує з'єднання WebSocket -- це необхідно для оновлень стану принтера в реальному часі.

### Мережевий режим Host

Мережевий режим host — звичний вибір для виявлення принтерів та потокового відео з камери на Linux:

```yaml
services:
  bamdude:
    network_mode: host
```

Контейнер у мережі **macvlan** або **ipvlan (L2)** має власну адресу в LAN, тож виявлення принтерів і віртуальний принтер працюють і там, а перевірка підключення це зараховує. **ipvlan у режимі L3** натомість маршрутизує: broadcast і multicast не проходять, тому виявлення принтерів і виявлення віртуального принтера працювати не можуть — перевірка підключення попереджає й радить macvlan або ipvlan L2. Коли тип мережевого інтерфейсу контейнера прочитати не вдається, перевірка повідомляє, що мережевий режим невідомий, а не називає його bridge.

!!! note "macOS / Windows"
    Docker Desktop на macOS / Windows потребує перенаправлення портів замість host-режиму. Скопіюй [bridge-mode compose-блок вище](#bridge-mode) — мапінгу тільки `ports: ["8000:8000"]` достатньо для веб-UI, але це ламає виявлення принтерів, віртуальний принтер і FTP-завантаження архівів. Фізичні принтери додавай по IP вручну з UI.

!!! warning "DEBUG=true на першому boot великої інсталяції"
    `DEBUG=true` змушує BamDude перезапускати останню міграцію на кожному старті. Якщо в тебе тисячі архівів — це означає прохід по всім 3MF на диску перед тим, як API підніметься. Вимикай DEBUG після того, як міграція встояла.

### Сайдкар для сповіщень Signal { #signal-notifications-sidecar }

Провайдер сповіщень **Signal CLI API** говорить із сервером [signal-cli-rest-api](https://github.com/bbernhard/signal-cli-rest-api). Якщо свого ще немає, штатний override `docker-compose.signal.yml` піднімає його поруч із BamDude; `docker-install.sh` пропонує це питанням (або прапорцем `--signal`). Вручну — додай override у `.env`:

```env
COMPOSE_FILE=docker-compose.yml:docker-compose.signal.yml
SIGNAL_API_PORT=8081
```

(Разом із сайдкаром PostgreSQL — перелічи всі три файли.) Далі `docker compose up -d`. Два кроки лишаються за тобою:

1. **Прив'яжи номер.** Відкрий `http://127.0.0.1:8081/v1/qrcodelink?device_name=BamDude` у браузері на сервері (з іншої машини: `ssh -L 8081:127.0.0.1:8081 user@server`, а потім той самий URL на ноутбуці) і відскануй QR-код у Signal → Налаштування → Пов'язані пристрої. Зареєструвати новий номер теж можна, але це SMS/голосова верифікація і зазвичай капча — див. [Сповіщення](../features/notifications.md#signal-cli-api).
2. **Створи провайдера** в Settings → Notifications → Add → Signal CLI API, з прив'язаним номером як відправником і URL під свою платформу:

| Платформа | Signal API URL |
|---|---|
| Linux, host-мережа (типово) | `http://127.0.0.1:8081` |
| Docker Desktop, bridge-мережа | `http://signal-api:8080` |

!!! warning "Лише loopback"
    signal-cli-rest-api не має власної автентифікації — хто дістав порт, той шле з твого номера. Override публікує його лише на `127.0.0.1`; не міняй це на `0.0.0.0`. На Docker Desktop loopback-публікація теж лишається, бо вона потрібна твоєму **браузеру** для сторінки з QR.

Ключі акаунта живуть у томі `bamdude_signal` і **не входять** у бекап BamDude — втратив том, прив'язуєшся заново. Сайдкар запускає signal-cli у режимі `json-rpc` (один довгоживучий демон, близько 160 МБ у пам'яті ще до прив'язки акаунта) і пінований до релізу, а не `latest`, бо оновлення signal-cli може вимагати повторної прив'язки.

---

## :material-help-circle: Вирішення проблем

### Контейнер не запускається

```bash
docker compose logs bamdude
```

### Не вдається підключитися до принтера

```bash
docker compose exec bamdude ping YOUR_PRINTER_IP
```

Якщо використовуєте bridge-режим мережі, спробуйте `network_mode: host` — або мережу macvlan / ipvlan L2, яка теж ставить контейнер у LAN.

---

## :checkered_flag: Наступні кроки

<div class="quick-start" markdown>

[:material-printer-3d: **Додайте принтер**<br><small>Підключіть свій перший принтер</small>](first-printer.uk.md)

[:material-arrow-up-circle: **Оновлення**<br><small>Безпечне оновлення та відкат</small>](upgrading.uk.md)

[:material-help-circle: **Вирішення проблем**<br><small>Виникли проблеми?</small>](../reference/troubleshooting.uk.md)

</div>

> Початково базується на документації [Bambuddy](https://github.com/maziggy/bambuddy).
