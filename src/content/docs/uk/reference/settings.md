---
title: "Reference налаштувань"
description: "Кожен ключ налаштувань — загальні, друк, архів, інвентар, мережа та інтеграції"
---

## Необов’язкове підключення AI-асистента (попередня версія)

[Панель підключення AI-асистента](/uk/addons/ai-assistants/setup/) розташована в Налаштування → API-ключі. `mcp_enabled` за замовчуванням `false`; `mcp_endpoint_url` — збережена оператором канонічна адреса; `mcp_allowed_hosts` і `mcp_allowed_origins` — точні списки дозволів. Ці налаштування не дають ключу доступу MCP й не розширюють прав власника.

Це повний індекс кожного persistent-налаштування, яке експортує BamDude — що робить, дефолт, де в UI. Налаштування живуть у key-value таблиці `settings`; більшість виставлені під **Settings** у бічному меню, але кілька — read-only mirror'и env-змінних (env виграє).

## Як знайти налаштування в застосунку

Сторінка **Налаштування** — це дерево ліворуч і самі налаштування праворуч. Угорі дерева — сторінки (**Загальне**, **Друк**, **Філамент**, **Сповіщення** та інші), а під кожною — її картки; **Автентифікація**, **Філамент** і **Сповіщення** мають ще й підсторінки (наприклад, **Email автентифікація**, **Маркування** чи **Шаблони повідомлень**). Вибір сторінки відкриває її, вибір картки прокручує до неї, а під час прокручування дерево позначає картку, яку ви читаєте. Картки стоять в одну колонку; на моніторі, ширшому за Full HD, колонка займає всю ширину поруч із деревом.

**Пошук у налаштуваннях…** над деревом знаходить налаштування за назвою або описом, мовою інтерфейсу. Кожен збіг показано під його карткою: вибір відкриває сторінку, прокручує до налаштування й на мить його підсвічує, а введені слова позначено й на відкритій сторінці. **Enter** відкриває перший збіг, **Esc** очищає пошук. Адреса може вести одразу до картки, наприклад `/settings?tab=printing#card-queue`. На телефоні дерево згортається в кнопку, яка показує, де ви зараз.

Джерело істини — `backend/app/schemas/settings.py::AppSettings`. Якщо налаштування немає тут, перевіряйте там, перш ніж вважати, що його не існує — дефолти нижче звірені з кодом.

## :material-cog: System / general

| Key | Default | Ефект |
|---|---|---|
| `language` | `en` | Мова системи (**Налаштування → Загальне → Мова системи**): сповіщення, Telegram-бот, email-шаблони й повідомлення сервера, а також інтерфейс у кожному браузері, де людина не вибрала власну мову у меню облікового запису внизу бічної панелі. |
| `time_format` | `system` | `system` (browser locale), `12h` або `24h`. ETA / timestamps у картках, нотифікаціях, листах. |
| `date_format` | `system` | `system` (browser locale), `us` (`MM/DD/YYYY`), `eu` (`DD/MM/YYYY`), `iso` (`YYYY-MM-DD`). Контролює кожну видиму дату. |
| `currency` | `USD` | Код валюти для відображення вартості. |
| `external_url` | пусто | Публічний URL BamDude. Виграє над env-змінною `APP_URL`. Використовується в password-reset / MFA email-посиланнях, OIDC callback construction, Obico cached-frame URL (якщо не задано `obico_snapshot_base_url`) і посиланнях на фото у сповіщеннях. Постав, коли BamDude за reverse proxy. |
| `default_printer_id` | не задано | Приймається й зберігається заради сумісності API; ніхто його не читає, контролу на сторінці налаштувань немає. |
| `default_sidebar_order` | пусто | Admin-задано дефолтне впорядкування sidebar — JSON `{"order": [...ids]}` або JSON-масив. Пусто = вбудоване впорядкування. |
| `check_updates` | `true` | Періодично перевіряти release-feed BamDude на нові версії. |
| `check_printer_firmware` | `true` | Картки принтерів перевіряють у Bambu Lab оновлення прошивки. Вимкнено: картки не роблять автоматичних перевірок, а сервер не звертається до Bambu Lab заради перевірки для картки; сторінка Firmware і завантаження, яке ви запускаєте самі, працюють далі. |
| `include_beta_updates` | `false` | Показувати beta-релізи в update-banner поряд зі stable. |

## :material-palette: Тема

| Key | Default | Ефект |
|---|---|---|
| `dark_style` | `classic` | `classic`, `glow` або `vibrant`. |
| `dark_background` | `neutral` | `neutral`, `warm`, `cool`, `oled`, `slate` або `forest`. |
| `dark_accent` | `green` | `green`, `teal`, `blue`, `orange`, `purple` або `red`. |
| `light_style` | `classic` | `classic`, `glow` або `vibrant`. |
| `light_background` | `neutral` | `neutral`, `warm` або `cool`. |
| `light_accent` | `green` | Ті ж опції, що в `dark_accent`. |

## :material-archive: Print archive

| Key | Default | Ефект |
|---|---|---|
| `archive_3mf_retention_enabled` | `false` | Увімкнути нічне auto-cleanup `.3mf` файлів, що не друкувались N днів. Метадані + thumbnails лишаються; видаляється тільки `.3mf`. |
| `archive_3mf_retention_days` | `30` | Те N. Мінімум 1. |
| `save_thumbnails` | `true` | Приймається й зберігається заради сумісності API; ніхто його не читає (прев'ю витягуються завжди), контролу на сторінці налаштувань немає. |
| `capture_finish_photo` | `true` | Робити фото на завершенні друку з камери і прикріплювати до `print_complete`-нотифікацій. |
| `library_disk_warning_gb` | `5.0` | Показувати banner-warning, коли вільне місце на data-партиції менше за цей поріг. |

## :material-wrench: Обслуговування

| Key | Default | Ефект |
|---|---|---|
| `maintenance_confirm_reset` | `true` | Скидання обслуговування спершу питає підтвердження і необовʼязковий коментар. Вимкнено — **Скинути** скидає завдання одразу, а запис в історії без коментаря. Задається в **Налаштування → Обслуговування**. |
| `extended_maintenance_enabled` | `false` | **Розширене обслуговування**: [журнал простоїв](/uk/features/downtime/) і [склад запчастин](/uk/features/spare-parts/) під **Обслуговуванням** у меню, з його додатками та їхнім [зносом у собівартості друків](/uk/features/spare-parts/#depreciation). Вимкнено — обидві сторінки сховано, і жоден запис не відкривається; той, що лишився відкритим, усе одно закривається, коли його принтер знову друкує, а те, що є в журналі, лишається. Задається в **Налаштування → Обслуговування**. |

## :material-clock-outline: Print queue & dispatch

| Key | Default | Ефект |
|---|---|---|
| `queue_drying_enabled` | `false` | Дозволити auto-drying між queue-items, коли пластик наступного друку це потребує. |
| `queue_drying_block` | `false` | Тримати чергу принтера, поки цикл сушіння справді триває. Не заважає циклу перед завданням, яке ще не може стартувати; AutoQueue віддає перевагу такому самому придатному принтеру без утримання. |
| `auto_drying_sustained_minutes` | `15` | Скільки хвилин AMS має показувати вологість вище порога, перш ніж автосушіння почне цикл, якого не чекає заплановане завдання; `0` — старт за першим показом. Див. [AMS і вологість](/uk/features/ams/). |
| `ambient_drying_enabled` | `false` | Auto-сушити AMS-філамент на idle-принтерах, коли humidity вище порогу — незалежно від стану черги. |
| `print_drying_enabled` | `false` | Дозволити auto-drying стріляти й на принтері, який зараз **друкує**, коли його модель + firmware підтримують concurrent drying (H2D 01.03.00.00+, H2C/H2S/P2S/H2D Pro 01.02.00.00+, X2D/A2L 01.01.00.00+, X1C 01.11.02.00+). Температура сушіння під час друку капається на 5 °C нижче idle-пресету (floor 40 °C). Див. [AMS та вологість](/uk/features/ams/). |
| `drying_presets` | пусто | JSON-об'єкт пресетів сушіння per-філамент: запасний варіант для котушки без налаштувань сушки Bambu Studio чи мітки, що їх несе. Пусто = вбудовані дефолти. |
| `stagger_enabled` | `false` | Увімкнути [staggered start](/uk/features/staggered-start/) — обмежити одночасне нагрівання столів на фермі, щоб уникнути просадок мережі. |
| `stagger_concurrent` | `2` | Найбільша сума навантажень принтерів, що гріються одночасно; поки всі навантаження 1 — кількість принтерів. Після ввімкнення розбиття — типове число для кожної групи. 1–100 000. |
| `stagger_default_load` | `1` | [Навантаження](/uk/features/staggered-start/#printer-loads) принтера, чия модель не має власного числа. 1–100 000. |
| `stagger_model_loads` | `{}` | JSON-об'єкт навантажень за моделями, `{"H2D": 4, "X1C": 2}`. Власне **Навантаження поетапного запуску** принтера має перевагу. |
| `stagger_interval_minutes` | `5` | Скільки ще хвилин слот тримається після того, як стіл досяг цілі, або після старту. `0` при вимкненому `stagger_wait_for_bed` звільняє слот, щойно почався друк. |
| `stagger_wait_for_bed` | `true` | Інтервал починається, коли стіл досяг target-temp ±1 °C. Якщо вимкнено, починається зі стартом друку. |
| `stagger_strict_for_direct_dispatch` | `false` | Print Now і Re-print отримують відмову, поки в stagger-групі принтера немає для нього місця, замість чекати. Друки з черги завжди чекають. |
| `per_printer_mapping_expanded` | `false` | Розгортати секцію custom filament mapping у print-modal за замовчуванням. |
| `queue_shortest_first` | `false` | **Спершу коротші друки** для авточерги: коротші друки стартують першими, а завдання, яке раз обійшли, наступного проходу йде першим, тож ніщо не голодує. Перемикається кнопкою **SJF** на сторінці Черги. Див. [Shortest job first](/uk/features/print-queue/#shortest-job-first). |
| `queue_group_batches` | `true` | **Групувати пачки**: копії одного завдання, що стоять поруч у черзі, — одна група, яка рухається цілою. Вимкнене: кожна копія — окремий рядок і рухається сама. Черга завжди друкує за своїм порядком. Див. [Групування, згортання і переупорядкування батчів](/uk/features/print-queue/#групування-згортання-і-переупорядкування-батчів). |
| `queue_loaded_filament_first` | `false` | **Спершу із завантаженим філаментом**: завдання черги принтера, що чекає на філамент — його немає в принтері або на котушці замало за вагою з інвентаря, — пропускає вперед завдання за собою, доки не вийде його макс. очікування. Вимкнене: черга чекає на нього, а замала котушка лише попереджає. Див. [Спершу із завантаженим філаментом](/uk/features/print-queue/#loaded-filament-first). |
| `queue_max_wait_hours` | `48` | **Макс. очікування (год)** для «Спершу із завантаженим філаментом», 1–8760: після нього завдання, що чекає, має пріоритет, і черга знову чекає на нього. Порожньо (`null`): без обмеження. |
| `filament_override_inventory` | `false` | **Кольори інвентарю в перевизначенні філаменту**: перевизначення філаменту в авточерзі показує поруч із завантаженими кольори вбудованого інвентарю з їхнім запасом, а завдання в очікуванні називає колір, якого в інвентарі немає; може надсилатися **Філаменту немає на складі**. У режимі Spoolman не пропонується. Див. [Підібрати філамент каналу](/uk/features/auto-queue/#підібрати-філамент-каналу). |
| `queue_reread_unidentified_spools` | `false` | **Читати нові котушки AMS перед завданням**: перш ніж завдання, що чекає, зіставиться з вільним принтером, його AMS читає котушки, які тримає, але не прочитала, — вставлені під час друку; завдання тим часом чекає, до двох хвилин. Див. [Читати нові котушки AMS перед завданням](/uk/features/print-queue/#read-new-ams-spools). |
| `auto_queue_compatible_models` | `false` | Дозволити Auto Queue вибрати сумісний за Bambu Studio принтер, коли точна модель не готова. Ручний вибір сумісної цілі доступний і без цього. |
| `model_dispatch_order` | `fewest_hours` | Котрий принтер отримає роботу AutoQueue серед однаково придатних: `fewest_hours`, `most_hours`, `least_recently_used` (найдовше простоює) або `priority` (*Пріоритет для робіт авточерги* кожного принтера, спершу найменший, порожній — останнім). Див. [Котрий принтер отримає завдання](/uk/features/auto-queue/#printer-order). |

## :material-printer-3d: Віртуальний принтер

| Key | Default | Ефект |
|---|---|---|
| `virtual_printer_enabled` | `false` | Master-toggle для [фічі віртуального принтера](/uk/features/virtual-printer/). Per-VP рядки живуть у таблиці `virtual_printers`. |
| `virtual_printer_access_code` | пусто | 8-символьний код, яким мають автентифікуватися слайсери до будь-якого VP. Per-VP override живе на рядку `virtual_printers`. |
| `virtual_printer_mode` | `file_manager` | Default-режим для нових VP-рядків: `file_manager`, `print_queue` або `proxy`. Див. [Режими VP](/uk/features/virtual-printer/#modes). |
| `virtual_printer_connect_instructions` | пусто | Markdown до 4000 символів, який кожна людина бачить угорі сторінки **Підключити слайсер** — скажімо, *спершу підключіться до VPN*. Задається в **Налаштування → Віртуальний принтер → Підключити слайсер**. Див. [Особисті коди доступу](/uk/features/virtual-printer/#personal-access-codes). |
| `preferred_slicer` | `bambu_studio` | `bambu_studio` або `orcaslicer`. Який слайсер пропонувати у workflows, що лінкають назовні. |

## :material-content-cut: Slicer API

| Ключ | Типово | Ефект |
|---|---|---|
| `use_slicer_api` | `false` | Головний перемикач [серверного слайсингу](/uk/features/slicer-api/). Вимкнено — кнопку Slice замінює «відкрити у своєму десктопному слайсері». |
| `slicer_source_orcaslicer`, `slicer_source_bambu_studio` | `sidecar` | Де працює кожен слайсер: `sidecar` (контейнер за адресою нижче) чи `installed` (програма на комп'ютері з Windows, де працює сам BamDude). Див. [Де працює слайсер](/uk/features/slicer-api/#where-it-runs). |
| `orcaslicer_api_url` | порожньо | URL sidecar'а OrcaSlicer. Порожнє падає на env-змінну `SLICER_API_URL` (`http://localhost:3003`). Перевіряється при збереженні — див. нижче. |
| `bambu_studio_api_url` | порожньо | URL sidecar'а BambuStudio. Порожнє падає на `BAMBU_STUDIO_API_URL` (`http://localhost:3001`). Перевіряється при збереженні. |
| `slicer_stall_timeout_minutes` | `15` | Хвилин чекати **без жодного прогресу** від слайсера (діапазон 1–240). Годинник скидається на кожному оновленні прогресу, тож важка модель, яка звітує, дорізається до кінця. Слайсер, який не звітує про прогрес, – встановлений на Windows або старий сайдкар – має стільки на всю нарізку. |

:::caution[Адреси, які ти вводиш, перевіряються]
Обидва URL слайсерів, URL Home Assistant і ендпоінт детекції Obico перевіряються
перед збереженням. Помилкове чи вороже значення могло б спрямувати BamDude туди,
куди він ніколи не має ходити, — насамперед на **адресу метаданих хмари**, а це
стандартний спосіб вичитати креденшели із сервера.

Адреси у власній машині чи домашній мережі лишаються дозволеними, бо саме там ці
сервіси зазвичай і живуть. Відхиляється: не-веб адреса, адреса, записана простим
числом, мультикастова адреса й ендпоінти метаданих хмари. Адреса issuer'а
єдиного входу, яка має бути досяжною з публічного інтернету, перевіряється
суворішим правилом, яким і мала перевірятися завжди.
:::

## :material-package-variant: Inventory & filament

| Key | Default | Ефект |
|---|---|---|
| `low_stock_threshold` | `20.0` | % залишку котушки, при якому стріляє `filament_low`. Діапазон 0.1 – 99.9. |
| `runout_zero_point_enabled` | `true` | Закривати котушку рівно на вазі етикетки, коли принтер однозначно повідомляє про runout. |
| `runout_archive_spool_enabled` | `false` | Архівувати котушку після закриття однозначного runout і переходу на резервну або замінну; вбудований інвентар і Spoolman. Потребує закриття runout. |
| `ams_sync_bidirectional` | `true` | Дозволити показанням AMS на простої коригувати вагу Bambu-тегованої котушки і вниз (значення має повторитися у двох звітах з інтервалом у хвилину). |
| `runout_purge_grams` | `0` | Грами на резервну котушку за продувку при автоперемиканні AMS. 0 — вимкнено. |
| `usage_events_retention_hours` | `72` | Скільки годин тримати журнал usage-подій завершеного друку (таймлайн runout/лотків) для розбору. |
| `disable_filament_warnings` | `false` | Master mute для low / out-of-filament алертів. |
| `prefer_lowest_filament` | `true` | Після сумісності й переваги точного кольору авто-призначення віддає перевагу джерелу з найменшим залишком. Відстежувані AMS-котушки використовують грами, джерела лише з прошивкою — відсоток в окремому рівні. Серед принтерів AutoQueue з однаковим місцем у [порядку вибору](/uk/features/auto-queue/#printer-order) перевагу має менший відомий середній відсоток залишку. |
| `default_filament_cost` | `25.0` | Per-kg fallback-ціна, коли поле `cost` котушки не задано. |
| `auto_add_unknown_rfid` | `true` | Авто-додавати котушку в інвентар, коли AMS читає невідомий RFID-тег. Off → замість тихого створення показується картка підтвердження (матеріал / колір префілені). Коли мітку могли б нести кілька котушок без мітки, і одну з них уже використовували, BamDude питає, яка це, хоч би що тут стояло, — див. [Яка котушка несе цю мітку](/uk/features/inventory/#which-spool-carries-this-tag). |
| `device_labels_enabled` | `false` | **Друкувати етикетки на принтерах етикеток** (*Налаштування → Філамент → Маркування → Принтери етикеток*): наліпки котушок і замовлень ідуть прямо на Brother QL у вашій мережі або на принтер, під'єднаний до комп'ютера з BamDude Bridge. Вимкнено — жодну етикетку не можна надіслати на принтер етикеток, і картка їх не показує. Див. [Принтер етикеток у вашій мережі](/uk/features/labels/#a-label-printer-on-your-network). |
| `ams_humidity_good` | `40` | Зелена-зона humidity-поріг (%) на AMS-картках (≤ це значення). |
| `ams_humidity_fair` | `60` | Жовта-зона humidity (≤ це значення). Вище — червоне. |
| `ams_humidity_thresholds` | пусто | JSON-мапа per-filament-type порогів вологості для auto-drying + алармів — `{"default": int, "PLA": int, "ASA": int, …}`. Пусто = fallback на `ams_humidity_fair` для всіх типів. Multi-material AMS резолвиться до найсуворішого (найнижчого) серед завантажених котушок. |
| `ams_temp_good` | `28.0` | Зелена-зона temp-поріг (°C) на AMS-картках. |
| `ams_temp_fair` | `35.0` | Жовта-зона temp. Вище — червоне. |
| `ams_temp_alarm` | не задано | Температура (°C), вище якої надсилається тривога температури AMS. Не задано (або 0 і менше) — діє `ams_temp_fair`. Поки AMS сушить або остигає після сушіння, тривога не надсилається. |
| `ams_history_retention_days` | `30` | Скільки днів історії AMS тримати до prune. Мінімум 1; 0 відхиляється. |
| `inbox_retention_days` | `30` | Скільки днів історії центру сповіщень зберігається в кожного користувача. Діапазон 1-365. Прибирається раз на добу, незалежно від прочитаності. |
| `log_retention_days` | `7` | Ліміт зберігання добових архівів `bamdude-YYYY-MM-DD.log`. Діапазон 1–365. Зайві архіви видаляються під час наступної успішної ротації. Див. [System info → Ротація логів](/uk/features/system-info/#ротація-retention-логів). |
| `bed_cooled_threshold` | `35.0` | Температура столу (°C), при якій стріляє нотифікація `bed_cooled`. |
| `pause_warning_minutes` | `5` | **Випередження попередження про паузу** (Налаштування → Друк): за скільки хвилин до паузи, доданої у слайсері, надсилається подія [Наближається пауза](/uk/features/notifications/#pause-coming-up). Діапазон 0–120; `0` вимикає подію. Без оцінки часу подія надсилається, коли друк доходить до шару перед паузою. |
| `outcome_reminder_after_minutes` | `60` | **Нагадування про неперевірений результат** (Налаштування → Друк): скільки хвилин завершений друк може лишатися [неперевіреним](/uk/features/archiving/#checking-a-prints-result), перш ніж надійде подія [Результат не перевірено](/uk/features/notifications/#result-not-checked) — один раз на друк. Діапазон 5–10080 (тиждень). |
| `plug_stall_reminder_hours` | `24` | **Повторювати попередження про завислу розетку кожні** (Налаштування → Розумні розетки): через скільки годин повторюється [попередження про завислий лічильник](/uk/features/energy/), поки лічильник енергії розетки стоїть. `0` — одне попередження на епізод. Діапазон 0–720. |

## :material-bolt: Energy & cost

| Key | Default | Ефект |
|---|---|---|
| `energy_cost_per_kwh` | `0.15` | Поточна ціна електроенергії за кВт·год: фіксована, яку ви ввели, або — якщо джерелом є сенсор Home Assistant — остання зчитана з нього. Кожна зміна зберігається в історії ціни разом зі своїм часом, а енергія рахується за ціною, що діяла на час її споживання; зміна ціни минулого не перераховує. Від'ємна ціна рахується як 0. Поки джерело — `homeassistant`, у налаштуваннях її вручну не задати; `POST /settings/electricity-price` приймається й далі. Див. [Облік енергії → Калькуляція cost](/uk/features/energy/#калькуляція-cost). |
| `energy_price_source` | `fixed` | **Джерело ціни електроенергії** (Налаштування → Друк → Відстеження витрат). `fixed` — ціну вводять вручну. `homeassistant` — ціна раз на годину зчитується із сенсора, вказаного в `energy_price_ha_entity`; якщо зчитати сенсор не вдалося, діє остання ціна. Перемикання на `homeassistant` спершу зчитує сенсор і відхиляється, якщо це не вдалося. |
| `energy_price_ha_entity` | *(порожньо)* | **Сенсор ціни**: сутність Home Assistant, значенням якої є ціна електроенергії, — ідентифікатор сутності `sensor.*`, `input_number.*` або `number.*`. Ціну за МВт·год чи за Вт·год буде перераховано в ціну за кВт·год за одиницею виміру сутності; від'ємна ціна рахується як 0. Діє лише тоді, коли `energy_price_source` — `homeassistant`; потрібне підключення до Home Assistant. |

## :lucide-spool: Spoolman

| Key | Default | Ефект |
|---|---|---|
| `spoolman_enabled` | `false` | Увімкнути [Spoolman two-way sync](/uk/features/spoolman/). |
| `spoolman_url` | пусто | URL Spoolman-сервера (наприклад `http://localhost:7912`). Зберігається кнопкою **Зберегти адресу** після підтвердження, ніколи автоматично: нова непорожня адреса знімає всі призначення слотів і K-зв’язки Spoolman ([Підключення](/uk/features/spoolman/#spoolman-connecting)). |
| `spoolman_sync_mode` | `auto` | `auto` синкає одразу на кожну зміну; `manual` чекає кнопки. |
| `spoolman_disable_weight_sync` | `false` | Не пушити BamDude-tracked usage назад у Spoolman — оновлювати лише локацію. |
| `spoolman_report_partial_usage` | `true` | Звітувати оцінену витрату на failed / cancelled друках за progress-у шарів. |
| `spool_sort_order` | порожньо | Рівні сортування (поле й напрям) для діалогу призначення слота і сторінки «Філамент», поки не обрано колонку. Порожнє значення лишає вбудований порядок. Див. [Порядок котушок](/uk/features/inventory/#spool-order). |
| `spool_display_template` | `{brand} {material} {subtype} {color_name}` | Шаблон синтезованого display-name котушки. Placeholder-и: `{brand}`, `{material}`, `{subtype}`, `{color_name}`, `{color_hex}`, `{slicer_filament_name}`, `{note}`, `{label_weight_g}`, `{label_weight_kg}`, `{remaining_g}`, `{remaining_kg}`, `{remaining_pct}`, `{cost_per_kg}`. Невідомі placeholder-и лишаються як є — щоб одруки виплили. |

## :material-network: Мережа / зв'язок

| Key | Default | Ефект |
|---|---|---|
| `mqtt_enabled` | `false` | Увімкнути [MQTT publishing](/uk/features/mqtt/) — републікувати стан принтерів у зовнішній MQTT-брокер. |
| `mqtt_broker` | пусто | Hostname або IP брокера. |
| `mqtt_port` | `1883` | Порт брокера. TLS-деплої зазвичай використовують `8883`. |
| `mqtt_username` / `mqtt_password` | пусто | Auth брокера. Пароль шифрується at-rest. |
| `mqtt_use_tls` | `false` | TLS для з'єднання з MQTT-брокером. |
| `mqtt_tls_verify` | `false` | Коли TLS увімкнено — звіряти сертифікат та ім'я хоста брокера з довіреними центрами системи й не підключатися, якщо перевірка не пройшла. Вимкнено — приймається будь-який сертифікат (самопідписаний брокер працює). |
| `mqtt_topic_prefix` | `bamdude` | Prefix для всіх республікованих топіків. Інсталяція, що його ніколи не задавала, раніше публікувала під `bambuddy/` — виставте `bambuddy`, щоб лишити ті топіки. |
| `mqtt_ha_discovery_enabled` | `false` | Публікувати конфіги [виявлення в Home Assistant](/uk/features/mqtt/#home-assistant-discovery), щоб принтери й модулі AMS з'являлися в Home Assistant як пристрої. Лише адміністратори. |
| `mqtt_ha_discovery_prefix` | `homeassistant` | Префікс виявлення Home Assistant. Без `+` і `#`; поки виявлення ввімкнене, має відрізнятися від `mqtt_topic_prefix`. Лише адміністратори; відновлення з Git лишає значення цієї інсталяції. |
| `panda_breath_enabled` | `false` | Стежити за обігрівачами [BIQU Panda Breath](/uk/features/mqtt/#panda-breath) на MQTT-брокері й показувати кожен на картці його принтера. Діє лише з `mqtt_enabled`; зберігається разом із підключенням MQTT. Лише адміністратори. |
| `ftp_retry_enabled` | `true` | Перевикачувати FTP 3MF, коли принтер був недосяжний на старті. Див. [Print Archive](/uk/features/archiving/). |
| `ftp_retry_count` | `3` | Максимум retry на цикл (1–10). |
| `ftp_retry_delay` | `2` | Секунди між retry (1–30). |
| `ftp_timeout` | `30` | Скільки секунд одна FTP-операція може простояти без даних (10–300). Обмежує **застряглу** передачу, а не повільну -- завантаженню 3MF, яке продовжує йти, дадуть докачатись, скільки б воно не тривало. Див. [Архів друку](/uk/features/archiving/#відновлення-завантаження-3mf). |

## :material-camera: Камера

| Key | Default | Ефект |
|---|---|---|
| `camera_view_mode` | `window` | Типовий режим для браузера, який ще не обрав його на кнопці камери принтера (кожен браузер пам'ятає свій вибір): `window` відкриває камери в новому вікні браузера; `embedded` показує overlay на дашборді. |

## :material-bell: Telegram & нотифікації

| Key | Default | Ефект |
|---|---|---|
| `telegram_registration_open` | `false` | Коли `true`, невідомі Telegram-чати авто-реєструються з `is_active=False, group_id=NULL` (pending admin activation). Коли `false`, невідомі чати відхиляються одразу. Окремого "approval"-режиму немає — auto-register-then-activate flow робить саме `true`. |
| `user_notifications_enabled` | `true` | Увімкнути per-user email-нотифікації для друків, які користувач власник (потрібен Advanced Authentication). |
| `notification_submitter_email_enabled` | `false` | Заповнювати `{submitted_by_email}` у сповіщеннях про друк email-ом відправника. Лише адміністратори; відновлення з Git його не вмикає. Див. [Хто надіслав завдання](/uk/features/notifications/#submitter-email). |

## :material-puzzle: Інтеграції

### Home Assistant

| Key | Default | Ефект |
|---|---|---|
| `ha_enabled` | `false` | Увімкнути інтеграцію Home Assistant: розетки, датчики, датчик ціни електроенергії та сповіщення через Home Assistant. Вимкнено – нічого з цього не працює. Якщо в середовищі задано і `HA_URL`, і `HA_TOKEN`, інтеграція увімкнена. |
| `ha_url` / `ha_token` | пусто | URL HA-інстансу + long-lived token. Шифрується at-rest. Env-змінні `HA_URL` / `HA_TOKEN` перебивають їх і блокують read-only в UI, коли задані обидві. |

### LDAP

| Key | Default | Ефект |
|---|---|---|
| `ldap_enabled` | `false` | Увімкнути LDAP-автентифікацію. Див. [Автентифікація](/uk/features/authentication/). |
| `ldap_server_url` | пусто | URL LDAP-сервера (наприклад `ldap://ldap.example.com:389`). |
| `ldap_security` | `starttls` | `starttls` або `ldaps`. |
| `ldap_bind_dn` | пусто | Bind DN для пошуку (наприклад `cn=admin,dc=example,dc=com`). |
| `ldap_bind_password` | пусто | Шифрований bind-пароль. |
| `ldap_search_base` | пусто | Search base DN (наприклад `ou=users,dc=example,dc=com`). |
| `ldap_user_filter` | `(sAMAccountName={username})` | LDAP user-search filter. `{username}` замінюється логіном. Дефолт — Active Directory; для OpenLDAP перемкніть на `(uid={username})`. |
| `ldap_group_mapping` | пусто | JSON-об'єкт мапінгу LDAP-груп на BamDude-групи. Пусто = без group sync. |
| `ldap_auto_provision` | `false` | Auto-створювати BamDude-користувача на першому успішному LDAP bind. |
| `ldap_default_group` | пусто | Fallback BamDude-група, коли LDAP-користувач не має жодної мапнутої групи. Пусто = без fallback (логін падає). |

### Prometheus

| Key | Default | Ефект |
|---|---|---|
| `prometheus_enabled` | `false` | Увімкнути [`/metrics` endpoint](/uk/features/prometheus/). |
| `prometheus_token` | пусто | Bearer-token, потрібний на metrics-endpoint. Обов’язковий після увімкнення; стара порожня конфігурація повертає 503. |

### Zigbee-датчики

| Key | Default | Ефект |
|---|---|---|
| `zigbee_sensor_poll_seconds` | `30` | Каденс опитування Zigbee-датчиків від мережі (з джитером, як у полера розеток). Батарейні датчики не опитуються ніколи — вони сплять. |
| `zigbee_sensor_reporting` | пусто | JSON per-measurement дефолтів звітування (`{"temperature": {"min_interval": …, "max_interval": …, "reportable_change": …}, …}`) для пристроїв без власного override. Пусто чи відсутнє поле = дефолти реєстру. |
| `zigbee_sensor_stale_multiplier` | `2` | Показ reporting-датчика, старший за це кратне його `max_interval`, вважається застарілим («датчик замовк»). Per-device override виграє; полюваних пристроїв не стосується (фіксовані 120 с). |

### 3D Filament Profiles

Ключа налаштувань не має: кожен підключає власний обліковий запис на картці **3D Filament Profiles** у *Налаштування → Філамент* — див. [3D Filament Profiles](/uk/features/inventory/#3d-filament-profiles). Куди звертається BamDude, вирішують дві змінні середовища:

| Змінна | Типово | Дія |
|---|---|---|
| `THREEDFP_BASE_URL` | `https://3dfilamentprofiles.com/api/v1` | API 3D Filament Profiles. Підключення належить адресі, що його видала, і нікуди більше не надсилається: після її зміни всі підключаються знову. |
| `THREEDFP_CLIENT_ID` | `bamdude` | Клієнт, яким називає себе вхід за кодом пристрою. |

### Kotushkin

Ключа налаштувань не має: адміністратор підключає установку на картці **Kotushkin – ціни на філамент** у *Налаштування → Філамент* – див. [Kotushkin](/uk/features/inventory/#kotushkin). Куди звертається BamDude, вирішує одна змінна середовища:

| Змінна | Типово | Дія |
|---|---|---|
| `KOTUSHKIN_API_BASE` | `https://kotushkin.com` | Сайт і API Kotushkin. Підключення належить адресі, що його видала, і нікуди більше не надсилається: після її зміни адміністратор підключає установку знову. |

### ДрукАрмія

Ключа налаштувань не має: кожен підключає власний акаунт на картці **ДрукАрмія** у *Налаштування → Мережа* і там же вибирає, [куди лягають файли взятих ним запитів](/uk/features/drukarmy/#files), – див. [ДрукАрмія](/uk/features/drukarmy/).

Після повного відновлення з копії та сама картка показує тому, хто може змінювати налаштування, кнопку **Продовжити звірку**: доки її не натиснуто, BamDude сам нічого в ДрукАрмії не питає – див. [Після відновлення з резервної копії](/uk/features/drukarmy/#after-a-restore).

### Manyfold

Зʼєднання з бібліотекою [Manyfold](/uk/features/manyfold/) на власному сервері. Редагується на окремій картці в *Settings → Network*, лише адміністратором, і зберігається кнопкою **Save connection** — не разом з рештою налаштувань.

| Ключ | Типово | Дія |
|---|---|---|
| `manyfold_enabled` | `false` | **Use Manyfold** — вмикає вкладку Manyfold на сторінці *Бібліотеки моделей*. Потребує трьох значень нижче. |
| `manyfold_url` | порожньо | **Manyfold URL** — `http://` або `https://`, адреса у власній мережі підходить. |
| `manyfold_client_id` | порожньо | **Client ID** OAuth-застосунку, створеного в Manyfold з областями `public` і `read`. |
| `manyfold_client_secret` | порожньо | **Client secret** цього застосунку. Після збереження більше не показується, не потрапляє в Git-бекапи й запитується знову, коли змінюється адреса чи client ID. |

## :material-robot-confused: Obico AI

Контекст на кожне — на сторінці [AI-детекція фейлів Obico](/uk/features/obico/).

| Key | Default | Ефект |
|---|---|---|
| `obico_enabled` | `false` | Master-toggle. Увімкнення вимикає `octoeverywhere_enabled`. |
| `obico_ml_url` | пусто | URL ML API (наприклад `http://192.168.1.10:3333`). |
| `obico_snapshot_base_url` | пусто | **Адреса BamDude для ML API (необов’язково)** — адреса, з якої ML API забирає кадри камери: адреса BamDude в локальній мережі або ім’я його сервісу Docker (наприклад `http://bamdude:8000`). Повна адреса з `http://` або `https://`, без логіна й пароля, параметрів запиту та фрагмента. Пусто = береться `external_url`. Стосується лише кадрів. Лише для адміністраторів; зберігається кнопкою **Зберегти підключення**. |
| `obico_sensitivity` | `medium` | `low`, `medium` або `high`. Зсуває пороги Low / High, а з ними й рівень паузи (1,75 × High). |
| `obico_action` | `notify` | `notify`, `pause` або `pause_and_off`. Сповіщення надсилається один раз за друк на рівні сповіщення, хай яка дія; `pause` і `pause_and_off` спрацьовують на сильнішому рівні паузи, теж один раз за друк. |
| `obico_poll_interval` | `10` | Секунди між detection-перевірками під час друку. Діапазон 5 – 120. |
| `obico_enabled_printers` | пусто | JSON-масив printer-ID, на яких детекція активна. Пусто = всі підключені принтери. Видалений принтер зі списку прибирається. |

## :material-robot-confused: OctoEverywhere AI

Див. [Виявлення збоїв друку OctoEverywhere](/uk/features/octoeverywhere/).

| Key | Default | Ефект |
|---|---|---|
| `octoeverywhere_enabled` | `false` | Master-toggle. Лише для адміністраторів. Увімкнення вимикає `obico_enabled`; збереження, що вмикає обидва, відхиляється. Повне відновлення його вимикає; відновлення з Git ніколи його не записує. |
| `octoeverywhere_api_key` | пусто | **Ключ API Gadget**. Лише для запису; лише для адміністраторів; зберігається кнопкою **Зберегти ключ**. Надсилається лише в OctoEverywhere. Відновлення з Git ніколи його не відновлює. |
| `octoeverywhere_confidence` | `medium` | `lowest`, `low`, `medium`, `high` або `highest` — наскільки впевненою має бути модель, щоб порадити попередження чи паузу. |
| `octoeverywhere_action` | `notify` | `notify`, `pause` або `pause_and_off`. Порада попередити надсилає сповіщення; `pause` і `pause_and_off` виконуються за порадою OctoEverywhere поставити паузу, один раз за друк. |
| `octoeverywhere_poll_interval` | `20` | Секунди між перевірками кожного принтера, що друкує. Діапазон 5 – 30; OctoEverywhere може попросити довшу паузу. |
| `octoeverywhere_enabled_printers` | пусто | JSON-масив printer-ID, на яких детекція активна. Пусто = всі підключені принтери. Видалений принтер зі списку прибирається. |

## :material-content-save: Локальні бекапи

| Key | Default | Ефект |
|---|---|---|
| `local_backup_enabled` | `false` | Увімкнути scheduled local backup-и. |
| `local_backup_schedule` | `daily` | `hourly`, `daily` або `weekly`. |
| `local_backup_time` | `03:00` | Час доби для daily / weekly бекапів (HH:MM, 24-годинний). |
| `local_backup_retention` | `5` | Скільки backup-файлів тримати (1–100). |
| `local_backup_path` | пусто | Каталог для виходу бекапів. Пусто = `DATA_DIR/backups`. |

## :material-account-key: Auth (переважно env-driven)

Кілька auth-налаштувань *редагуються* з UI (**Settings → Users**):

| Key | Default | Ефект |
|---|---|---|
| `session_max_hours` | `720` | Адмін-стеля на час життя сесії (TTL refresh-токена), у годинах. Діапазон 1–720; дефолт 720 год (30 днів) зберігає remember-me. Застосовується до існуючих сесій при їх наступному refresh. Виставляється через картку Session Policy. Див. [Автентифікація](/uk/features/authentication/). |
| `local_login_enabled` | `true` | Дозволити логін username + password на `/auth/login`. Вимкни, коли має бути придатний лише SSO (guarded: потрібен ≥ 1 увімкнений OIDC-провайдер і твій власний акаунт, злінкований з OIDC). Env `BAMDUDE_LOCAL_LOGIN=true` обходить це на рівні route для recovery. |

Решта — read-only mirror'и env-змінних; задавай їх через змінні середовища. Деталі env — на [сторінці інсталяції](/uk/getting-started/installation/).

| Setting | Source | Ефект |
|---|---|---|
| Setup gate active | таблиця `users` | Опускається автоматом, коли створений перший адмін. CLI `reset_admin` чистить його для recovery. |
| JWT signing key | env `JWT_SECRET_KEY` або файл `data/.jwt_secret` | Auto-generated на першому boot, якщо нічого з цього нема. |
| Refresh-cookie `Secure` flag | env `AUTH_REFRESH_COOKIE_SECURE` | Auto-detect зі схеми запиту, коли не задано. |
| Trusted reverse-proxy IPs | env `TRUSTED_PROXY_IPS` | Comma-separated. Потрібно для коректного per-IP rate-limit за nginx / Caddy. |
| MFA-secret encryption key | env `MFA_ENCRYPTION_KEY` | Plaintext fallback працює без нього, але логує warning. |

## :material-database: Змінні середовища підключення до БД

Це параметри процесу, не редаговані рядки налаштувань. Після зміни потрібен рестарт. Межі й поведінка мертвих підключень описані на сторінці [PostgreSQL](/uk/features/postgresql/).

| Змінна | Типово | Дія |
|---|---|---|
| `DB_POOL_SIZE` | SQLite `10`, PostgreSQL `20` | Постійні підключення пулу на engine. |
| `DB_MAX_OVERFLOW` | SQLite `90`, PostgreSQL `60` | Додаткові підключення понад розмір пулу. Явні значення зберігають чинний зміст. |
| `DB_POOL_PRE_PING` | PostgreSQL `true` | Перевіряти підключення перед використанням; SQLite ігнорує. З `false` перше використання мертвого підключення може впасти. Транзакції не перевиконуються. |
