---
title: "Recording scrap"
description: "Three of the eight lids warped — where the number goes, what it changes on the order, and what is counted for you when you skip an object mid-print"
---

A plate comes off with two of six parts warped. Where do you say so — and what changes when you do?

## What you need

| Feature | Why it matters here |
|---|---|
| [Orders](/features/projects/) | An order's figures subtract defects live: two bad parts are two parts still to print. |
| Defects on the print | Every print keeps its own count — per part when the plate's parts are known, else one flat number. |
| [Telegram](/features/telegram-bot/) | The completion message identifies its printer and run before asking for the count. |
| [Statistics](/features/stats/) | Defects by printer, over any timeframe. |

## Where you say it

1. **On the order page.** Under *Prints*, every card shows `6 · 2 defective`. Its menu has **Defects…**: one counter per part, capped at what the plate made. Save, and the order's *Defective*, *Remaining* and progress move at once.
2. **When you clear the plate.** On the printer card, the finished print's counters sit beside **Clear plate** and **Repeat** — fill in what came out bad and press either; the count travels with the answer. Only the print on the plate can be graded this way, under the same permission as clearing. To record the result without answering the plate yet, press **No defects** at the right of the row — or, once counts are typed, **Confirm: N defective**; the row says *Result recorded* and the plate keeps waiting. That button asks the right to edit the print in Archives.
3. **In Telegram.** The completion message offers **Defects…** with its printer, print and run reference (and **No defects**, except on a printer in [swap mode](/features/swap-mode/), whose print already counts as checked once the plate is swapped). Tap one count per part (0–5), or use *other…* and reply to that exact prompt with a number. **Plate cleared** and **Repeat print** answer only the run named on their card; an old card is refused rather than touching a newer plate.
4. **Later, on any print.** The archive editor keeps its counters for prints of any age.
5. **And when nothing is wrong.** A completed print stays marked **Not checked** in Archives until its defects are recorded — a zero counts — or somebody presses **No defects**: in the print's menu, in its edit dialog, for a selection, beside the plate buttons, or under the Telegram message (a 👍 reaction on that message does the same, a 👎 opens the defects prompt). The **Unchecked** filter lists the prints still waiting. The mark is not a verdict — whether the parts are good is the defect count — it only shows that somebody looked. See [Checking a print's result](/features/archiving/#checking-a-prints-result).

Skipped objects are counted for you: a part you skip from the printer's screen or from BamDude is already in the count when you get there.

## What changes when you do

- **The order's figures.** Defective parts are not usable parts: they come off the line's progress and go back into *what to print next*.
- **The shelf.** A print that belonged to no order was put on the product's shelf when it finished — as *printed − defective*. Record two bad parts the next morning and the shelf gives them up, with a line in the stock journal saying why. If those parts have already gone out of the door, the shelf cannot follow: BamDude says so where you recorded the defects — on the printer card or in the Telegram prompt — and you correct the shelf by hand on the product page.
- **Statistics.** *Defects by printer* shows printed, defective and the rate per machine, so a printer that eats every third part shows up.

:::caution[Surplus you already banked stays banked]
Banking an order's surplus to the shelf is a button, and recording defects afterwards does not un-bank it — the order's *bankable surplus* simply drops to zero. Correct the shelf by hand if the banked parts turn out to be the bad ones.
:::
