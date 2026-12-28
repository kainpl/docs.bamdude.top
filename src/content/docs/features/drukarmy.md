---
title: "PrintArmy"
description: "Connect your own PrintArmy account to BamDude with a code, search the print requests open to you, take one as an order in the Workshop, and choose where its files go"
---

[PrintArmy](https://drukarmy.org.ua) (ДрукАрмія) is a Ukrainian volunteer community whose members 3D print parts for the defenders of Ukraine. Each person using BamDude can connect their own PrintArmy account to it, look through the print requests open to them and take one to print without leaving BamDude: it becomes an order in the Workshop, with its product and its files.

BamDude reads the account's name and code, the print requests and what you have taken. It does two things at PrintArmy, each only when you press for it: it takes a request, and it gives one back. Correcting how many you took, reports and shipping stay on PrintArmy's own site.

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

The tab needs the same **Connect PrintArmy** permission as the card. Requests are read when you open the tab. BamDude stores only what belongs to a request you took: its number and yours, the product, the files, their counts and print parameters. The recipient's address is neither shown nor kept, only the town and region are shown.

---

## :material-hand-extended: Taking a request { #taking }

Open a request and press **Take to print**.

1. **Quantity** starts at the request's minimum batch. Less is possible when you agreed on it with the curator, and so is more than is left – curators often ask for more.
2. **Material** offers what PrintArmy allows for this product, each with what is left of it in your inventory, the one you have most of first. **Colour** starts as the request says.
3. Press **Take to print**. BamDude takes the request at PrintArmy in your name, makes an order in the [Workshop](/features/projects/) and opens it.

:::caution[A taken request is a promise]
From that moment the request is yours at PrintArmy. Editing, cancelling or deleting the order in BamDude tells PrintArmy nothing: if you cannot print it, [give the request back](#give-back). Correcting the quantity, reporting progress and shipping are done on PrintArmy's site.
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

What you took on the site itself, or what was left without an order, stands above the list as **Taken by you: … without an order**. **Create an order** makes the order for what is not shipped yet; nothing is sent to PrintArmy. **Give the request back** refuses it instead.

---

## :material-clipboard-list-outline: The order and the product { #the-order }

The **order** is for the customer *PrintArmy* and carries the product's code and name, the request's number, a link to it, its deadline and priority, and you as the responsible person. It has one line: the product, its variant and the quantity. If ready units are on the shelf and you may move the stock, the line takes them first.

The **product** is made once, with PrintArmy's code as its SKU, the description and the pictures. Every model file becomes a printed part with its count per unit. PrintArmy's variants of one product become options of one variant group, each with its own files, and a part two variants need in different numbers has [a number for each](/features/projects/#composition-printed-and-purchased-parts). Under every part the **Composition** tab shows how PrintArmy says to print it – layer height, walls, infill, material – and the rest when you point at it. BamDude keeps them after the request is long closed.

The next request for the same product uses the product you have. PrintArmy's new counts and parameters are taken over only where nobody changed the value here; otherwise yours stays, and the order says what differs. A product you made by hand is never touched, even under the same code: the new one is then left without the SKU.

The **PrintArmy** block at the top of the order begins with [how the request stands there](#state). Below, it lists the files with their counts and print parameters, shows them loading and says why one did not load. **Retry** loads what is missing; it is for whoever took the request, with the same PrintArmy account connected. **Please note** under the files names what needs your eye: a file that is no model, a count or a parameter that differs, a file PrintArmy changed after you loaded it. In the list of orders such an order has PrintArmy's mark beside its code.

Files come as models, so they still have to be sliced. What you slice or assemble in the product's folder joins the product by itself.

### How the request stands { #state }

The first line of the block says what PrintArmy has: whether the request is in work, done or cancelled, and how many are taken, printed and shipped. BamDude asks PrintArmy when whoever took the request opens the order or comes back to it from another tab or window; everyone else sees the last answer and when it was read.

The order changes only when you say so:

- **The quantity was corrected on the site** – you took the minimum of 100 there and set 10. The block says both numbers and offers **Change to 10**. If the order asks for the product in several lines, it only says the numbers: you choose which line to change.
- **More was taken after the order was completed** – the block says both numbers and offers **Reopen the order**.
- **The request is over** – it was given back, or PrintArmy cancelled it for want of news. If you had shipped nothing, the block offers **Cancel order**; if you had shipped a part, it offers to change the order's quantity to that part. If you want to go on printing, restore the request on PrintArmy's site and check the quantity there: PrintArmy sets it to the minimum batch on top of what was shipped. The block sees it next time.

What a recipient finds defective changes nothing in the order: PrintArmy takes it off its own numbers, and you need not print it again. So once a shipment has been rated, the block shows PrintArmy's smaller numbers but offers no smaller quantity.

### Giving a request back { #give-back }

When it did not work out, press **Give the request back** in the block or above the list of requests, and confirm. What you have not shipped returns to the request for other makers; what you have shipped stays yours. Only the person who took the request can do it, with the same PrintArmy account connected.

The order stays, for its parts may be printed already: cancel it, or change its quantity to what was shipped. It works the other way round too: after you cancel an order, the request is still yours until you give it back. Moving a finished or refused request to the archive is done on PrintArmy's site.

---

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

:::caution[Two servers on copies of one database]
Do not keep both running with PrintArmy connected. They renew the connection with the same key, and the second one to do so closes it for both.
:::
