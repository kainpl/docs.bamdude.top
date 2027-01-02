---
title: "PrintArmy"
description: "Connect your own PrintArmy account to BamDude with a code, search the print requests open to you, take one as an order in the Workshop, send its test print for the quality check, ship it with a report, and choose where its files go"
---

[PrintArmy](https://drukarmy.org.ua) (ДрукАрмія) is a Ukrainian volunteer community whose members 3D print parts for the defenders of Ukraine. Each person using BamDude can connect their own PrintArmy account to it, look through the print requests open to them and take one to print without leaving BamDude: it becomes an order in the Workshop, with its product and its files.

BamDude reads the account's name and code, the print requests and what you have taken. It takes a request and gives one back only when you press for it. While the order of a request is open, BamDude keeps the [quantity](#state) the same on both sides and tells PrintArmy how much is printed. When you [issue the goods](#shipping), it reports the parcel, and once the order is closed it moves the request to your archive there. If PrintArmy wants a [quality check](#quality-check) first, the photos and a video of your test print go from the order as well.

---

## :material-connection: Connecting { #connecting }

1. Open **Settings → Network → PrintArmy** and press **Connect PrintArmy**.
2. The card shows a code. Press **Open PrintArmy**, sign in there and check that the page shows the same code.
3. Approve it. The card turns to **Connected as …** by itself, usually within ten seconds.

The code is valid for 15 minutes and survives a page reload. Your PrintArmy password is never entered in BamDude.

:::tip[Approved, and the card still waits]
Now and then PrintArmy loses an approval. If the card is still waiting after a minute or two, press **Cancel**, take a new code and approve that one.
:::

The connection is personal: nobody else using this BamDude sees it, and an API key has no access to it. Connecting needs the **Connect PrintArmy** permission (`drukarmy:auth`), which Operators and Administrators have; a group of your own also needs `settings:read` to open the Settings page.

---

## :material-printer-3d: Print requests { #requests }

Open **Libraries** in the sidebar and pick the **PrintArmy** tab. The list is PrintArmy's own: it is already narrowed to your role there and to what the printers in your **PrintArmy** profile can print, not the printers in BamDude. Only requests for filament printers are shown. If that profile has no printer or no country, the page says which one to add.

- **Sections** – Engineering, Medical, Mock-ups, International and Quality control, with the number of requests in each where PrintArmy counts them.
- **Search and sorting** – search by the request's number, the product's code or Ukrainian name, or the code of whoever created the request; sort by urgency, creation date, what is left, or deadline. Emptying the search box shows the whole list again.
- **Filters** – material, minimum batch, model size, *Fits a printer*, difficulty, nozzle, colour, region, *Only with my quality check passed* and *Only without post-processing*. On a narrow screen they open with the **Filters** button.
- **Minimum batch** – the most the whole minimum batch may weigh, in grams: type 700 to see only what 700 g of filament is enough for. Requests whose weight PrintArmy does not know are not shown then.
- **By the filament I have** – the list under the weight, with what is left in your inventory, built-in or Spoolman: each material with all its spools added up, then its colours. Pick one and BamDude fills in the material, the colour and the weight. With a colour, requests for *Any* colour are found as well, and for *Dark* or *Light* when your filament is plainly one of them. Only materials the section asks for are listed; support filament is left out, and a multicolour spool or one of a colour PrintArmy has no name for counts only in its material. The list needs the `inventory:read` permission.
- **Fits a printer** – the printer models of your farm: pick some to see only what fits them. PrintArmy compares every side of a model with one number, so a printer counts by the smaller side of its plate: 180 mm for an A1 mini, 256 mm for a P1S, 320 mm for an H2D. With several picked, the largest counts. The list needs the `printers:read` permission.
- **Requests for you** – above the list: the requests for your groups, for the models or makers of your printers, and the ones PrintArmy has pinned for everyone. They are not repeated in the list below.

The list grows as you scroll it. A card shows the picture, the urgency, the priority PrintArmy gave the request (*Increased*, *High* or *Highest*, also the colour of the card's frame), the day it is needed around, how many pieces are needed and the minimum batch, with its weight. The day is a guide, not a limit: a request whose day has passed is still open. The bar shows how far the request is: shipped, printed, taken, and still free. Click the picture or the name for everything else: more pictures, the print parameters, the description and the instruction files. The files open on PrintArmy's site, so sign in there in the same browser first.

To take a request, press **[Take to print](#taking)**. **Open on PrintArmy** shows it on the site.

:::note[Not the newest second by second]
PrintArmy refreshes its list every ten minutes and its counts every hour, so a request somebody has just taken may still be shown.
:::

The tab needs the same **Connect PrintArmy** permission as the card. Requests are read when you open the tab. BamDude stores only what belongs to a request you took: its number and yours, the product, the files, their counts and print parameters, your parcels and the photos of the batch. The list shows only the recipient's town and region; the address is read when you [ship](#recipient) and kept in the dispatch note alone.

---

## :material-hand-extended: Taking a request { #taking }

Open a request and press **Take to print**.

1. **Quantity** starts at the request's minimum batch. Less is possible when you agreed on it with the curator, and so is more than is left – curators often ask for more.
2. **Material** offers what PrintArmy allows for this product, each with what is left of it in your inventory, the one you have most of first. **Colour** starts as the request says.
3. When your Workshop has a product with the request's code already, the window names it: the order will be [for that product](#known-product). Tick **Create a separate product** if it is another one.
4. Press **Take to print**. BamDude takes the request at PrintArmy in your name, makes an order in the [Workshop](/features/projects/) and opens it.

:::caution[A taken request is a promise]
From that moment the request is yours at PrintArmy. If you cannot print it, [give it back](#give-back): cancelling the order offers that too. Deleting the order tells PrintArmy nothing.
:::

If PrintArmy does not answer, or the connection breaks on the way, nobody knows yet whether the request is yours, and the window says so. **Retry** first looks through your takes and takes the request only if it is not there. If the request was taken and only the order failed, the window offers **Create an order**.

If you already have some of a request, whether from a lost answer, another device or PrintArmy's site, **Take to print** takes nothing yet. The window says how many of it you still have to ship and offers **Open order**, or **Create an order** when there is none. To take more on top of that, press **Take … more**: it becomes an order of its own.

What you have shipped in full does not count. While the request still needs makers, press **Take to print** again and it is a new take with a new order.

Requests of the **International** section are taken on PrintArmy's site: press **Open on PrintArmy**.

Taking needs **Connect PrintArmy** and the rights to create orders, to create and edit products and to upload to the library (`drukarmy:auth`, `orders:create`, `products:create`, `products:update`, `library:upload`). Operators and Administrators have them all.

:::note[«This PrintArmy connection does not let BamDude take requests»]
What a connection may do is fixed when it is approved. Disconnect the account on the card and connect it again.
:::

### Taken on PrintArmy's site { #taken-there }

What you took on the site itself, or what was left without an order, stands above the list as **Taken by you: … without an order**. **Create an order** makes the order for what is not shipped yet; nothing is sent to PrintArmy. **Give the request back** refuses it instead and moves it to your archive there.

**You print it already.** If you started on a request before you connected PrintArmy, press **Link existing order** beside the take instead and pick the order. Offered are active orders with one product and something left to issue that belong to no other take. What the order has issued must equal what PrintArmy has as shipped; those parcels count as reported and are not sent again. If the two quantities differ, the order asks you after the link which of them to keep. The order goes on with your own files: BamDude neither loads the request's files for it nor tells you when they change. Linking needs `orders:read` and `orders:update`.

A parcel of a deleted order whose report has not reached PrintArmy yet stands here as well, with its [buttons](#report-stands). No new order can be made of that request until the report has gone or you press **Do not report**: otherwise the same units would be printed again.

---

## :material-clipboard-list-outline: The order and the product { #the-order }

The **order** is for the customer *PrintArmy* and carries the product's code and name, the request's number, a link to it, its deadline and priority, and you as the responsible person. It has one line: the product, its variant and the quantity. If ready units are on the shelf and you may move the stock, the line takes them first.

The **product** is made once, with PrintArmy's code as its SKU, the description and the pictures. Every model file becomes a printed part with its count per unit, and a ready 3MF becomes [the parts on its plates](#ready-3mf). PrintArmy's variants of one product become options of one variant group, each with its own files, and a part two variants need in different numbers has [a number for each](/features/projects/#composition-printed-and-purchased-parts). If you add options of your own to that group, tick **Every value needs its own part** in it, so that one without parts yet [cannot be ordered](/features/projects/#combinations). Under every part the **Composition** tab shows how PrintArmy says to print it – layer height, walls, infill, material – and the rest when you point at it. BamDude keeps them after the request is long closed, and you can [change them](/features/projects/#print-parameters).

The next request for the same product uses the product you have. PrintArmy's new counts and parameters are taken over only where nobody changed the value here; otherwise yours stays, and the order says what differs.

### A product you made yourself { #known-product }

A product of your own is used too, when PrintArmy's code is one of its [SKUs](/features/projects/): it is the same product, so the request's variant is added to it instead of a second product being made. The window says so before you take. With **Create a separate product** ticked a new product is made without the SKU, and later requests with this code go to that one.

If a request has already made a second product of something you have, [merge it into yours](/features/projects/#merge-products): the order moves with it, and later requests with this code go to your product.

- **Variant.** The options your SKU stands on are chosen for the order, and stay chosen for the next ones when you rename that SKU or remove it. PrintArmy's variant goes into your variant group of the same name – *Weight* and *Weight, g* are the same – and an option that is there already is used. When you have no such group, or the variant differs in several things at once, BamDude adds a group of its own.
- **Parts.** A part is recognised by the name of its file, also when you saved the file from PrintArmy's site and it has a number in front. Such a part is used as it is, with what you have sliced for it. For the other files new parts are added; if one of them is a part you have under another name, merge the two. When a file has the name of a part that only your other variants have, the new variant takes that part, and **Please note** names it: check that it is the same model.
- **What stays.** The name, the description, the pictures, your counts and your earlier orders do not change. Where a variant you had differs from PrintArmy's list, the difference goes into the new order's line, and **Please note** names it.

### Ready 3MF projects { #ready-3mf }

A request often gives a project with everything laid out instead of single models. The order is made before the file has loaded, so at first one part of the product stands for the whole file. As soon as the file is here, the parts on its plates take that part's place, in the product and in the order, each with its count per unit. The order's journal says so.

The block names what the file gives one unit, under the file's name:

- **Counted once.** PrintArmy often gives a model and the project with that model in it. The part is then *counted by its model*. A second project with the same contents, laid out for another printer, adds nothing: *the same contents as in …*. Slice whichever suits your printer.
- **Changed by hand.** If you had renamed that one part or changed its count, it stays yours, and the file goes on being counted by it. **Correct the kit in the order's line** opens the line.
- **Something is issued, assembled or received already.** The order then keeps the kit it was begun with; later orders of the product get the parts.
- **The order's line cannot be changed now.** A [recount correction](/features/projects/#recounting-actual-loose-parts) in the line keeps its kit as it is. Undo the correction, and the parts come by themselves within ten minutes.
- **The contents were not read.** Some files do not name what stands on their plates. Slice such a file, and what is sliced of it becomes the parts of the product. When only a [new version](#updated-files) of the file does not name them, the order keeps the parts it has.

:::tip[Not what you expected?]
Look at the parts on the product's **Composition** tab. A part you have under another name can be [merged](/features/projects/#composition-printed-and-purchased-parts) with yours, and a count can be changed: what you change stays.
:::

The **PrintArmy** block at the top of the order begins with [how the request stands there](#state). Below, it shows the files [by what can be printed together](#prepare), says which are still loading and why one did not load. **Retry** loads what is missing; it is for whoever took the request, with the same PrintArmy account connected. **Please note** under the files names what needs your eye: a file that is no model, a count or a parameter that differs. In the list of orders such an order has PrintArmy's mark beside its code.

**Request card** in the head of the block opens the request as PrintArmy shows it now, with its pictures, description and instructions, also when it needs no more makers. It is read with your own connection; without one there is the link to the site.

### From the files to the plates { #prepare }

Files come as models, so they have to be put on plates and sliced. The block shows the models that can go into one project together, and says once what PrintArmy asks for all of them: layer, walls, infill, supports, material, nozzle, colour. Models with other parameters stand in a group of their own.

1. Press **Assemble project**. The [assembly window](/features/assemble-project/#for-an-order) has the models, their counts and PrintArmy's parameters in it already; you choose the printer and the number of kits.
2. Press **Slice** when the group is assembled.
3. The plates appear in the order's [plan](/features/projects/#assemble), where the same buttons stand, and from there they go to the queue.

:::tip[PrintArmy asks for a layer your nozzle does not take]
A request may ask for 0.3 mm and allow a 0.4 nozzle, while Bambu Lab's profiles for that nozzle take up to 0.28 mm. The window says so before you start and offers the nearest height; or choose a profile with a 0.6 nozzle.
:::

Under a group the block names what is made of it already. A plate with another layer height, or made of an [earlier version of a file](#updated-files), still counts, and the difference stands beside its name; **Assemble more** makes a new one. When you take the same product again, its plates are there from the first minute.

**Other files** are what is not assembled. A [ready 3MF project](#ready-3mf) is sliced as it is: press **Slice** beside it, and its plates stand in the plan. Documents have no button.

The files belong to whoever took the request. A colleague who may not see them in the library sees the groups and **Files are with …** instead of the buttons.

### Files PrintArmy has changed { #updated-files }

Once a day BamDude compares the files of the requests in work with PrintArmy's. A file changed there is marked **PrintArmy has another version** in the block, and you are told of it once.

**Load the new version** puts the new file in the place of the old one in the library: its name, its folder and its links to parts stay, for every order that uses it. Nothing is replaced until you press it, so a batch you have begun can be finished from the old file. What you had sliced from it stays as it was: slice the new version yourself. When a new version of a ready 3MF holds other parts, the block says so, and [you decide](#list-changes) whether the order takes them.

The version before is kept: open the file's details in the library and press **Return the previous version**. The mark then comes back.

The button is for whoever took the request and needs the right to change that library file. When the new version cannot be loaded, the block says why beside the file: PrintArmy put a file of another type in its place, for example, or somebody changed the file in a network folder since its last scan.

### Changes in the list of files { #list-changes }

A curator can add a file to a request that is being printed, take one off, or change its count or its print parameters. BamDude looks once a day and tells you once. The order itself does not change until you say so: the block names the changes, for example **PrintArmy's list of files is different: added 1, another count of 1**. **Check the list** looks at once.

**Review** opens them with a tick at each:

- What is ticked goes into the order's line, into the product and into the library, where a new file starts to load. A part taken off the list leaves the order; in the product it stays.
- What has no tick stays as it is here. It is not brought up again until the list changes once more; the block says in grey how many files differ, and **Review** opens them again.
- A count you changed in the line yourself is shown beside PrintArmy's and has no tick at first; a part you took out of the line stays out, and a file PrintArmy adds for it has no tick either. Print parameters you typed stay yours.
- Models that come in place of a ready 3MF, or beside it, are the parts the order has already, so what is printed counts on.
- Under the changes stands what the ticks do: how many complete kits there are now and will be then, which parts still have to be printed for them, what is left over, and what number of printed units PrintArmy gets.

Press **Apply**, or **Leave as it is** with no tick at all. If the list or the order has changed while the window was open, nothing is written, and the window shows how it is now. When the line cannot take the changes, for example because of a recount correction in it, the window says why; you can still leave the order as it is.

**Units with the old kit are issued or assembled already.** The order then stays with it, for what is shipped was made of it. The window says how to print the rest by the new list: ship what is ready, lower the taken quantity to what was shipped and take the request once more. The new order gets the new files, and what is printed here and left over can be [given to the stock](/features/projects/#free-stock-of-parts) and taken from there.

**A file taken off the list is never deleted.** It stands last in the block as *Removed at PrintArmy – this order does not need it*, and its copy stays in your library. When no request of the product lists it any more, the copy gets the tag **Not current** there.

Only whoever took the request can open the changes, with the rights to change orders, to create and change products and to upload to the library.

### How the request stands { #state }

The first line of the block says what PrintArmy has: whether the request is in work, done or cancelled, and how many are taken, printed and shipped, with those found defective. BamDude asks PrintArmy every half an hour, and at once when whoever took the request opens the order or comes back to it from another tab or window.

**The quantity is one number on both sides.** Change it in the order, and about a minute later it is at PrintArmy; the minute is there so that a line you are still editing is not sent halfway. While PrintArmy does not answer, the block says that the number has not been sent yet, and BamDude sends it as soon as PrintArmy answers. Change it on PrintArmy's site, and the order's line follows, with an entry in the order's journal. The order's number is the sum of its lines of this product, in any variant; a line of single parts does not count.

**BamDude asks when it cannot tell what is right.** The block then shows both numbers and a button for each side, for example **Keep 20 as here** and **Use 16 as at PrintArmy**:

- both sides changed since they last agreed, or it is not clear who changed the number;
- your number would close the request at what is already shipped, or would add to one that is finished;
- the line cannot take PrintArmy's number, for example because more units are already issued: the reason stands beside it;
- the order has several lines of the product: PrintArmy's number is then yours to put into one of them.

Whoever may change orders can answer. BamDude acts with the connection of whoever took the request, so a colleague needs no account at PrintArmy. When that connection no longer works, the block says whose it is.

**What is printed is reported** once the [quality check](#quality-check) is passed or was not asked for: units whose every part is printed or taken from stock. If you type a larger number on the site, it stays.

**The request does not lapse during a long print.** PrintArmy cancels a request nobody seems to work on. While the order is being printed or waits in the queue, BamDude tells PrintArmy once a day that it is in work; a queue from which nothing has been printed for three days no longer counts as work. When nothing goes on, the block says on which day, or the day after it, PrintArmy cancels the request, and **Keep it** puts that off.

**When the request is over** – given back, or cancelled by PrintArmy – the order stays as it is. If you had shipped nothing, the block offers **Cancel order**; if you had shipped a part, it offers to change the order's quantity to that part. If you want to go on printing, press **Restore at PrintArmy with …**: the request is yours again, for the quantity of your order. If it has found its makers meanwhile, it stays done there, with your number, and the rest can be shipped with it all the same; the block says so before you press. Only the person who took the request can restore it. When more is taken after the order was completed, the block offers **Reopen the order**.

**Defective units change nothing in the order.** What you have shipped closes your promise: PrintArmy takes the defective ones off its own numbers, and you need not print them again. The block only says how many there were.

### Being told { #news }

Whoever took the request finds it in the [inbox](/features/notifications/#the-notification-centre), once: the curator accepted or returned the test print, it was refused or has not gone for an hour, the quantity, a file or the list of files changed at PrintArmy, a number needs a decision, the request will be cancelled in a day or was cancelled or closed, a parcel's report was not accepted or has not gone for an hour, the connection ended. To get the same in Telegram, by e-mail or elsewhere, switch on the event **PrintArmy Request** there; those channels are told of everybody's requests.

### Giving a request back { #give-back }

When it did not work out, press **Give the request back** in the block or above the list of requests, and confirm. What you have not shipped returns to the request for other makers; what you have shipped stays yours. Only the person who took the request can do it, with the same PrintArmy account connected.

The order stays, for its parts may be printed already: cancel it, or change its quantity to what was shipped.

It works the other way round too. When you cancel an order, the window offers **Give the request back to PrintArmy**, ticked at first. BamDude gives the request back before it cancels the order: if PrintArmy does not accept that, the order stays active and nothing goes to the stock. Without the tick the request stays yours and stands above the list of requests as one [without an order](#taken-there).

---

## :material-clipboard-check-outline: The quality check { #quality-check }

When you print a product for the first time, PrintArmy may ask for a test print: one kit, which its curator accepts or returns by your photos. The first line of the block then says **Quality check needed**, and the **Quality check** section under it sends the test print and shows the answer. Until the curator accepts it, PrintArmy takes neither the printed quantity nor a parcel's report. Whoever PrintArmy does not check – its curators, for example, or those who passed the check of this product – sees none of this.

1. Print one kit. In the order's plan [**Only one kit**](/features/projects/#test-print-first) leaves just the plates of one.
2. Take photos that show its surface, its edges and where the supports were. You can do it from your phone: open the order there and press **Add a photo** under **Photos and a video of the test print**.
3. Press **Send a test print…**. The photos you added are picked already: at least two are needed, up to ten go at a time. A [video](#check-video) is optional.
4. Check the print time of one kit and the comment. The time comes from the sliced plates. The comment names the printer, or is the one PrintArmy has already, because what you send replaces it.
5. Press **Send**.

You need not wait: the test print goes in the background, and the block says which file is on its way. If PrintArmy does not answer, it waits and goes by itself; if the connection ended, it goes once whoever took the request connects again. Nothing arrives twice: when PrintArmy does not answer about a file, BamDude first checks for a few minutes whether that file arrived, and the block says so. If PrintArmy refuses it, the reason stands in the block, with **Change…**, **Retry** and **Do not send**. **Change…** and **Do not send** also stop the file that is on its way; what has arrived by then stays with the curator. Completing or cancelling the order stops its test print too, and it does not go by itself when the order is opened again.

Sending needs the right to change orders (`orders:update`). A colleague needs no account at PrintArmy: the test print goes in the name of whoever took the request, and the window says whose.

What you send on PrintArmy's own site counts too: the block says how many photos and videos the curator has, and you can send some there and the rest here.

### A video of the test print { #check-video }

MP4, MOV, WebM and MKV are accepted, up to 3 minutes and 500 MB. BamDude turns the video into an ordinary MP4 of 720p at most, without the place it was taken at, the phone's model or the date, and deletes the original. That goes on in the background, one video at a time, and on a slow server it can take long. You may close the page or send the test print meanwhile: it goes as soon as the video is ready.

A video does not replace a photo: two photos are needed with it as well. The curator may show it to other makers on the product's page.

Videos need `ffmpeg` on the BamDude server; photos can be added without it. Behind a reverse proxy, let through [uploads of 500 MB](/getting-started/reverse-proxy/#big-3mf-uploads-return-413).

### The curator's answer { #check-answer }

- **Accepted.** The block says **Test print accepted**, and you can print the batch. The check is passed for every request of this product you take. The photos you add from now on are for the [next parcel](#batch-photos).
- **Returned.** The block lists the reasons, with **How to fix it** where PrintArmy has an article about one, and the curator's words. Print a new kit and press **Send a new test print…**.
- **Asked for more.** While the curator has the test print, **Send more…** adds a photo or a video to it. Mind a video: if the curator accepts the test print while the video is still on its way, the video sends it back for a check.

**Earlier tries** keep the photos, the comment and the answer of each test print sent from here.

:::caution[Record the defects of a returned kit]
BamDude counts a returned kit as good until you [record the defects](/scenarios/recording-defects/) in its print. Without that the plan makes one unit too few.
:::

If one of two requests of the same product was returned and the other accepted since, one photo opens the returned one again, and the window says so. Take it of a good kit: another refusal would take the passed check away.

---

## :material-truck-delivery-outline: Shipping and closing { #shipping }

Open **Stock & issue…** in the order, or press **Send…** in the **PrintArmy** block. You issue the goods as for any order, and as soon as units of the request's product are among them, the window has a **PrintArmy** section:

1. Check the [recipient](#recipient) and write the waybill, or add it later.
2. **Report to PrintArmy** is ticked. Leave it so, and choose **Nova Post** or **Another way**.
3. Add **Photos of the batch**: at least one, up to ten. A comment for the curator is optional.
4. **Copy the description** gives you the words for the parcel's contents, and **How to pack** opens PrintArmy's instructions.
5. Press **Execute**.

The dispatch note is made at once, and the report follows it. The window shows PrintArmy's number of the report when it is there; you need not wait for it. The report counts the units of the request's product; other goods of the same note are not in it. Less than the minimum batch may be shipped, and so may one request in several parcels.

**Printed more than ordered.** The line then says **Printed 5 more than ordered**, and **Add 5 to the order** raises it, so that you can issue them all. PrintArmy gets the new quantity before the report.

**Without a waybill.** With **Another way** the number becomes PrintArmy's own code: write it on a slip and put it into the box. A waybill you add to the dispatch note later takes its place.

**Without a report.** Take the tick off, and the goods are issued as usual; a report can be sent later from the order. Until the [quality check](#quality-check) is passed there is no tick, and the window says why.

**The parcel sticker.** Once PrintArmy has the report of a Nova Post parcel, **Parcel sticker · 101 × 101 mm** beside the parcel makes a PDF with the request, the product and quantity, the recipient and the waybill as a barcode. **Open sticker PDF for printing** or **Download** it, and put a copy on every box of the parcel. The dispatch note needs the recipient's name, phone and address and the same waybill as the report. Nova Post's own marking goes on each box as before.

Issuing and reporting need the rights to change orders and to move stock (`orders:update`, `stock:move`). A colleague needs no account at PrintArmy: the report goes in the name of whoever took the request, and the window says whose.

:::note[Pressed twice?]
When the answer got lost on the way and you press **Execute** again, no second dispatch note and no second report are made: the window shows the note that is there. To issue more, open the window again.
:::

### The recipient { #recipient }

BamDude reads the recipient from PrintArmy each time the window opens and fills in the name, the phone and the address; you can correct them. What does not fit the fields stands beside them under **PrintArmy also says**. The city and the branch also go into the [price of the delivery](/features/projects/#delivery-price). The address is written into the dispatch note and nowhere else, and such a recipient is not saved among the customer's contacts.

### Photos of the batch { #batch-photos }

You can take the photos before you issue: open the order on your phone and press **Add a photo** under **Photos for the next parcel**. The window at the computer then has them ready, and you untick what should not go.

PNG, JPEG and WebP up to 20 MB are accepted. BamDude keeps a reduced copy without the data of the camera, so the place a photo was taken at goes nowhere. The photos stay with the order after it is completed or cancelled and go into a backup, and so do the photos and videos of its test prints; a deleted order takes them with it.

### The parcels { #report-stands }

The **PrintArmy** block lists every parcel: its dispatch note, the units, the waybill, where the parcel is, how the recipient rated it and its photos. A report that has not gone yet says why.

- **PrintArmy does not answer, or the connection ended.** The report waits and goes by itself, however long that takes. You can complete, cancel or even delete the order meanwhile. If a request was cancelled before its parcel's report went, PrintArmy still accepts it and counts the parcel.
- **PrintArmy did not accept it.** The reason stands beside the parcel. **Change…** corrects the waybill, the way of sending, the photos and the comment; **Retry** sends it again; **Do not report** leaves the note without a report.
- **The waybill is already in another report of this request** – two batches went in one box. **Send without the waybill** puts the number into the comment instead; the dispatch note keeps it.
- **There is a report of as many units on the PrintArmy site**, and no dispatch note here is of it. BamDude cannot tell whether it is the same parcel, so it names that report – its code, waybill and date – and asks: **Yes, it is this one** or **No, send this one**.

**The waybill** is one number on both sides. Add it to the dispatch note later, or on PrintArmy's site, and the other side gets it. If the two differ, both are shown and nothing is overwritten; your next change of the note goes to PrintArmy.

**Reported on PrintArmy's site.** A parcel you reported there stands in the list as **On the PrintArmy site**. **Write the dispatch note** opens the issue window with its quantity and waybill and sends no second report. When its note exists already, press **This is DN-…**.

### Closing the request { #closing }

When everything taken is shipped, PrintArmy marks the request done. Once the order is completed too and every report is there, BamDude moves the request to your archive at PrintArmy. If you bring it back from the archive there, BamDude leaves it alone.

When you complete an order and less is shipped than taken, nothing happens at PrintArmy until you decide. The block says how many are taken and shipped; **Close the take: the other … go back to the request** leaves you what you shipped, and the request is done, not refused.

---

In **Assemble project**, choose **Split STL** when the file has separate parts. Check the previews and the proposed names, tick the confirmation and press **Update this kit**. Each part appears separately in the order, takes the original model's count per kit and gets its own plates. Large STLs are checked when you press **Split STL**.

A later order using the same STL uses the names already saved for those parts and keeps print settings edited by hand. If the library file gets a new version, choose **Split the new STL version** and check which solid goes with each name before confirming. The quantity taken from PrintArmy stays the same.

## :material-folder-outline: Where the files go { #files }

Each person chooses it on the card, under **Where the files go**:

| Choice | Who sees the files |
|---|---|
| **My folder "PrintArmy"** | You, and whoever may see the whole library. This is the choice to begin with. |
| **Shared folder "PrintArmy"** | Everyone on the farm. |
| **Another folder** | Everyone who reaches that folder; pick any you may write to. |

In it BamDude makes a folder for every product, named by its code and name – *W12345 Initiator case* – and one inside it for each variant; a file several variants need lies in the product's folder. Rename or move these folders as you like: BamDude remembers the folder, not its name. A change of the setting applies to requests taken after it; what is already there stays.

Files load in the background, one after another, up to 512 MB each, and always as files of their own, even when the library already has the same model. Files that are no model, such as a PDF, go to the same folder.

:::caution[Not for sharing]
PrintArmy forbids passing its files on. Keep them inside the farm.
:::

---

## :material-clock-outline: How long it lasts { #how-long }

PrintArmy ends every connection 90 days after it was made. The card shows the date and, in the last two weeks, a reminder. To start a new 90 days, disconnect and connect again.

When the connection has ended, or you revoked it at PrintArmy, the card says so and offers **Connect again**.

PrintArmy keeps **one** connection to BamDude for an account. If you connect the same account to two BamDude installations, they share it: disconnecting one disconnects the other.

---

## :material-link-off: Disconnecting { #disconnecting }

Press **Disconnect** on the card and confirm. BamDude forgets the connection and asks PrintArmy to close it. If PrintArmy does not confirm, the card says so; open the [security settings](https://app.drukarmy.org.ua/profile/security) of your PrintArmy account and remove BamDude under the connected applications.

You can also remove BamDude there at any time.

---

## :material-backup-restore: After restoring a backup { #after-a-restore }

A backup carries the connection as it was on that day. PrintArmy closes a connection whose old key is used again, so after restoring an older backup the card may say that the connection ended. Connect again. Orders, products and files made of requests are restored with the rest of the backup; a file that was still loading is offered with **Retry**.

After a full restore BamDude asks PrintArmy nothing by itself: if the old farm is still running, the restored one would close its connection. Every administrator is told in the inbox. If the old farm no longer runs, open **Settings → Network → PrintArmy** and press **Resume the sync**; it needs the `settings:update` permission. Until then the orders show the numbers of the backup, and test prints and reports of parcels wait. What you press yourself – taking a request, giving one back, answering which number is right, sending a test print, issuing goods with a report – still goes to PrintArmy. The recipient is then read only when you press **Fill in from PrintArmy** in the issue window.

If the backup was made before a parcel was reported and the old farm has reported it since, BamDude finds that report by its waybill, or asks whether it is the same parcel.

:::caution[Two servers on copies of one data folder]
Do not keep both running with PrintArmy connected. They renew the connection with the same key, and the second one to do so closes it for both. BamDude notices a restore, but not a folder or a database copied by hand: disconnect PrintArmy in the copy first.
:::
