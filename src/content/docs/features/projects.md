---
title: "Orders, Products & Stock"
description: "Customers, configurable products, orders, print plans, finished-goods stock and dispatch notes"
---

**Projects** in the sidebar opens four sections: **Orders**, **Products**, **Customers** and **Stock**. Each section has its own permissions. The Orders list opens as cards until you save a different view in this browser; cards, table, kanban, workspace and deadlines remain available.

An order says *what is wanted* — so many of which product, for whom, by when, at what price. A product says *how it is made* — which printed and purchased parts go into one unit, and which sliced plates produce them. Progress is counted in finished units, worked out from the parts your prints actually produced.

Completed output comes from **print history** in the archives. The order also shows live and queued work, stock reservations and issues separately, so a planned or queued job never counts as a finished part.

:::note[This replaces the old projects with a print plan]
Targets, the copies stepper, the separate bill-of-materials table and project export are gone — the product took all of that over. Existing projects are converted automatically; see [Upgrading from the old projects](#upgrading-from-the-old-projects).
:::

---

## :material-account-group: Customers

A customer has a name, a type, a code, several contacts with delivery details, and notes. The price lives on the order.

A customer is **optional** on an order: internal work and test prints belong to nobody, and that is a normal state rather than a gap to fill.

| Where | What it shows |
|---|---|
| **Customers** section | Searchable, paged cards or table with contacts, order counts and totals. |
| **Customer page** | Contacts, order figures, paged orders and dispatch notes. |
| **Orders** section | Filter by customer or group the list by customer. |

Deleting a customer keeps their orders — the orders simply stop belonging to anyone. Names are not forced to be unique, and two identical entries are told apart by hand: merging customers is deliberately not implemented.

---

## :material-clipboard-list: Orders

An order carries a name, an optional customer, a description, a colour badge, tags, a due date, a priority (Low / Normal / High / Urgent), an optional price, an external ID, a URL, notes, attachments and a cover image.

The **External ID** field, beside **Link** in the order form, holds the order's number in another system — a shop or an accounting system — up to 128 characters; spaces around it are dropped, and two orders may share one. It is shown in brackets after the order's code wherever the code names the order — the order's header, the orders table, the cards and the board: `OR-0042 (12345)`. The orders search finds an order by it, and a change of it shows in the order's activity. **Duplicate** copies neither the external ID nor the link: both name the source order in that other system, and a repeat order is a different order there.

**Print label…** in the order's menu prints a label for the bag or box its parts leave in — the built-in design shows the order's name, code and customer, how many parts the bag holds and a note you type, and a QR code that opens the order — as a PDF, as pictures or on a label printer. Anyone who may read orders can print one. See [Order labels](/features/labels/#order-labels).

### Production and dispatch

In **Settings → General → Appearance → Order progress**, choose the standard summary, one stacked bar, separate production and dispatch bars, or both views. The setting applies across the farm. Orders for stock and cancelled orders keep the standard summary.

For example, if you print 370 of 1,000 units and issue 200, **Printed** stays at 370. You still owe the customer 800 units. **Available (est.)** shows 170 and **Still needed** shows 630. For each partial delivery, record only the quantity on its dispatch note in your external system.

Expand **Held for this order** to see what the estimate covers. It includes stock held for the order, kits ready to assemble and output eligible for receipt, including unchecked prints. Check the physical count before handing goods over. The dispatch target includes separately ordered extra parts.

### Order lines

Orders also have a stage and a responsible operator, separate from active/completed/cancelled status. Use the list's cards, table, kanban, workspace or deadline view to follow the same work. The readiness forecast names missing estimates or unplaceable plates instead of treating them as zero; the order detail shows machine-hours by printer model. See [When will it be ready?](/scenarios/when-will-it-be-ready/).

A line is **`product × quantity`**, plus three optional fields:

| Field | Behaviour |
|---|---|
| **Material** | A **hard** requirement. A filament-type token (`PLA`, `PETG`, …) matched case-insensitively against the filaments a plate or a print carries. A line with no material takes anything. |
| **Colour** | A **note**. It is displayed and never filters anything — parts are routinely printed in whatever colour is loaded, sometimes from several spools at once. |
| **Note** | Free text for whatever the line needs remembering by. |

Lines are ordered, and the order matters: it decides which line gets a shared plate's parts first (see [Which order a print belongs to](#which-order-a-print-belongs-to)).

Beside the product, a line names its configuration: every chosen variant, the standard ones too — `Kind: classic · Type: with handle · Weight: 500` — and how many parts were changed. The same caption appears in the plan, in stock and issue dialogs and on printed documents; a kit that differs from the standard is highlighted.

**Edit line…** in the line's menu holds everything about the line in one dialog: its **variants** (one choice per group) and its **kit composition** at the top, then quantity, stock, material, colour and note. The kit composition is folded until you open it; a parts-only line shows its parts at once. One **Save** stores the configuration first, then the rest of the line. While the variants or the kit are changed, quantity and the stock fields wait until they are saved — the reservation is recounted for the new kit — and while the quantity or stock is changed, the variants and the kit wait: the change preview counts from the saved line. Material, colour and note can be changed together with either. If the configuration is saved but the rest of the line is refused, the dialog stays open and says so; the next **Save** sends only the rest. On a completed or cancelled order, or once the line's stock has moved, the variants and the kit are shown read-only with the reason.

### Saved parts

When you add a line, BamDude records the parts and their quantities for that line. Later catalog edits apply to new lines. Lines that already existed when BamDude was upgraded show **Captured during upgrade** and retain the parts visible at that time.

To add a part to an active order, open the line menu and choose **Add part to line…**. The picker opens with parts for the saved variant. Select **All product parts** to include parts from other variants. Check the quantity and total before confirming. If only the order quantity changes, your entered quantity per unit stays in the dialog. Review the new total before confirming. If the selected part leaves the catalog, choose its replacement explicitly and check its suggested quantity. The dialog shows the saved variant used to select the available parts. It shows how adding the part affects any reservations you can view, including the name and quantity of each printed part that will be released. Adding a purchased part keeps individually reserved printed parts. If the reservation impact changes during review, check the refreshed values before confirming again. Reopen a closed order before changing its parts.

Use the kit composition in **Edit line…** to edit saved quantities, including for parts removed from the catalog. Other saved parts keep their quantities and descriptions. A part whose count differs from what the product gives today is marked **changed**, with the standard count beside it. **Reset to standard** returns the whole line to the product's standard variants and counts, also a part you had taken out; press **Save** to keep it. A parts-only line must retain at least one part. When you change the variant, BamDude carries over manual additions and applies the quantities you enter. Review and confirm the proposed changes before saving a variant change or removing a part that has left the catalog. If the order or catalog changes during review, the editor refreshes the proposal and asks you to confirm again. A replacement catalog part starts with its own quantity.

Deleting a part from the product does not change saved lines by itself: a line that had the part keeps waiting for it, and no file makes it any more. So the delete dialog lists the active orders that still want the part and offers **Remove the part from these orders**, ticked by default. With it ticked, each of their lines gets its composition without the part – as **Edit line…** with a count of 0 would – noted in the order's journal; completed and cancelled orders keep theirs. Untick it to keep the part in the orders. A line whose goods have already been assembled, received, issued or written off, and a parts line that holds only this part, are not changed this way: the dialog marks such an order and does not offer the removal – change or remove that line by hand first, or delete the part and leave it in the orders. Ready units a changed line held go back to the shelf, and copies of the part already printed for it are no longer needed. The removal needs the right to change orders; without it the box stays unticked and cannot be ticked. Someone who cannot see orders is told only how many orders want the part.

Finished stock tracks each physical kit separately. If two units have the same variant and different parts, the order can reserve the unit with the matching kit.

### Statuses and closing

An order is `active`, `completed` or `cancelled`, and **only you close it**. When every line is covered by printed kits or kits allocated from stock, the page raises an *All lines are covered — close the order?* banner and stops there. A completed or cancelled order must be reopened before you can change its saved parts. A cancelled order keeps its whole history and is excluded from a customer's "done".

Cancelling asks what to do with what is printed. The window lists the good parts the order printed and did not receive – *body ×8 · lid ×6* – with **Give what is printed to the stock**, ticked at first: they go to the [free stock](#free-stock-of-parts) as parts, incomplete kits included. Without the tick they stay with the order and can be [given later](#banking-a-surplus). An order of a [PrintArmy request](/features/drukarmy/#give-back) asks about the request in the same window. The tick needs the right to move stock; without the right the order is cancelled and its parts stay with it. A print that is still running when you cancel is not counted: give its parts once it has finished. Prints with parts no line of the order counts are named separately: those parts stay with the order. Take such a print out of the order before you cancel, and its parts go to the free stock; otherwise they go there when the order is deleted.

:::tip[Pickers offer open orders]
Anywhere an order is picked — the print dialog, the archive editor, the bulk archive action — the list is the **active** orders plus whatever is already bound, so an existing link is never hidden and never silently cleared by saving a dialog.
:::

### The figures

The strip above the lines is computed by the server on every read; the browser never derives it.

| Figure | Meaning |
|---|---|
| **Ordered** | The sum of the line quantities. Literal — this is what the customer asked for. |
| **Printed** | Units printed. Literal too: it counts prints and nothing else. |
| **From stock** | Kits taken off the products' shelves (see [Free stock of parts](#free-stock-of-parts)), each line capped by its own quantity. |
| **Covered** | Printed kits plus kits allocated from stock, capped separately on every line before the order is added up. This is the bar's numerator and the quantity left to make is derived from it. An overprint of one product cannot cover another product's shortage. |
| **Can assemble** | The covered printed kits, limited by the purchased parts actually acquired. This does not mean the order was shipped or closed. |
| **Left to cover** | What is still to be made after prints *and* kits from stock, summed from the deficits of individual lines. |
| **Print time · Filament · Cost · Defective** | Summed over the order's prints. Time is the measured duration where one was recorded, else the slicer's estimate; filament is summed as it stands, including prints that never finished. **Cost** names its components: `filament`, `electricity` — each print's energy at the [electricity price of its own time](/features/energy/#cost-calculation) — and `wear`, the [printer wear](/features/stats/#printer-wear) charged to the order's prints, shown when any of them carries a figure. |
| **Margin** | Price minus cost, shown when a price is set. The cost here includes printer wear. |
| **Other prints** | How many prints belong to the order but to none of its lines. |

Each line expands into a row per printed part:

| Column | Meaning |
|---|---|
| **Per unit** | How many of this part make one unit of the product. |
| **Need** | Per unit × the quantity still to be made, after kits taken from stock. |
| **Usable** | Printed minus defective, over the line's completed prints. A part found defective after the order had received it or given it to stock stays in this number: it is written off where it went. |
| **In progress** | Whatever is on a printer right now. |
| **Remaining** | Need minus usable, floored at zero. What the order gave to free stock no longer covers its need. |
| **Surplus** | Usable minus what the line's **full** quantity requires, floored at zero. Kits from stock lower the need above; they never raise this. |

**Units printed is the minimum across parts** of usable ÷ per unit — the scarcest part decides, and the table shows at a glance which one it is. The **Covered** bar uses those units plus allocated stock, capped to each line's own quantity; it cannot read 100% while a different line is still short. An overprinted line reports its excess through the printed-against-ordered counts and through each part's surplus, never through the bar. Prints in the trash count towards nothing.

**Printing** is a count of live print archives; **Queued** is a count of pending jobs, not an estimate of product units. A shared plate can contribute to more than one line, so neither counter is added up from line rows.

### Recounting actual loose parts

In the expanded parts table, choose **Recount actual parts**. By default, count only loose printed parts for this line. Leave out goods already received and surplus moved to free stock.

If identical pieces are stored together, choose **Whole box**. This option appears when the order holds stock for a single part or a product made of one printed piece without extras. Count the loose pieces and the pieces held for this line together. Leave out issued goods, free stock and unfinished prints. If pieces are reserved for this line from free stock, the dialog says how many. Leave them out too.

For example, you have 222 pieces held in stock and 69 loose. Enter **288** for the whole box. The review shows 222 still held and 66 loose. If you count fewer than 222, check issues first. Use **Stock & issue** for any confirmed stock shortage, then recount the box.

Enter a reason, review the difference and confirm. The correction changes the loose balance and what remains to print. It leaves stock, print defects and queued or running jobs unchanged. Later completed prints add their output normally.

When several lines share printed output, including parts from a mixed-product print filed under another line, a recount may be refused because the physical share is ambiguous. An existing correction also blocks edits that would redistribute that output. Reverse the correction explicitly before making those edits; when shared output prevents an ordinary recount, **Review reversal of existing corrections** offers a full reversal with a reason and confirmation. The order journal preserves the change.

### Which order a print belongs to

The unit of attribution is a print's **part row**, not the print. One plate can carry parts of two products (two different lids on one bed) and one file can belong to two products (a shared flask), so a single print can feed several lines. Three steps, in this order:

1. **A line you filed it under** is the print's home: every part row that line's product counts lands there in full, need or no need. Your hand is never second-guessed. Rows that product does not count fall through to step 2 among the other lines.
2. **Otherwise the plate names a set of products** — every product of the order that holds this file and plate. Candidate lines are this order's lines for those products, in line order, whose material accepts the print's filaments. Each part row is then handed out to the first candidate that counts it and still needs it, the remainder to the next such line, and whatever is left once every need is met to the first candidate that counts it — visible surplus, never discarded.
3. **Otherwise: Other prints.** Counted in time, filament and cost; never in parts. That is deliberate change given back rather than swallowed: *"printed PLA, PETG was ordered"* is worth seeing.

Prints filed by hand are resolved before loose ones, so what you filed already sits in a line's need when the rest is handed out. A print with no explicit line is re-attributed on **every read**, so editing lines rewrites the history under them — a property, not a leak.

:::note[Whole-file plates]
A plate index of `0` means "the whole file" — a single-plate 3MF or raw G-code — and matching a print against such a row sums every plate of that file. A non-zero index names one plate of a multi-plate 3MF.
:::

### Prints, queue and activity

The order page's **Prints** section groups prints by the line they fed, with **Other prints** and, for anything bound to the order but named in no group, *Not filed under any group*. A badge says whether a print was **Filed** by hand or **Attributed** by the rules above. Row actions file a print under a line or remove it from the order; past twenty pages the notice becomes **Load older prints**.

Beneath it: **Queue** (what is still waiting for this order, with the line each item belongs to), **Activity** (prints started, completed, failed, cancelled, queued, auto-queued, and the order's own creation), **Notes** and **Attachments**.

To file many prints at once, select them on the [Archives](/features/archiving/) page and use **Assign to order**, which takes an order and optionally one of its lines.

**Defects.** Every completed print card shows what came off the plate and how many went in the bin, and its menu offers **Defects…** — one counter per part, capped at what the plate made, saved under the order's own permission. The order's *Defective*, *Remaining* and progress move at once. When some of those parts were already received or given to stock, BamDude says how many: write off the ones still on a shelf. See [Recording defects](/scenarios/recording-defects/).

---

## :material-package-variant: Products

A product is a **catalog entity** reused across orders. The product *is* the template — there are no separate project templates.

A product can have a SKU, version and category. It stays a **draft** until marked **ready to print**, which requires a part and a printable plate; if those disappear later, it is shown as incomplete. Variant groups let one product describe choices such as straight or angled parts. Each order line stores its chosen options and part counts, so changing the product's default later does not rewrite an existing order. Which combinations an order can take follows from the parts – see [Which combinations can be ordered](#combinations). A line may also request selected parts without ordering a whole kit.

In the **Product variants** window, groups and their options are listed in the order you give them: drag one by its handle, or focus the handle and press Space, move it with the arrow keys and press Space again (Escape cancels). An option moves only within its group. The order is saved with the window and followed everywhere the variants are listed or offered — the product page, a line's configuration, the **SKUs** card and the stock. Moving an option that orders already use is allowed; it changes no order's configuration.

A product with variant groups can also give a **combination of options its own SKU**. On the product's **Composition** tab, the **SKUs** card lists them; **Add SKU** asks for the SKU and, for each variant group, an option or **Any** — a group left at **Any** takes every value, and at least one group needs an option (the product's own SKU stays in the product's form). A configuration shows the most specific SKU that fits it: with `LMP` for the product, `LMP-B` for «black» and `LMP-BS` for «black + square shade», a black lamp with a round shade is `LMP-B`, a black one with a square shade `LMP-BS`, and a white one `LMP`. Two SKUs that could fit one configuration equally well — «black» and «square shade», say — are refused when saved, naming the other SKU, until their combination has a SKU of its own. Stock positions, the stock windows, order lines, dispatch notes and write-off acts show the configuration's SKU; a note or an act keeps the SKU it recorded even if the SKU changes later. Searching products and stock finds a product by any of its SKUs. Removing a variant option also removes the SKUs that name it; the variants window lists them before you save.

The catalog carries an **In catalog** flag. A product outside it is not offered when adding an order line, unless the line already points at it; a catalog grows forever, and without the flag the product picker would become a pain.

| Action | What it does |
|---|---|
| **New product** | An empty product you fill in by hand. |
| **From file…** | Picks a library file, names the product after it, links it, and fills both the composition from its plates and the model card — with the pictures and documents the 3MF carries — from the file itself. "Print this file five times" never needs hand-authoring a product first. |
| **Import…** | Takes a ZIP exported from another BamDude — see [Export and import](#export-and-import). |
| **Duplicate** | Copies the composition with its aliases, the card, the attachments and the file / folder links. Never any history. |
| **Merge into another…** | The product becomes part of another one and is gone – see [Merge two products](#merge-products). |
| **Delete** | Refused with a clear message while any order line still references the product. Hide it from the catalog instead. |

### Merge two products { #merge-products }

Two products that are really one – a copy made by hand, or a product a [PrintArmy request](/features/drukarmy/#known-product) made beside yours – can become one. Open the menu of the product that is to go, choose **Merge into another…** and pick the product that stays. **Swap them** turns the two round.

The window puts everything on one screen. BamDude fills in what it recognizes, says why, and waits where it cannot tell:

- **Variants.** Each group and each option of the product that goes is one the other has already, or a new one with a name you can change. Where the other product has a group this one lacks, you say which of its options this product is; where a group is new there, which of its options the other product is.
- **Parts.** Each part is one the other product has already, or a new one. Parts are paired by the name of their file, also with a number in front, purchased ones by their name. When both have a part of the same name, it is one part and the row is locked.
- **Only in the product that stays.** A ticked part goes into the new variants too. Purchased parts start ticked, printed ones do not.

**What will change** appears once everything is answered: each order with its configuration before and after, the stock, the SKUs, the files, what the card takes over and what is lost, and every way new orders will differ – a part more or fewer, another count, a combination that could no longer be ordered. **Merge** does exactly what is shown. If somebody changes one of the products meanwhile, nothing is merged and the window shows it anew.

| What stays | What moves |
|---|---|
| The name, description, pictures and own SKU of the product that stays. Empty fields are filled from the other, and its notes are added below. A shared part, too, takes from the other what it lacks: a price, where to buy, remarks, print parameters, a picture you chose. | Files, folders, plates, pictures, documents and the parts that were not paired. |
| What that product sells already: its variants keep their parts, counts and SKUs. Only a new part you add to a variant it already has changes that, and the window says so. | SKUs, onto the matching variants. One that would change a SKU of the product that stays goes, and is named. |
| The parts and quantities of every order, and every print filed there. | Orders and stock, with their codes, places, reservations and history. Labels on your boxes stay valid. |

Two stock positions of the same kit stay two: they are two shelves with two labels. When an order had both products, its two lines stay as they are, and both are now of one product. If the merge changes which lines a [PrintArmy take](/features/drukarmy/) counts, the window names the order, and BamDude asks you instead of sending a new number. That can be an order without the product that goes, too: for example, when the take's own line was replaced by the other product.

A merge is refused, with the reason, while an order with both products has a recount correction in one of them, or when a part marked **Not counted** in the product that stays is ordered or in stock in the other. A product made from a file for a single order can only be the one that goes. A running print is not in the way. If a picture or a document cannot be copied, nothing is merged: press **Merge** again.

:::caution[It cannot be undone]
The merged product is gone together with its code `PR-…`. Its description and cover, and the price, link, remarks, print parameters or picture of a shared part, are lost where the other product has its own – the window names them. It also says how many of its files are not on the disk: those cannot move, so if a network folder is away, bring it back first.
:::

You need `products:update` and `products:delete`; for a product that is in orders also `orders:update`, and for one with stock `stock:move`.

### Composition: printed and purchased parts

| Kind | Fields |
|---|---|
| **Printed** | Name, **per unit**, aliases (the object names on the plates that mean this part), and a *from file* badge while the row is still the seeded default. |
| **Purchased** | Name, per unit, unit price, where to buy, remarks. |

A part of a product with variant groups takes the options it belongs to under **Variant**: it joins the kit when the order picks a ticked option in every group with ticks; with nothing ticked it is in every kit. A number beside a ticked option is how many of the part one unit takes for that option alone – six screws for the round case, eight for the square one. Leave it empty for the general **Per unit**. The numbers go in one group only, from 1 to 9999, and not beside a **Per unit** of `0`. It stays one part with one balance on the shelf: an order, its reservation, the print plan and the kits count the number of the variant they are for, while the **Composition** tab and the stock pages show the general count with the others beside it. Changing such a number leaves the kits of saved orders and stock positions as they are.

#### How a part is printed { #print-parameters }

Any printed part can say how it is to be printed. Open the part and unfold **Print parameters**: layer height, walls, top and bottom layers, infill and its type, supports, materials, nozzles, colour and a note. Leave a field empty when nothing is known of it: BamDude puts nothing in its place. Under **The same in** tick the other parts of the product that are printed the same way; they take everything but the note.

The part then shows this line under its name; point at it for the rest. An order puts [parts with the same parameters](#assemble) into one project, and the assembly window opens with them. Export, import and **Duplicate** carry them with the part. Files already sliced do not change.

In a product made of a [PrintArmy request](/features/drukarmy/#the-order) the fields are filled in, with PrintArmy's estimate of the weight and the time. What you change there is yours: the next request leaves it and only says what differs. Empty the whole section, and the next request fills it in again.

Purchased parts are tracked **per order**, not per product: the order's procurement checklist holds need / acquired / remaining, so *"printed, waiting on screws"* is a state the page can show. Each row shows the part's photo from its editor beside the name — a click or a tap opens it larger for anyone who can see the order, even without the right to change the counts.

:::tip[Per unit `0` means «out of the kit»]
The part is still counted for the product and can be ordered separately, but it does not contribute to a standard kit. Use **Not counted** for a calibration cube or another object that is not a product part at all.
:::

Parts belong to a product, not to a global catalog: the same bracket in two products is two rows with two independent quantities. Within a product, merging one part into another moves its aliases across and the historical prints resolve to the survivor through the union — nothing is rewritten. Removing an alias makes that name its own part again on the next sync; renaming changes only the name.

### Which combinations can be ordered { #combinations }

Under the variants, the **Composition** tab lists every combination of the product's options on two tabs, **Available** and **Unavailable**, the second with the reason beside each. **Available** means one thing: an order can take it. It says nothing about stock.

You do not keep this list, BamDude works it out from the parts. It asks two questions:

1. **Is every printed part of the kit sliced?** Asked always. The product needs a sliced plate that gives the part; an STL, a project that is not sliced or a file in the trash is not enough. A purchased part needs no file.
2. **Does every chosen option have a part?** Asked only in a group where you ticked **Every value needs its own part**.

The second question has to be switched on because only you know the answer. An option without a part can mean «not made yet» or «needs nothing», and in the product the two look the same.

:::caution[«Available», though there is no file for it yet]
This is what an option without a part looks like while the box is not ticked. The kit then holds only the parts common to all options. Those are sliced, so an order can take the combination. A yellow line under the word says what BamDude noticed – *no part for «Square» in «Shade»* – but it closes nothing. If the part is still to come, tick the box in that group, or add the part now.
:::

#### Where to tick it

On the **Composition** tab press **Manage variants…**, tick **Every value needs its own part** under the group and save. It is off in every new group, also in one BamDude makes from the variants of a PrintArmy request.

The **Variants** card shows whether you need it: an option nothing belongs to says *no parts* beside its name, and a ticked group says **Every value needs its own part** beside its own. *No parts* in a group that is not ticked is worth a second look, and so is a yellow line beside **available** in the table.

#### Example: a lamp with two shades

The group **Shade** has the options *Round* and *Square*, the group **Height** has *30 cm* and *50 cm*. You have made the round shades and have not started on the square ones:

| Part | Shade | Height | Sliced |
|---|---|---|---|
| Base | – | – | yes |
| Round shade 30 | Round | 30 cm | yes |
| Round shade 50 | Round | 50 cm | not yet |

| Combination | Box not ticked | **Shade** ticked |
|---|---|---|
| Round, 30 cm | available | available |
| Round, 50 cm | «Round shade 50» is not sliced | «Round shade 50» is not sliced |
| Square, 30 cm | **available**, with the yellow line *no part for «Square» in «Shade»* | no part for «Square» in «Shade» |
| Square, 50 cm | **available**, with the same yellow line | no part for «Square» in «Shade» |

The round 50 cm lamp is closed either way, because its part is in the product and only the slicing is missing. The kit of a square one is the base alone. Whether that is right BamDude cannot tell, so until you tick the box it only points it out.

#### One option from start to finish

The same *Square*, in a lamp with the group **Shade** only:

| What you have done | Box not ticked | Box ticked |
|---|---|---|
| Added the option | **available**, with a yellow line | no part for «Square» in «Shade» |
| Added the part *Square shade*, without a file or with an STL | «Square shade» is not sliced | «Square shade» is not sliced |
| Added a sliced file that gives it | available | available |

So there are two ways to keep an unfinished option out of orders: tick the box, or add its parts at once, before there are any files. Together they are the safest.

#### When to tick it

| Group | Tick it? | Why |
|---|---|---|
| **Shade**: *Round* / *Square*, each a part of its own | **Yes** | An option without a part is an unfinished one. |
| **Light**: *Warm* / *Cold*, two purchased bulbs | **Yes** | A purchased part counts as the option's part, and needs no slicing. |
| **Dimmer**: *No* / *Yes*, a knob for *Yes* | **No** | *No* has no part and never will. Ticked, it could not be ordered. The yellow line beside it stays, and here it is no fault. |
| **Colour**: *White* / *Black*, the same parts in another filament | Makes no difference | The box works only in a group that some part belongs to. |

#### Several groups

When a part belongs to options of two groups, one ticked group is enough. Say three of the four shades are ready and there is none for *Square* with *50 cm*. Only that pair closes, and the ticked group is the one the reason names:

| Ticked | Reason for *Square, 50 cm* |
|---|---|
| none | – it is **available**, with both as yellow lines |
| **Shade** | no part for «Square» in «Shade» |
| **Height** | no part for «50 cm» in «Height» |
| both | both reasons |

#### What the box does not notice

It asks for **at least one** part, not for all that should be there, and the yellow line goes by the same rule:

- **A second part is missing.** *Round* has a shade and a lid, *Square* only a shade: the square lamp is available without its lid. Add the lid to the product, even without a file, and the lamp waits for it: «Square lid» is not sliced.
- **A shared part answers for the option.** A screw with 6 beside *Round* and 8 beside *Square* belongs to both, so *Square* has a part even without a shade. Here, too, add the shade itself.
- **A part out of the kit does not count.** With **Per unit** `0` or **Not counted** a part is nobody's: in a ticked group its option has no part, in one that is not ticked it is available with a yellow line.

#### What an unavailable combination changes

It cannot be added to an order: the order windows say *This combination can't be ordered* with the reason, and mark the options that do not go with your choice. An order that has it already keeps it, and its counts can still be changed. Copying an order, receiving stock and assembling kits are not held back. A product without variant groups is never checked.

### Additional printed parts

In a printed part's editor, set an **additional percentage** to include spare parts in new order lines. For ten products containing three A parts each, 10% adds three A parts: the plan needs 33 A parts in total. The extra quantity rounds up once for the whole order line. Purchased parts and lines ordered in **parts mode** do not receive implicit extras.

Each new line keeps its percentage. Changing the catalog default affects future lines; it does not rewrite existing orders. Changing a part's base count, ignoring it, deleting it or merging it is refused when that would invalidate a saved extra-part obligation. Configure the order line before receiving or issuing its goods.

Extras are received and issued separately in **Stock and issue**. A customer order must include them in its delivery before it can close. An order without a customer can close to free stock once its main units have been received or assembled and its extras received. These planned extras are not surplus available to bank a second time.

The base kit composition stays unchanged. In the example above, a kit still needs three A parts, not 3.3: the three additional A parts are a separate obligation for the line. Stock offers and assembly use the base composition; the plan and delivery also account for the extras.

### Plates as recipes

Linking a library **file or folder** to a product does everything else by itself: the product gains a plate row for every plate of every linked file, and every object name on those plates resolves to exactly one printed part — a name no part covers creates one, with the count on the plate where it was first seen as its per-unit figure. You review and correct it; editing a row clears the *from file* badge.

**A plate's yield is never cached.** Re-slice a file and the next read of the product yields something different, exactly as it should. Unlinking a file drops its plates and leaves the parts alone — quantities belong to the product, not to the file.

A re-slice uploaded as a **new version** of the file keeps the product's plates and parts: each plate follows its pair, and parts that changed without the operator's word are not re-composed — the product shows a notice on its **Plates and files** tab, and on its order lines, until someone with `products:update` presses **Got it**. Jobs already queued keep counting by the file they will really print, so the plan neither queues short nor over; the file's mark moves them to the new version. See [File Manager → New versions](/features/file-manager/#file-versions).

A plate linked to several products is normal. Each product sets the objects it does not use to `0` per unit, and attribution then hands each object to the product that counts it.

The product page lists plates grouped by file, with materials, colours, print time and filament for each, *Whole file* where the index is `0`, and a *not sliced* label where the file is a mesh rather than a sliced plate. An unsliced plate is a real recipe row and is shown rather than hidden — it is simply never planned.

The same part is often sliced **once per printer model**: several files, the same parts. That is a normal shape here, and the plan block knows about it — see [Alternative files per printer model](#alternative-files-per-printer-model).

### The model card

What a thing *is* — its description, designer, licence, source page and design ID, together with pictures, a bill of materials and an assembly guide — travels inside the 3MF the designer shipped. A product reads that from any file linked to it and keeps it in its own record.

- The pictures become a **gallery** you can reorder, add to and open full-size. One picture is the **cover**: whichever you pick, or an image you upload just for that, and the first picture in the gallery when you have picked nothing. It is what the product cards and the product strip on an order card show.
- The bill of materials and the assembly guide become **attachments filed by kind**, and what each kind accepts is deliberately narrow, so an attachments folder cannot be used as a place to park programs.
- **Re-read from file…** fills what is still blank and refreshes only the attachments that came from that same file. A field you filled keeps your value — clear it first if you want the file's version.
- **Nothing is ever written back into a library file.** Those bytes are the basis of deduplication and of the archive chain of custody.

Any 3MF in the library shows the same card, read-only, from its **Model card** entry in the [File Manager](/features/file-manager/), with **Create product from this file** on it.

The product page also reports **Printed for orders** — units of this product made across every order it appears in, of any status. It is not "how many times this file was printed": a print outside an order does not count here.

### Part pictures

Every printed part gets its **own picture**, rendered by the server in the background from the sliced G-code of the plates that give it, in that part's filament colours. Nothing is rendered in the browser. While its plate waits in the queue the part shows **being prepared**. When the G-code cannot tell the part apart — several objects on a plate sliced without object labels, say — the picture is cut out of the plate's own top view by the part's mask from the 3MF.

The **Picture** section of a part's editor decides what is shown:

| Choice | What it shows |
|---|---|
| **Automatic** | The first ready picture from the plates that give the part. |
| **An object of a plate** | That one instance — useful when two plates draw the same part differently. A pin that stops holding (its file unlinked or trashed, the object gone) falls back to automatic and says why. |
| **Photo** | A photo you upload. It is shown instead of any render. |

A **purchased** part has no plates, so it takes a photo only. A photo is re-encoded on the server: EXIF (GPS, the camera's serial), XMP and other embedded metadata are not kept. **Re-render** in the same section queues every plate of the product again; the old pictures stay on screen until the new ones are ready.

A picture with transparency sits on a light or a dark mat chosen by the part's own tone, so a black part and a white part both stay readable. Pictures appear beside part names on the product page, in an order's lines and plan, in its procurement list, in issuing and receiving, and in the Stock section.

A finished render, a new or removed photo or another picture chosen in the editor updates the pictures on open pages and dialogs by itself, and nothing else: an open *Assemble* or stock-move dialog keeps its figures and its button, and an order's plan stays as it was. A real change of stock, reservations or a product's parts still reads the figures again and holds the action until they are back.

**Export** carries each part's choice and photo; **import** restores them, re-pinning an instance to the imported file. Rendered pictures are a cache under `DATA_DIR/part-renders`, deliberately left out of backups: after a restore they are rendered again.

On a machine with no official Node.js build — 32-bit ARM, for example — parts get only the fallback picture a 3MF can give, and a raw `.gcode` gets none. The **Information** page says so; see [Part thumbnail worker](/reference/troubleshooting/#part-thumbnail-worker).

### Export and import

**Export** packs a product into a ZIP — the card, the composition, the attachments, the cover and every linked file. **Import** unpacks it on another BamDude: files it already has are matched by content and reused, anything genuinely new is ingested into the library through the ordinary upload path so hashing, dedup and metadata stay the library's, and the plates come back from the files themselves. Anything the imported files cannot account for is reported to you as a warning rather than quietly invented.

Orders have no export: they are local to the farm that took them.

---

## :material-lightbulb-on: What to print next

Under the lines, each line carries a plan: the plates that would cover what it still needs. Where the farm has a usable lane for more than one recipe, the first choice is a **finish-sooner heuristic**: its printer models, how many lanes they have and work already occupying them come before the old useful-parts-per-hour tie-break. Plates that make the same still-needed parts are compared by when they would finish **all** of that work, not just their next print — so one printer gets a single 10-piece plate rather than two 5-piece prints that end later, while several printers still share the work. On a farm with operator hours this comparison is bounded per plan, and a very large line is planned the old way until what is left of it is small enough to compare. This can deliberately spend more machine-hours to finish the order earlier; it is not an optimisation proof or a dispatch reservation. Everything already printed, running, queued for that line or reserved from stock is subtracted first, so a plan you have half-sent stops asking for the prints you already sent.

| Element | Behaviour |
|---|---|
| **Row** | A plate (or *Whole file*), the parts it covers, and a count you can change. Time, filament and cost are shown **per print**. |
| **Surplus after this plan**, and the totals | Follow the count as you type — a what-if over work not yet sent, not an order figure. |
| **Add a plate…** | Adds a plate the plan did not pick, at a count of one. |
| **Not sliced** | Projects of the product that still have to be sliced to be of use here are named under their own muted heading. One whose parts sliced plates make already is not. |
| **No plate for a part** | A part no candidate plate makes at all is named rather than quietly left out. If the product has its model, you can [make the plate from here](#assemble); if not, there is a link to the product's files. |

A plan that stops at its safety limit says so, instead of looking exactly like a finished one.

:::caution[The plan sees capacity; dispatch still decides readiness]
A read-only farm snapshot supplies active, unpaused, AutoQueue-eligible lanes and their current work. An offline printer is not discarded merely for being offline; archived, maintenance and AutoQueue-disabled printers receive no new planned work. Paused queues are excluded by default; an order can explicitly include them as described below. Filament, live connectivity and every final queue gate remain dispatch-time checks. If no usable lane matches the only recipe, BamDude keeps that recipe visible so the forecast can say why it cannot run yet. See [Auto-Queue → Routing is not dispatching](/features/auto-queue/#routing-is-not-dispatching).
:::

A closed order plans nothing, and the block says so rather than disappearing — a section that is simply absent reads as "this order has nothing to print", which is the one thing a failed or closed plan must not say.

### Making the plates that are missing { #assemble }

When the product has a part's model but no sliced plate of it, the plate can be made without leaving the order. Parts that can be printed together stand in one row, for example **No plate for: body × 20, lid × 20 in PETG**, followed by how the product says to print them: layer, walls, infill, supports, nozzle. It says that when its parts have [print parameters](#print-parameters), as those of a [PrintArmy](/features/drukarmy/#prepare) request do; without them the row reads *print parameters not given*, and the profiles decide. Parts that are printed differently stand in rows of their own.

1. Press **Assemble project**. The [assembly window](/features/assemble-project/#for-an-order) opens with the models, their counts and the parameters filled in. Choose how many kits to put into the project and the printer, and press **Assemble**.
2. The row now says *assembled, not sliced* and names the project. Press **Slice**, pick the plates and slice them.
3. The plates stand in the plan. Nothing has to be linked to the product by hand: the project joins it, and so does what is sliced from it.

**Assemble more** makes another project of the same parts, for another printer model, for example.

A plate counts for the line only when it is of the line's material; a plate of another one is named instead. A line without a material takes any plate.

The buttons are there while the order is active. **Assemble project** needs the right to upload to the library (`library:upload`), and **Slice** needs server-side slicing as well. Somebody who cannot see the models in the library sees whose they are instead of the button.

### One kit first { #test-print-first }

When a [PrintArmy](/features/drukarmy/#quality-check) request still needs its quality check, the plan begins with *PrintArmy has not accepted a test print yet. Print one kit first.*, and **Whole plan to queue** says it again before you confirm.

**Only one kit** leaves the plates of one complete kit in the plan and sets the other rows of the request's product to zero. Lines of other products stay as they are, and nothing is queued yet. What is printed already does not count, because after a returned test print you need another one. The button is not there while something of that line is queued or printing.

Once the test print is accepted, press **Rebuild whole draft** to plan the whole batch again. **Plan the remainder** is not enough: it keeps the zeros as your own choice.

Nothing is blocked: you can queue the whole batch before the answer if you are sure of it.

### Printers for this order

**Printers for this order** above the plan lets you restrict one order to selected models, specific machines, or both. When both are selected, a printer must match both lists. The selection does not reserve those machines exclusively: other orders can still use them. If a selected machine is unavailable, the order does not silently expand to other printers.

Saving restrictions keeps existing jobs and files. New planning and assignments use the selection, and a pending job already on an excluded printer waits rather than starting there. Work already claimed for dispatch continues normally.

To move the remaining work, review the proposed replacement first. It lists the replaceable jobs from AutoQueue and printer queues, preserves started and protected work, and shows the new draft. Applying removes only the reviewed replaceable jobs and replaces the working draft; it does not send that draft to print. Review it, then use **Whole plan to queue**. This action requires permission to read and delete all queue jobs as well as edit the order. Orders with restrictions are excluded from automatic cross-model rebalancing; use this reviewed replan instead.

:::note[Paused printers in the plan]
**Include paused printers in the print plan** in the same card is off by default. Enable it to plan for eligible printers after their queues resume, including the work already waiting on them. Rebuild an existing draft to apply the choice. Maintenance, queue errors and AutoQueue opt-outs still exclude printers. The completion forecast uses the actual queue state; this setting neither resumes queues nor starts prints.
:::

### Shared working draft and saved comparison

Edits to counts, files and splits are autosaved to one shared working draft for the order. Adding another file or changing demand preserves those manual decisions. New inputs can leave missing parts, surplus or a source that needs review; BamDude shows that instead of silently replacing your choices. Under **Still unplanned** the forecast lists each missing part by name with how many are missing, and says why when no file can make it – for example **no linked file makes this part**, when the part was deleted from the product after the order line was saved. An explicit zero excludes that file from remainder planning. When the recommendation uses equivalent plates sliced for different printer models, the draft preserves their separate files and counts, including after remainder planning or rebuilding.

**Save plan** confirms a separate comparison baseline. Autosave and reload never move it. For example, save twenty machine-hours, then edit to eighteen and seventeen: the panel shows two and three fewer machine-hours against the same saved plan. Saving seventeen explicitly makes it the new baseline. Calendar comparisons recalculate both variants against the same current farm; different part coverage is labelled and is not presented as an efficiency gain.

**Plan the remainder** previews automatic additions around your protected manual work and current printed/queued/stock facts. Applying replaces the automatic portion rather than adding it repeatedly. **Rebuild whole draft** replaces manual choices too and requires confirmation. Both change the draft only. **Discard draft changes** restores the explicitly saved entries, not old files, order quantities, stock or printer state.

If another editor changes the shared draft, a stale save is refused and your local input stays on screen. Read the shared plan again deliberately to replace it. The editor warns before leaving with unsaved local changes. A changed or missing source remains an addressed issue: review the current source or remove that draft entry; the saved comparison is not silently rewritten.

Adding or editing an order line refreshes the plan's inputs automatically, even if the draft itself has not changed. Your entered counts stay in place. Autosave waits for the current draft read to finish; if reconciling changed inputs fails or the two views still disagree after refreshing, use **Read shared plan again**. A temporary background read failure when returning to the tab does not block editing; the server still validates each save.

### Submitting saved work

If a plan stops with a save conflict, choose **Read shared plan again** and confirm replacing your unsaved edits. A failed read keeps your entered quantities and lets you retry in the dialog. Background refreshes do not interrupt this recovery.

Reslicing a linked file is supported: review the changed source before accepting it. Removing and recreating a product does not clear an order's saved draft. If an order line was removed or replaced, remove its old draft entries or choose **Rebuild whole draft**. Review the proposal beside the plan actions, then **Apply to draft** and confirm; calculating the proposal alone does not replace the draft. The proposal shows how many problem entries will be removed or replaced. Existing queued prints and the saved comparison baseline are unaffected. If the proposal becomes outdated, calculate it again.

Row, line and whole-plan queue actions register an addressed submission. Each committed part creates queue jobs, a durable receipt and the corresponding reduction of the remaining draft together. A lost response can therefore be checked without submitting the same part twice. Reload and server restart never continue a pending submission automatically: read its status, then continue the same operation or cancel only its unsubmitted remainder. Existing queue jobs remain unchanged. In the library’s Calculate dialog, Cancel removes only an order with no submitted work. If jobs already committed, even when their response was lost, the order is kept and the dialog offers Close.

After the first committed part, comparisons and discard against the previous baseline stop: they would otherwise count submitted work as a false saving or restore it to the draft. Finish or cancel the submission; if work remains, explicitly save that remainder to begin a new comparison. Queue cleanup or a failed job does not put copies back into the draft automatically; use remainder planning if demand is still outstanding. **To printer…** remains the independent print dialog and does not consume a draft by matching a file name.

Once everything is queued or printed, **Print plan** shows a brief status instead of a zero-work forecast and planning controls. The editor returns when more work is needed. The saved baseline stays unchanged; pending submissions and unresolved read or source problems remain visible.

Working drafts, saved baselines and receipts are included in full database backups and portable SQLite/PostgreSQL moves. Selective/Git backups do not export them. Restoring a full backup still requires an explicit decision for pending submissions.

The editor reads quantities and the revision from the same shared-draft snapshot. A delayed or failed context refresh cannot put already submitted copies back. The original author alone can continue a pending submission. An administrator with order-update, all-queue update/read rights and current access to every affected source and printer can cancel another author’s unpublished remainder, giving a reason recorded in the order journal; committed jobs and receipts remain unchanged. A reviewed remainder/rebuild applies exactly the displayed entries even if farm load changes before Apply. Leaving with local changes requires an explicit discard decision, including Back and closing the Calculate dialog. Automatic plate-fit candidates omit unavailable draft rows and explicit zero exclusions; choose another file explicitly if needed.

### Alternative files per printer model

The Forecast panel recalculates the selected files and run counts after a short pause while you edit. **Plan machine-hours** come first: ten two-hour runs mean twenty machine-hours whether one printer or five will do them. Queue occupancy, pauses and operator availability affect the completion date, not this nominal slicer-time total.

The date describes the selected work. If the draft covers only 80 of 100 required parts, the panel shows the missing 20 rather than claiming the order will be ready on that date. Missing file times remain unknown. A temporary live-forecast failure leaves known machine-hours visible, and previewing changes neither queues nor stock. The filament estimate follows the same edited files and quantities.

When a part is sliced for two machines there are two files with the same yield, and a plan that picked one of them would hide the other — even where half the farm can print nothing else.

Each row therefore carries a **File** switch listing the other candidate plates whose yield of the parts *this line counts* is identical, each labelled with the printer model its file was sliced for. Choosing one re-does that row's time, filament and cost while the count stays exactly where it was, because the two files make the same parts.

- **To printer…** on such a row asks which machine first, then opens the usual print dialog already holding the file that machine was sliced for, with the printer pinned. A printer in maintenance mode is not offered; an archived one never appears.
- **Split across files** lets you divide one row's count manually. The auto-queue routes each item by the model its file names. The numbers must add up to the row's count, or that row and the whole plan refuse to be sent rather than quietly sending the wrong number.
- A file a row already offers this way is not listed under **Add a plate…**, where it would put the same work on screen twice.

For orders without printer restrictions, **Rebalance across printer models** (Settings → Printing → Auto-Queue Routing) makes the split a starting point: still-pending copies can later move to a free printer of another model that can print them — see [Rebalancing across printer models](/features/auto-queue/#rebalancing-across-printer-models).

### Quantities that fit whole plates

**Adjust without surplus** in a line's plan proposes the nearest quantities the line's plates make exactly, without spare parts, given what the order already has. It searches for six seconds; **Extended search — up to 30 seconds** gives a large order more time, for that one calculation only. An unfinished search says so — *the calculation reached its limit* — and that does not mean no such quantity exists. Applying a proposal checks it again against the farm as it is then, more briefly than the search: if it can no longer be checked in time, or the farm or the order changed, the dialog drops it and asks you to calculate again.

### Sending the plan to the queue

A single row goes to the auto-queue on its own, the whole plan goes at once, or **To printer…** opens the usual print dialog. It opens on the row's copies — on a split row, that file's share — counted as a total: tick several printers of the file's model and the copies are dealt between them, 40 over four printers being 10 each. The number and its mode stay editable there. A row with alternative files asks for one machine first.

Both queue targets fill in the **print options you saved as a preference** (swap macros, calibration and the rest) — the same profile the print dialog reads. The preference is looked up by the chosen printer's model, or, for the auto-queue, by the model the file was sliced for, so one plan spanning two machines reads two profiles. Swap macros stay muted where they would fire twice: on a printer with swap mode off, or for a file that already carries them baked in.

Once queued, a copy belongs to its file's model until rebalancing moves it — automatically with the setting on, or with the line's **Rebalance** button.

### Plate and feed-rule validation

Before creating jobs, the server validates every selected source in that request: the actual plate, its G-code, model, used channels, and required nozzles. If a source is invalid, that request does not create part of the plan while silently omitting the rest.

**Whole file** stays a recipe choice. If the 3MF contains one unambiguous printable plate, the queue receives its actual number, including 2 or 5. Several printable plates need an explicit selection. Choosing Auto-Queue does not make an unsliced recipe printable.

Automatic and named-printer targets receive the same plate requirements. Auto-Queue keeps the exact model of the selected alternative file; quantity, order line, and the split of copies between files stay intact. A multicolor plan is allowed when every channel has its own compatible source. Copy count never grants automatic permission to change colors. See [Filament Routing](/features/filament-routing/).

A production plan does not confirm that a ready printer exists: a valid job can wait for the required filament or printer state. Preparation that never starts a print is not counted as produced parts or a completed print.

---

## :material-file-document-edit: Filing a print under its order

Starting or queueing a **library file** — from the [File Manager](/features/file-manager/), a printer card, the [Queue](/features/print-queue/) page or the [auto-queue](/features/auto-queue/) panel — shows an **Order** field.

- The list holds the open orders that have a line whose product contains this plate, each with the product and **how many prints it still needs**. It is ranked needs-first, then by order priority, then by deadline, then by age. How *much* is still needed does not rank, because sorting by it would starve either the big order or the nearly-finished one.
- The first order that still needs the plate is chosen for you. When none of them needs it, **Without an order** is the default and the candidates stay selectable — printing ahead is legitimate.
- An order whose lines the plate cannot tell apart is offered **once per line**, each labelled with its material. Refusing to guess between two lines is not a reason to hide the choice from you.
- Switching plates re-asks, because a different plate makes different parts. With several plates ticked, the order travels with the print and the **line is worked out per plate**, so two plates of one file can land on two different lines.
- The field appears only where nobody has answered already — the plan block names its own line, and a reprint from an archive keeps the original print's — and only for operators who may read orders at all.

Behind the field, two rules work together. When a queue writer is given an order and the plate belongs to **exactly one** of its lines, that line is recorded for you, the plate's own filament picking between two lines of the same product; where two lines genuinely cannot be told apart, nothing is guessed. And the plan counts queue rows that carry **no** line anyway, resolving each of them the same way on every read — so anything queued before this existed, from the API or from Telegram or by hand, starts counting without anybody touching it.

A print started from the printer's own screen is filed afterwards: the archive editor carries an order picker and a line picker, and the Archives page's **Assign to order** does it for a whole selection.

---

## :material-tray-full: Free stock of parts

A plate makes four lids and the order needed three. The fourth is not a rounding error, it is a thing on a shelf — and this is where it lives.

Stock is a **ledger of movements**, never a counter. A part's balance is the sum of its movements; a product's **kits** are the whole units the shelf can already make — the minimum across counted parts of balance ÷ per unit (a part's own number for the standard variant, when it has one), the same "scarcest part decides" rule that drives a line's progress. Each movement has a reason that decides its sign. Common examples:

| Reason | Sign | When |
|---|---|---|
| **Surplus banked** | + | You pressed **Bank the surplus** on an order, or cancelled an order and gave what it printed to the stock. |
| **Print without an order** | + | A print completed belonging to no order. |
| **Reserved for an order** | − | A line took kits off the shelf. |
| **Individual parts reserved** | − | A line took loose parts, including incomplete kits or additional parts. |
| **Reservation released** | + | That line gave them back. |
| **Hand correction** | ± | You counted the shelf yourself. |
| **Written off** | − | Loose parts written off under a write-off act. |
| **Issued** | − | Loose parts handed to a customer with an issue from the Stock section. |

Only a **counted printed part** — printed, with a per-unit quantity above zero — has stock. Purchased parts are procurement, and stay out of all of this.

### Banking a surplus

**Bank the surplus** sits in the order header. One press moves each line's extra parts onto their products' shelves and tells you what moved. Only the **difference** moves, so pressing it again moves nothing and says so rather than pretending, and you can press it again later when more surplus has appeared. A cancelled order can bank too, and it needs nothing: everything it printed and did not receive is its surplus.

A print that covers what the order has received or banked stays in the order: it cannot be taken out or filed under another one, because its parts are on the shelf already. For the same reason it stays under its line when its parts were received there and that line is of another product.

What you have banked no longer belongs to the line. If you raise its quantity afterwards, those parts do not cover the new units: take them back with **From stock**, or print more.

It is deliberately not automatic. A surplus is sometimes shipped with the order and sometimes scrapped, and only the operator knows which.

:::caution[Surplus is measured against the full quantity of a line]
Kits taken from the shelf lower a line's *need* — and its progress, and its plan — but they never raise its surplus. They are a loan, and releasing the reservation is what gives them back; the button never does. Otherwise the same kits would land on the shelf twice.
:::

### Prints without an order

A print that completes filed under **no** order is credited to stock automatically, good parts only — printed minus defective. The accounting then follows you if you change your mind: file that print under an order afterwards and the credit is taken back; take it back out and it returns. A reversal that would push a part below zero is refused, but the print is still filed — those parts were already spent, and refusing the filing would punish you for the books not balancing.

Changing such a print's status by hand in the archive editor moves the shelf the same way: leaving **Completed** takes the print's parts back, and entering it counts the good ones in; the stock journal notes that the print's status was changed by hand. If those parts were already used, the status still changes and the editor says the stock needs correcting by hand on the product page.

Prints from before this existed are **not** swept up: a farm with years of history would grow a shelf nobody has ever seen. The archive editor offers **Count into stock** for a print that **finished successfully** and belongs to no order, one at a time, when you say so — a failed or cancelled print made nothing there is anything to count.

### Taking individual parts from stock

**Take from stock** can reserve incomplete kits as well as finished products and complete kits. If ten products need A×3 and B×1, taking A30 from stock leaves only B10 to print. When B10 is printed, the receipt uses the reserved A parts to complete the ten products.

The banner names the individual parts and quantities. Reservations belong to the order; simply viewing its plan does not consume free stock. A later delivery offers only the components still missing, including planned additional parts. Repeating the action does not reserve the same parts twice. Cancellation or a reduced quantity returns unused reservations, and the activity journal records what was taken.

### Taking kits from stock

A line for a product with something on its shelf offers **From stock** under the quantity, defaulting to what is available and capped by the line's own quantity. What you take is **reserved for that line**, and every figure counts it as done — the need, the progress bar, the plan and the close-the-order banner — so a line covered from the shelf asks for no prints at all.

The request is trimmed to what is actually there at the moment you save, and you are told when it was: a neighbouring order may have taken the last two while the dialog was open.

The reservation comes back on its own when the line is deleted, when its quantity drops below the reservation, when the order is cancelled, and when the order is deleted. Deleting an order does one thing more: its finished prints stop belonging anywhere, so the parts it did not receive or bank go onto the shelf as order-less prints. Both movements are marked *the order was deleted* in the table. What the order did receive or bank is counted already, so another order you file the print under gets only the rest. A print with nothing left can be neither filed under another order nor counted into stock – take its parts from the shelf.

Deleting a line leaves its prints in the order, and what the line received or banked of them stays used: the other lines, or a new line of the same product, count only the rest. A line whose prints account for goods another line received cannot be deleted until those prints are filed under that line; the message names its product.

Deleting an order or one of its lines takes its waiting jobs out of the order; they stay in their queues. When one of those jobs is being added to another printer, started or changed at that very moment, the deletion answers *The selected jobs changed. Refresh the queue and try again.* and changes nothing.

Three things it deliberately does **not** do:

- a **completed** order gives none of that back — not when it is cancelled, not when one of its lines goes, not when the order itself is deleted, and its prints are not re-credited either: those kits went out inside the units the customer received, and the prints went with them. **One door stays open even then.** Typing a new **From stock** number on a completed order's line still releases the old reservation and takes the new one — that field is the operator correcting what the order took off the shelf, and refusing it would leave a mistake with nowhere to be fixed. The other three doors only dispose of paperwork and say nothing about the parts, which is why they stay shut.
- reopening a cancelled order does not re-reserve, because the shelf may have gone to somebody else in the meantime.
- a **duplicated** order reserves nothing, because a reorder must not quietly empty the shelf.

### The shelf on the product page

The product's **Stock** tab shows the free-parts shelf alongside finished-goods positions and movements: the kit count, a balance for every counted part — zeros included — and the journal with date, part, signed change, reason and note. The journal pages through older movements.

**Adjust** writes a correction as a movement with a note you must supply, never as a silent overwrite, and a correction that would take a part below zero is refused. In the catalog, a product card carries its kit count as a badge when there is anything on the shelf.

Deleting a part removes its ledger; **merging** two parts moves the movements onto the survivor, because a merge says the two were always the same thing. Orders and finished goods that counted the merged part count the survivor from then on, in the same quantity. Deleting a product removes the ledgers of all its parts. Deleting a print leaves its movements alone and simply drops the reference — the parts are still on the shelf.

### The Stock section

**Projects → Stock** opens on **Finished goods**. Each stock position represents one physical kit of a product variant and shows its location, minimum, on-hand, reserved and available quantities. Positions with the same variant can hold different kits: when the count of a part in a product changes, the units made before stay in a position of their own. The position whose kit differs from what the product gives for that variant today says how many parts differ. An order can reserve only a kit that matches its saved parts. The list marks positions below their minimum. Open a position to see its reservations, other configurations and the parts its kit needs. Receive finished units, take stock, reserve them or issue them to a customer. **Assemble** uses free printed parts and adds finished units in one recorded movement.

**Free parts** shows the balance of each part, active order reservations and how many kits each configuration could make. A part with zero units per kit remains visible as *Out of kit*. The **Journal** pages through movements in both ledgers, with filters for product and operation.

An issue from an order or directly from stock creates a numbered **dispatch note**. Its recipient, units and waybill are recorded when the issue is made; the waybill can be edited later. A note made for an order also records the order's external ID as it is then: its basis reads *Order OR-0042 (12345)*, the list of notes shows it beside the order's code and finds the note by it, and a later change of the ID on the order leaves the note alone. Orders can receive finished printed units into stock and issue them in batches, so issuing some units does not close the rest of the order. Stock movements and corrections have separate permissions; see below.

A line is never issued beyond its quantity. If you printed more and want to issue all of it, raise the quantity of the line first.

Pressing **Execute** a second time makes no second note. If the answer got lost on the way, or a colleague has issued the same order since you opened the window, nothing is written and the window shows the document that is there: open it again to issue more. A write-off is guarded the same way.

For an order of a PrintArmy request the window also takes the photos, [reports the parcel](/features/drukarmy/#shipping) and raises the line by what was printed beyond it.

The issue dialog starts from the order's contact, else the customer's main contact. **Pick from contacts** searches the customer's contacts by name, phone (from three digits, however the number is written), delivery details or method, and fills the recipient from the one you pick; it is there for whoever may read the customers (`customers:read`). Whoever may edit them (`customers:update`) also gets a box under the recipient:

- **Save as the customer’s contact** — nobody among the contacts has this name and phone. It adds a new contact at the end of the list; for a customer with no contacts yet it is ticked and the contact becomes the main one. An organisation with many people who receive its goods keeps them all this way.
- **Update the delivery of contact …** — the same name and phone are already a contact, with another delivery method or details. It is ticked: the contact takes the delivery of this issue; its other fields stay.

The contact is written together with the dispatch note, or not at all. A customer's form that was open meanwhile does not remove a contact added this way when it is saved.

**Boxes.** To note how the goods are packed, press **Add boxes** in the same window. Pick a Nova Poshta size under **Box size** or enter your own, then the number of **Identical boxes** and the gross weight of one. If the last box is lighter, **Separate last box** makes it a group of its own. **Units each (optional)** is for the contents: fill it in for every group, and the sum must equal the units you issue. **Save box size** keeps a size for your next issue, up to 50 of them, and **Forget this size** removes it. The dispatch note lists the boxes as they were that day, whatever you change in your sizes later. Leave the boxes out, and the goods are issued as usual.

#### The price of a delivery { #delivery-price }

With the boxes filled in and [your Nova Poshta key and a dispatch location saved](/reference/settings/#nova-poshta), open **Estimate delivery to a Nova Poshta branch** under them. Choose **From**, the city and the branch, and the price is worked out by itself; **Check price** asks again. For a [PrintArmy request](/features/drukarmy/#recipient) the city and the branch are filled in when exactly one match is found, and you can pick others. BamDude first asks Nova Poshta whether both branches work and take every box by weight and size, then shows the estimated price and who pays. The declared value comes from the location and is one sum for the whole shipment; you can change it here for this shipment only. Nothing is booked and no waybill is made. Delivery to a street address is not estimated, and for a parcel locker the price stays unknown.

#### Checking and linking a waybill { #link-waybill }

Once the parcel has a Nova Poshta waybill, open the dispatch note and unfold **Nova Poshta · verify waybill**. Enter the 14 digits and press **Verify and link existing number**. BamDude finds the waybill with your key and compares it with the note: the recipient's phone and, when the note has boxes, their number. If both agree, the number goes into the note and is marked as linked; if not, nothing changes and you read what differs.

This needs [your Nova Poshta key](/reference/settings/#nova-poshta) and the right to issue the order's goods. One number can be linked to one note only. To move it to another note, or to correct it, change the waybill on the note: the old link goes, and the new number can be checked. A waybill can still be typed without this check.

**Labels for the boxes.** Once the number is linked, press **Save Nova Poshta markings**. BamDude takes the carrier's 100 × 100 mm label PDF with your key and keeps it with the note: **Original PDF** as it came, and **Place 1**, **Place 2** and so on, one file for each box. From then on they are downloaded from BamDude, without asking Nova Poshta again. Every page is first checked against the waybill and the number of boxes, and if anything does not match, nothing is saved; take the labels from your Nova Poshta account then. A set holds up to 50 boxes. Only the person who linked the waybill can save and download them. Once the waybill number on the note is changed, the saved labels are no longer offered. The files hold the recipient's details, and so does every backup of BamDude.

**Tracking and what it cost.** Under a linked number the note shows where the parcel is, with the time of the last check. BamDude asks Nova Poshta about half an hour apart until the parcel is received or refused, for up to 45 days; **Refresh Nova Poshta status** asks at once. Below are three sums that are not the same: **Quote** is the estimate made when the goods were issued, **Carrier price** is what Nova Poshta says the delivery costs, and **Sender paid** is what you really paid. Only the last one counts as an expense. Enter it for the whole shipment, all boxes together: 0 means you paid nothing, and an empty field means you do not know yet. Only the person who linked the waybill sees and fills this in. When the waybill number on the note is changed, the payment goes with the old number, and labels of this note still waiting to be printed through Bridge are cancelled.

**Printing the labels on a sheet.** Unfold **Print profiles** on the dispatch note to get one PDF with the labels you need. Add a **PrintArmy** or a **Nova Poshta** row, choose the paper (101 × 101 mm, A4 or A3) and the number of copies, and press **Download PDF**. **Per box** repeats the PrintArmy sticker for every box; Nova Poshta labels always go one for each box. **Several per page** fills A4 with four labels and A3 with eight. To print one box again, enter its number in **Place**. The labels keep their original size: BamDude never shrinks them, so print the PDF at 100 %, without “fit to page”. A label larger than the paper by more than a millimetre is refused. The sheet is made of what is already kept with the note, so save the PrintArmy sticker or the Nova Poshta labels first. Nothing is sent to a printer by itself. To print without the PDF, choose a printer in **Desktop queue** and press **Print via Bridge**: see [parcel labels on Windows printers](/addons/bridge/#windows-parcels).

Give a set of rows a name and press **Save as default** to have it ready on the next note. Profiles are personal, up to 20 of them, and the one saved last comes first. PrintArmy stickers need no Nova Poshta key; without one the Nova Poshta rows are not shown.

### Writing off and issuing in bulk

Two buttons in the Stock section's header work on many rows at once. Both open a picker of what is on the shelves: products in pages, each with its finished-goods positions and its loose counted parts, searchable by product, SKU, part or `SK-` code. Tick a row, tick a product to take all its rows, or tick **Select all on this page**; what you picked stays picked across pages and searches, and the list under the picker sums the rows and units.

- **Write off…** (`stock:adjust`) writes the picked rows off for good under one **reason**, which is required. Each row starts at all its free units — to zero — and can be lowered. Only free units are written off: what an order holds is never touched, and units you reserved by hand are released first (**Release reservation**) if they too should go.
- **Issue…** (`stock:move`) hands several positions and loose parts to one customer in one go, with the recipient, waybill and note as for any issue, and makes one **dispatch note** for all of them. Type a quantity on each row to issue; a row left empty is not issued. A position held by hand appears a second time as *from the manual reservation*, so those units can be issued too. A position's own **Issue** opens this window with that position picked.

If the shelf changed while the window was open — someone issued, reserved or wrote off meanwhile — nothing is written: the window keeps your choice, shows each changed row with its new figure and waits for you to confirm again.

### Write-off acts

Every write-off is recorded as a numbered **write-off act** `WO-…` — the ones from **Write off…** and the ones made in an order's issue dialog alike. The **Write-off acts** tab lists them, searchable by code, reason, order, the order's external ID, product, SKU or part. An act opens as a printable sheet: the organisation, the basis (*Write-off from stock* or the order, with the external ID it had when the act was made), the reason, the lines with their total, **Compiled by** with the name of whoever wrote it off and **Approved by** to sign. An order shows its acts under its dispatch notes on the **Issues** tab, and anyone who may read orders can open an order's act. The journal links each written-off row to its act, and the order's activity names the act of each write-off.

---

## Print parameters by sliced model

In an order's **Print plan**, expand **Print parameters for this order**, select a sliced printer model and enable custom parameters. Each model has independent calibration, timelapse and preheat choices; unsupported controls are hidden. Save before using **Queue** or **Queue entire plan**. Cancel restores the saved choices, and unsaved or saving changes disable those queue buttons.

Only new plan jobs receive the settings. Existing jobs and saved operator profiles stay unchanged; clearing a model's override restores profile inheritance. **To printer…** opens its own interactive print dialog.

Auto Queue keeps the settings for the captured file's sliced model even if you change its routing target to a compatible printer. Editing one job or a batch updates that source model's settings. Rebalancing to a different sliced file selects the new model's entry from the job's saved settings, without rereading the current order.

## Prepared-file auto-ejection

An order can enable **Auto-eject** for newly created queue jobs. This experimental mode is for hardware and sliced files prepared by the operator: the file's finish G-code must perform the ejection. BamDude adds no ejection motion and does not validate that sequence. Enabling requires acknowledgement of the hardware, prepared files and camera calibration; it cannot be combined with Swap Mode.

Calibrate the empty-plate detector for the actual camera and the plate's position after ejection. By default, dispatch waits for a fresh image from that camera. A retained object, unavailable check or changed printer context keeps the job waiting. After a successful auto-eject print, this check may answer its plate-clear gate; ordinary, failed, cancelled or uncertain predecessors still require a manual answer.

The order can adjust the image-difference threshold. It is not a probability of an empty plate, and raising it may miss a retained part. **Skip OpenCV plate check** is an explicit opt-out behind two warnings; jobs then display a red no-check badge, and BamDude cannot verify ejection. Camera errors never enable this option automatically.

Mode and camera policy are copied into each new job. Later order edits do not change existing jobs; copies and repeats retain their saved policy. Details and the operator-supplied reference setup: [prepared-file auto-eject guide](https://github.com/kainpl/bamdude/blob/main/docs/order-auto-eject-mvp.md).

## :material-shield-key: Permissions

The workshop has four sections — orders, products, customers and stock — and each has its own rights. Filing prints under orders is a right of its own.

| Permission | Covers |
|---|---|
| `orders:read` | Orders: the lists, the order page, its plan, forecast, journal, attachments and cover; the customer's name and the contact's name and role. |
| `orders:create` | Creating an order, duplicating one, an order from files. |
| `orders:update` | An order's fields, status, stage, lines, configuration, purchases, attachments and cover; defects recorded from the order; filing future work under it. |
| `orders:delete` | Deleting an order. |
| `orders:file_prints` | Filing any print — past or future, yours, someone else's, or one started from the printer's screen or a slicer — under an open order, moving it to another line, taking it out. It does not let you edit a print's photos, files or notes. |
| `products:read` | The catalog, the product page, its parts, variants, plates and files (as far as the library lets you see them), purchase prices, attachments, export. |
| `products:create` | Creating a product — from scratch, from a file, by import or by duplicating. |
| `products:update` | A product's card, parts, variants, categories, its links to library files and folders, attachments and cover. |
| `products:delete` | Deleting a product, and [merging](#merge-products) it into another one (with `products:update`). |
| `customers:read` | The customer directory: contacts with phone, e-mail, city and delivery; notes. |
| `customers:create` | Creating a customer — also from the order form. |
| `customers:update` | Editing a customer and its contacts; the list of delivery methods. |
| `customers:delete` | Deleting a customer. |
| `stock:read` | Finished positions, the parts shelf, the journal, dispatch notes, write-off acts, the stock tiles. |
| `stock:move` | Moving goods: receipts, reservations, assembly, issues and dispatch notes, taking from stock into an order line, banking an order's surplus. |
| `stock:adjust` | Correcting the books: stocktakes, manual corrections, write-offs, counting an old print onto the shelf, a position's location and minimum. |

**Filing prints.** A past print is filed, moved to another line or taken out of an order by someone with `orders:file_prints`, or by someone who may edit orders (`orders:update`) and may edit that print (`archives:update_own` for your own, `archives:update_all` for any). Future work — the print dialog, the queue, a reprint, a queue job's clone, the plate's «Repeat», Telegram — needs `orders:file_prints` or `orders:update`; without either, a reprint or a clone goes without the order, and the button says so before anything is sent. Nothing new is filed under a closed order. A print whose output the order has taken into stock cannot leave it, and a print in the trash is not filed — restore it first; a batch with one such print moves nothing.

**From other sections.** Linking a library file or folder to products, unlinking it, and moving files when the move changes which products they belong to also need `products:update` (and the library's own rights). A file that lands in a folder linked to products — uploaded, sliced or unpacked from a ZIP — takes the folder's links without asking: the link is a rule its author set for the folder. Taking from stock needs `stock:move`; giving back what an order held when it is cancelled, completed or reduced needs no stock right. A delete asks for the rights of what it really changes: a customer with active orders also needs `orders:update`, a product with stock also `stock:adjust`.

**What you may not read stays empty.** A page of one section shows another section's fields only to someone who may read that section: without `customers:read` an order shows its contact without the phone; without `products:read` the purchase prices are «—». Filtering or sorting a list by a field you may not read is refused. A dispatch note shows the recipient's phone and address and the supplier's bank details only to someone with `customers:read` or `stock:move`; anyone else sees its number, date, order, customer, units and waybill.

For [API keys](/features/api-keys/#permission-model), the **Manage Projects** scope (`can_manage_projects`) carries every workshop write, filing prints and reading customers; reading orders, products and stock rides `can_read_status`. The scope is off on existing keys after an upgrade and is granted per key under **Settings → API Keys**.

**After the upgrade** every group can do what it did before: the old «Projects» rights become the matching rights of all four sections, and Administrators, Operators and Viewers get their default sets. A custom group that held *File prints under orders* without the right to edit orders does not keep it, and a user who had «edit» in one group and *File prints under orders* in another keeps only their own prints — the upgrade log names such groups. A status-only API key no longer reads customers.

---

## :material-database-arrow-right: Upgrading from the old projects

The upgrade migration converts everything in place, in one transaction, and needs nothing from you.

- **Every project becomes one product plus one order** with a single line. Print history stays attached, and every print, queue item and auto-queue item of the project gets that order line.
- **Templates become products** with no order behind them; their attachments are copied across to the product.
- **Files and folders move their links** from projects to products, each print-plan row becomes a plate of the product, and per-part targets and bill-of-materials rows become printed and purchased parts.
- **Old targets are preserved wherever they can be preserved exactly.** Per-part targets become a kit ordered N times, so a product reads as *1 + 1, ordered × 780* rather than *780 + 780, ordered × 1*. A project-level target becomes the order quantity where it divides exactly, and stays at one rather than rounding where it does not. A product whose files were deleted long ago takes its parts from its own completed prints.
- The old budget becomes the order's **price**, the old *archived* status becomes **completed**, and nested projects are flattened.
- **Library files that never recorded what they hold get it filled in** during the upgrade, and tried again at every start for the ones an unreachable network share put out of reach. A product bound to such a file gains its parts the moment its file does.

Gone with the change: plate and per-part targets, project templates, nested projects, project export and import, and the separate bill-of-materials and print-plan tables with their editors. Library files now link to a **product** rather than to an order.

:::note[The shelf starts empty]
Nothing is backfilled into [free stock](#free-stock-of-parts). Which of your historical prints were shipped years ago is not something a migration can know, so the shelf begins at zero and fills from the first order-less print or the first press of **Bank the surplus**.
:::

---

## :material-link-variant: See also

- [File Manager](/features/file-manager/) — linking files and folders to products, and the model card of any 3MF.
- [Per-Printer Queues](/features/print-queue/) and [Auto-Queue Routing](/features/auto-queue/) — where the **Order** field appears when you queue a file.
- [Print Archiving](/features/archiving/) — filing a print under an order after the fact, and counting an order-less print into stock.
- [Spool Inventory](/features/inventory/) — where the filament figures on an order come from.
