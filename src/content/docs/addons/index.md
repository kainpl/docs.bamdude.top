---
title: "Add-ons"
description: "Companion apps that extend BamDude beyond what a container can reach"
---

BamDude is a self-hosted server. Add-ons connect it to applications and hardware on your computer and to your phone. OrcaBamDude sends plates from OrcaSlicer; BamDude Bridge handles slicer files and USB labels; BamDude Mobile, a community app, goes round the racks with you; AI assistant packages connect your chosen assistant to the server's optional read-only MCP endpoint.

<div class="grid cards">

-   :material-bridge:{ .lg .middle } **BamDude Bridge**

    ---

    A Windows tray app that accepts sliced plates straight from Bambu Studio's *Send to…* button and drives USB Niimbot label printers from BamDude's label queue.

    [:octicons-arrow-right-24: Documentation](/addons/bridge/)

-   :material-printer-3d-nozzle:{ .lg .middle } **OrcaBamDude**

    ---

    An OrcaSlicer plugin: Print and Send put sliced plates into a farm printer's queue or the library over the HTTP API, and the farm's printers, camera and history appear in OrcaSlicer.

    [:octicons-arrow-right-24: Install, connect and use](/addons/orca-bamdude/)

-   :material-cellphone:{ .lg .middle } **BamDude Mobile**

    ---

    A community app for Android, iPhone and iPad: rounds of the ready plates, defects, queues, cameras and what an order still lacks.

    [:octicons-arrow-right-24: Install and use](/addons/mobile-app/)

-   :material-brain:{ .lg .middle } **Obico ML**

    ---

    A standalone container for AI print-failure detection. Install and update just the ML API, without the full Obico stack.

    [:octicons-arrow-right-24: Installation and updates](/addons/obico-ml/)

</div>

## AI assistants — development preview

The MCP server runs inside BamDude. The client package and skill are installed in your assistant, not on a printer. Start with the [AI assistant guide](/addons/ai-assistants/); installation and client support are checked separately.
