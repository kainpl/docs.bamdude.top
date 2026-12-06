---
title: "Додатки"
description: "Застосунки-компаньйони, що розширюють BamDude за межі досяжного з контейнера"
---

BamDude — self-hosted сервер. Додатки з’єднують його із застосунками та обладнанням на вашому комп’ютері. OrcaBamDude надсилає плати з OrcaSlicer, BamDude Bridge передає файли слайсера й друкує USB-етикетки, а пакети AI-асистентів підключають вашого помічника до окремо ввімкненого MCP лише для читання.

<div class="grid cards">

-   :material-bridge:{ .lg .middle } **BamDude Bridge**

    ---

    Windows-застосунок у треї: приймає наслайсені плити просто з кнопки *Send to…* у Bambu Studio і друкує на USB-принтерах етикеток Niimbot із черги BamDude.

    [:octicons-arrow-right-24: Документація](/uk/addons/bridge/)

-   :material-printer-3d-nozzle:{ .lg .middle } **OrcaBamDude**

    ---

    Плагін OrcaSlicer: Print і Send кладуть нарізані плати в чергу принтера ферми чи в бібліотеку через HTTP API, а принтери ферми, камера та історія з'являються в OrcaSlicer.

    [:octicons-arrow-right-24: Встановлення, підключення й користування](/uk/addons/orca-bamdude/)

-   :material-brain:{ .lg .middle } **Obico ML**

    ---

    Окремий контейнер для AI-виявлення збоїв друку. Встановлення й оновлення лише ML API, без повного стека Obico.

    [:octicons-arrow-right-24: Встановлення й оновлення](/uk/addons/obico-ml/)

</div>

## AI-асистенти — попередня версія в розробці

MCP-сервер працює всередині BamDude. Пакет клієнта й skill встановлюються в асистента, не на принтер. Почніть із [посібника AI-асистентів](/uk/addons/ai-assistants/); встановлення й підтримка клієнта перевіряються окремо.
