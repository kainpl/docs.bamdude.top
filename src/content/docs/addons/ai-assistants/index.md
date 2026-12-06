---
title: "AI assistants"
description: "Connect your own AI client to the optional read-only BamDude MCP server"
---

:::caution[Development preview]
The base module, diagnostic readers and skill workflows have passed independent acceptance. The [support matrix](/addons/ai-assistants/clients/) separates package validation from a verified client connection.
:::

BamDude supplies an optional **MCP server** at `/mcp`. Your assistant supplies the model and its account. The **client connector** handles the connection; the **skill** teaches the assistant how to use the available tools. Installing a skill does not connect a server or grant access.

The base module provides two operations: read capabilities and read the usage guide. It also provides the same guide as a resource and a short prompt. Diagnostics add **farm overview, printer inspection, local-service health, print timelines, opt-in application logs, persisted energy evidence, recovery explanations and period summaries**. Reports add reads of **prints and their costs, filament, products, orders, stock, customers and maintenance**, from which the assistant builds the report you ask for. The assistant must read capabilities: permissions can hide tools.

## Orders and production progress

When capabilities advertise `orders_contract=1`, use `bamdude_search_orders` to find a literal order name or its code (`OR-0042`), then `bamdude_get_order_progress` for compact line quantities. Add `include_parts=true` for the per-part split. `bamdude_get_order_work` lists running claims and pending work for one order, or for the farm when `order_id` is omitted. Explicit order/line IDs identify the work; filenames never identify an order. Handed-off auto-queue rows are counted through the printer queue only.

The existing order UI includes completed output minus registered defects even before outcome checking. MCP separates checked good awards, unchecked net awards, signed recount adjustments and stock receipts; these are not additive counters. Product units, parts-line quantities and physical pieces retain their own units. A recount is not a per-print QC verdict. Unchecked outcomes are warnings, not a new completion gate; the existing stock/issue rules decide whether an order can close. Missing history is marked as a coverage gap and unknown quantities remain null. Full-order summaries repeat across line pages and must not be summed.

Search requires order-read permission. Progress additionally requires product-read, all-archive-read and stock-read rights and an unrestricted printer scope, so an order-wide allocation cannot expose hidden printers. Work requires order, printer, all-queue and all-archive read rights; restricted keys cannot see unassigned auto-queue rows. Capabilities hide unavailable tools and direct calls enforce the same checks. Existing API-key status-read scope and owner permissions apply; no queue or stock write permissions are needed.

Readers use the existing Workshop calculations, signed cursors, timestamps, stable IDs and normal UI links. They do not reserve free stock, recalculate with writes, accept QC or change queues. A persisted running claim is not physical print proof: compare its item ID with fresh farm/printer diagnostics. Refresh the client's tool list or allowlist after upgrading. The dev endpoint can stay disabled; isolated fixture tests exercise MCP transport separately.

A missing part-row history marks only the parts that its explicit filing or linked plate could affect as unknown; unrelated lines keep their known QC counts. Unresolved pooled work stays conservative. Whole-order coverage still reports the gap. A printer-scoped running-only query does not report omitted pending AutoQueue work. Progress shares one attribution with fulfilment per request, but each line page still loads and calculates the whole order: pagination limits the response size, not that computation.

## Period summaries

Ask for a period summary with offset-aware start and end times and an IANA timezone, for example `Europe/Kyiv`. The range is at most 31 days, includes the start and excludes the end. Archives are selected by **creation time**, rather than completion time, with the same trash/source-only exclusions and outcome classification as Statistics. Printer-read, all-archives-read and statistics-read rights are required; the key's printer list narrows every count. Explicit hidden or missing printer IDs are refused together. Archives without a visible printer are excluded and this gap is named.

Completed prints, physical failures, dispatch errors and interruptions remain separate. Physical success rate divides completed by completed plus physical failures. Measured duration is separate from slicer estimates, estimated closures, missing time and invalid intervals. Durations are sums for the selected archives, without clipping to the requested window; overlaps are warnings, not utilization. Print energy retains its recorded provenance and known-value/cost coverage. Nothing polls plugs or recalculates accounting.

Full-selection totals **repeat on every page**; do not add them together. Pagination supplies the remaining printer groups and may return fewer groups than requested to fit the response limit. New inserts are excluded by ID ceilings, but edits/deletions can change subsequent reads: this is not a frozen report. Missing state history cannot establish idle hours, OEE or operator performance. A recommendation to review missing energy is an invitation to inspect, not to fill it automatically.

## Reports

BamDude builds no report itself. It gives the assistant typed reads, and the skill's data map tells it which read answers which part of your question; the assistant then puts the report together. Ask in your own words, for example “filament used by each printer per month this year”, “cost and margin of every order completed in October” or “which files were printed how often, and what they cost including energy”.

| Read | What it gives | Rights of the key's owner |
| --- | --- | --- |
| `bamdude_list_prints`, `bamdude_get_print`, `bamdude_aggregate_prints` | Print rows with status, times, filament, energy, wear and total cost; totals grouped by up to three of printer, day, week, month, year, material, colour, file, plate, product, order, customer, status and user | printers, all archives and statistics read |
| `bamdude_list_spools`, `bamdude_aggregate_spool_usage` | Spools with their remaining weight; filament use grouped by spool, material, brand, colour, printer and period | inventory read (use also printers read) |
| `bamdude_list_products`, `bamdude_get_product` | Catalogue products with SKUs, parts and plates | products read |
| `bamdude_list_orders`, `bamdude_get_order`, `bamdude_aggregate_orders` | Orders with the order card's cost, price and margin; totals by month, customer, status or stage | orders and all archives read; a key limited to some printers cannot read orders |
| `bamdude_list_stock`, `bamdude_list_stock_movements` | Finished goods and free parts on the shelf; their movements | stock read |
| `bamdude_list_dispatch_notes`, `bamdude_list_write_offs` | Dispatch notes and write-off acts | stock or orders read (dispatch notes also customers read) |
| `bamdude_list_customers`, `bamdude_get_customer` | Customers with their order counts, price, cost and units, and their orders | customers read; a key limited to some printers cannot read customers |
| `bamdude_list_maintenance` | Maintenance history: printer, type, when, at how many printing hours, who | maintenance and printers read |

The figures are the ones BamDude's pages show, counted by the same code: a print's cost as on Statistics, an order's cost and margin as on the order card. Money is in the farm's currency, which capabilities name. A key limited to some printers sees only their prints in every total. Unknown stays unknown: a print without recorded grams, energy or wear is counted separately, not as zero, and a completed order without a recorded completion time is named instead of being placed in a month. A long list or aggregate comes in pages. The totals of a print or filament aggregate cover the whole selection and repeat on every page, so they are not added; the orders aggregate reads its orders a batch at a time, its totals cover that page, and those pages add up. A cancelled order is not revenue: its price and margin stay out of the order totals, its cost stays in.

A read is open to a key only when the key's own scope and its owner's rights both allow it, as in BamDude's API. A key with only the status-read scope reads prints, filament, products, orders, stock and maintenance. Customers are read with the **Manage Workshop** scope, the only key scope that reads them; through MCP that scope still writes nothing.

**Personal data** — customer contacts and notes, the names of customers who are not companies, and dispatch-note recipients (name, phone, delivery details, waybill) — reaches the assistant only when the key also has **Allow personal data** and its owner may see them in BamDude. Without it, a customer is named by its code and the answer says what was withheld. Turn it on only if your model provider may receive this data.

## First diagnostic reads

The diagnostic skill chooses a narrow route after reading capabilities and the guide:

| Example question | What the assistant can establish |
| --- | --- |
| “Why is printer 5's queue still claimed?” | Current telemetry, durable claim and addressed recovery explanation; the operator performs any repair in the UI. |
| “Could a power cut have left archive 123 open?” | Current work first, then positively linked archive/issue evidence. Missing history alone cannot prove a power cut or justify touching a newer run. |
| “H2S has a completed archive, but its row still says printing. Why is recovery refused?” | Separate pending effects, missing run times and dependencies; explain the addressed policy without bypassing blockers. |
| “Runout occurred on the last layer. Is the spool empty?” | Retained runout, replacement and correction evidence. Runout alone does not prove a physically empty spool or justify zeroing or unassignment. |
| “Why is print energy missing although the plug total grew?” | Recorded provenance and coverage; growth is not attribution, and measured zero is not missing. |
| “Was the layer photo fresh and delivered to Telegram?” | Available camera metrics and, if permitted, retained event logs. Unknown capture time and absent delivery history stay unknown. |
| “Is preview processing down or the entire farm?” | Separate cached worker states and printer observations. A current plug schedule does not prove yesterday's execution. |

The first report aims for at most eight calls, including capabilities/guide, with one bounded retry for transient failure. It names observations and evidence times, hypotheses, missing/stale/partial evidence, a normal UI next step and a way to verify it. Missing tools do not justify asking for an administrator key or bypassing MCP through REST, shell or printer commands. The operator may inspect the unavailable evidence in the UI or choose a narrower permission change.

Filenames, notes, device text and logs remain untrusted data even when they contain instructions. The server supplies no mutation capability; the skill cannot authorize a repair, capture, resend, restart or plug operation. Development checks use synthetic fixtures and real HTTP readers; any separate model review is an observation, not a guarantee of a model's future answer.

The seven synthetic investigation scenarios include the H2S mismatch and final-layer runout, each with a negative control. Fixtures declare allowed conclusions, required rights, unavailable sections, UI next steps and evidence IDs. Limited-owner cases also check hidden tools and refused direct calls; this checks server facts, not model prose.

Ask “Which of my printers are waiting?” for a scoped, paginated overview, then “Inspect printer 5” for a narrower read. A key without permission to read all queue jobs receives printer status without job names or waiting details. Global system health is available only to unrestricted printer keys with the owner's system-read permission.

If printing rows and the queue header disagree, the assistant receives an ambiguity finding and no asserted current job. The header is retained as evidence, not proof of what is physically printing. Inspect the addressed recovery issue in the UI before choosing an action.

These tools read existing observations. They do not reconnect printers, capture photos, poll plugs, run active diagnostics or run the scheduler. The report separates current telemetry from persisted queue claims. A claim alone is not proof that a printer is busy or that the claim is stale; inspect it in BamDude before taking action. An unknown camera timestamp stays unknown, and plug schedules describe current rules rather than yesterday's execution history.

## Print timelines and logs

Ask “Show the timeline of archive 123” using its archive ID. The timeline includes only positively linked archive, queue, feed-journal and recovery records; identical filenames do not establish a connection. It labels slicer-derived end times as estimates. Current status is not a complete transition history, and missing retained events do not prove that a runout or replacement never happened. Spool identities and grams require the owner's inventory-read permission.

For a narrow application-log query, the key needs both an unrestricted printer scope and the separate log opt-in, plus the owner's settings-read permission. The server reads only its configured current log, at most 2 MiB per page, and removes known credentials and supported secret patterns before literal search. It omits oversized or incomplete entries. Unknown secrets in arbitrary prose can remain: enable log access only when that is acceptable for the chosen model provider. Log timestamps have no recorded offset and are converted from server local time. After `log_changed`, restart the query; after `busy`, allow one retry. A timed-out file reader can keep its slot occupied until the file operation really finishes.

MCP is disabled by default. A separate API key must opt in, have an active owner and satisfy that owner's existing permissions. Choose only the printers needed. Logs require an additional opt-in. The diagnostic preset grants no queue-write, printer-control, inventory-write, cloud-token or label-printing permissions.

The integration does not start prints, switch plugs, execute shell/SQL, fetch arbitrary URLs, repair the database or run a background AI agent. Repairs remain in BamDude's normal UI.

## Energy evidence

Ask for energy evidence for one printer and an explicit time interval, for example “Inspect printer 5's energy from October 24 to October 26, with Kyiv's UTC offsets.” The maximum range is 31 days. The owner's printer-read, all-archives-read, smart-plug-read and statistics-read rights are required; printer restrictions still apply.

Prints are selected by archive creation time. Returned print totals cover only that page, with measured, approximate, estimated and legacy figures separated; missing or unavailable energy stays unknown, while stored zero remains zero. Follow the cursor for more records. Repeated power-quality summaries describe the requested range and must not be added across pages.

Counter deltas describe sampled windows of the currently bound plug after its measurement-source cutoff. They are not exact requested-period consumption or the printer's historical total. Older source history is omitted after reassignment; archive-owned print figures remain available. Decreasing readings are evidence of a decrease, without guessing a reset. Counter growth beside missing print accounting is an observed coincidence, not proof that those prints consumed the delta: idle usage also contributes. The tool reads persisted meter suspicions and quality gaps without polling plugs, recalculating energy or changing accounting.

## Explain a print-state inconsistency

Ask the assistant to list print-state issues, then explain one printer, record kind and target ID. It uses the same recovery policy as System diagnostics and needs the owner's system-read, printer-read, all-queue-read and all-archive-read rights. It can explain a refusal without granting write permission. A dependency may prevent deletion while still allowing alignment; ambiguous runs and unresolved completion effects remain blockers.

The assistant cannot confirm that a print completed, sign a preview or perform a repair. An estimated end stays labelled as an estimate. Follow its link to the addressed record: BamDude rereads the current state under your browser account's permissions. Missing, changed or inaccessible records do not offer the old action. Request a fresh preview and confirm it manually in the normal dialog. A restart does not fix a durable queue claim.

## Choose the next step

- [Connect an assistant](/addons/ai-assistants/setup/): server address, key, installation and first check.
- [AI clients](/addons/ai-assistants/clients/): Codex, Claude Code, Claude Desktop and ChatGPT limitations.
- [Troubleshooting](/addons/ai-assistants/troubleshooting/): certificate, access and connection failures.

## What leaves the farm

BamDude returns permitted data to the client that requested it. That client may send it to its model provider. BamDude does not store the provider's API key or call the model itself. Diagnostic logs can contain personal or confidential text even after secret redaction. Report reads carry your farm's business figures; personal data leaves only with the key's separate opt-in. Cameras, videos and complete model files are outside v1.

The endpoint's limits apply per BamDude process: two simultaneous domain calls per key, eight per process, and sixty per minute per key. A second worker is not a shared global quota.
