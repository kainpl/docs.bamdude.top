---
title: "Assemble Project"
description: "Lay library models out densely and save ready project 3MF files for your printers"
---

Pick models in the [File Manager](/features/file-manager/), and BamDude lays them out on plates and saves **project 3MF files** next to the sources — one per printer you name, each with the printer, process and filament presets already inside, so it opens in Bambu Studio or OrcaSlicer ready to slice.

The layout is denser than a slicer's own auto-arrange: small parts go **into the holes and hollows of larger ones**. A frame with a lid lying inside it takes one place on the plate, not two.

:::tip[Try it without BamDude]
[PlateNest](https://platenest.bamdude.top/) is a free page that lays parts out in your browser: drop STL files, choose a printer and download a project for Bambu Studio or OrcaSlicer. The files are not uploaded. It takes STL only and one printer at a time; OBJ and STEP models, your own presets and several printers at once are in BamDude.
:::

## :material-cursor-default-click: Starting an assembly

- For a single **STL**, **OBJ** or **STEP / STP** file, open its **⋮** menu and choose **Assemble project**. The dialog opens for that file even if you have other files selected.
- To assemble selected files together, tick their checkboxes and press **Assemble project** in the selection bar.
- For an order, press **Assemble project** [in the order itself](#for-an-order): the window opens filled in.

If the selection holds another kind of file (a sliced 3MF, a G-code file), the button is disabled and its tooltip names the files that do not fit — the dialog never opens on a silently shortened list.

The action needs the right to upload to the library (`library:upload`).

## :material-format-list-numbered: Parts

Each selected file is a row:

| Field | What it does |
|---|---|
| **Copies** | How many of this part to place. Up to 2000 copies in one assembly, all parts together. |
| **Fill a plate** | Instead of a number: as many as one plate takes. A filled part gets a plate of its own. |
| **Orientation** | *As in the file*, a quarter turn about X or Y, or *Upside down*. The part is then put on the bed on its lowest point. |

## :material-printer-3d: Printers

**Slicer for presets** starts with your preferred slicer and selects either Orca Cloud or Bambu Cloud for all printer rows. Imported and standard profiles are available with either choice. If a manually chosen or recorded preset is from the other cloud, switch back or choose an available preset before assembling.

Each printer row is a set of three presets — **Printer**, **Process**, **Filament** — from the same lists the [slice dialog](/features/slicer-api/#preset-lists) uses: your local presets, the selected slicer's cloud and the standard ones, grouped by source, with profiles for another printer in a trailing **Other printers** group. **Add printer** adds another row, up to 8. A renamed process or filament preset can inherit its printer and nozzle compatibility from its base profile. Automatic picks prefer suitable profiles from the selected printer's source.

- **Above the rows**, once for all of them: the cloud status with **Refresh**, the **Preset source** segment (**All**, **My Presets**, **Built-in**) and the switches **Only models of my farm** and **Only filaments that are loaded** — the same ones as in the [slice dialog](/features/slicer-api/#farm-filters), and the same remembered choice. The loaded filaments are counted for each row's own printer.
- **In each row**, **Saved settings** fills the printer, process, first filament and bed plate from a [saved set](/features/slicer-pipelines/). **Save these settings** saves the current row's three presets and bed plate to the same list as the Slice dialog.
- **Bed plate** picks the plate type to write into that row's 3MF. A new row starts with the last choice remembered in the browser, or **Textured PEI Plate**. **Textured Cool Plate** is available with OrcaSlicer.
- **A new row** starts on a printer profile with a 0.4 mm nozzle (never on a bare model entry), the process that fits it best and a PLA filament — taken from all the lists, whatever the filters show.
- **Changing a row's printer** picks that row's automatic process and filament again; a process or filament you chose yourself stays.
- **A preset that is no longer in the lists** — the row's printer profile, or a process or filament chosen by hand, from a saved set or by the project being laid out again — holds the row: *A chosen preset is no longer available — choose another one*. It holds until you choose another, or until **Refresh** lists it again, when the row takes it back. An automatic process or filament that disappears is simply picked again.

Every row produces **its own project**, laid out for that printer's print area and saved with those presets. Assembling for an X1 Carbon and an A1 mini at once gives two files with two different layouts.

- **Two-nozzle printers** (H2D, H2C and similar) show **Print with** — *Left nozzle* or *Right nozzle*. Parts are kept inside the reach of the nozzle you choose, and the project is saved with that nozzle pinned.
- Areas the printer cannot print in are left free. On a P1P, P1S, X1, X1 Carbon or X1E no part stands **around** the blocked front-left corner either, not even when it touches nothing there: Bambu Studio refuses to slice a plate with an L-shaped part around it.
- A printer preset that does not describe a print area — a model card rather than a machine preset, or a printer that counts its coordinates from the centre of the bed — shows a warning on its row, and **Assemble** stays disabled until you pick another.

No slicer sidecar is needed for assembling. The presets are read by BamDude itself; the standard ones are fetched from the OrcaSlicer profile repository the first time and kept, so a farm without internet keeps working with what it already has.

## :material-tune: Layout

| Setting | Default | Meaning |
|---|---|---|
| **Gap between parts, mm** | 2 | 0 to 50. |
| **Rotation of parts on the plate** | 90° | Arbitrary Z rotations, or no rotation / steps of 180°, 90°, 45°, 15° or 5°. Saved projects retain their previous choice. Quick assembly keeps 90° by default. Choosing Any angle explicitly samples at 15° in quick mode; long search also tries continuous rotations. A recoverable optional trial failure keeps the best validated layout. |
| **Straighten parts** | on | A part drawn at an angle in its file is also tried lying straight on the plate, and the denser layout is kept. The part may then lie at an angle outside the chosen rotation step; switch this off to keep to the step. With *Do not rotate* and *Only by 180°* parts are never straightened. A project made before this setting existed opens for a re-layout with it off. |
| **Search for a denser layout — up to 5 minutes** | off | Several methods keep the best validated layout. The search budget is shared across printer rows; an attempt in progress may finish a few seconds later. |
| **Centre the group on the plate** | on | Off leaves the parts where the packing put them, starting from the corner. |
| **A separate file for each plate** | off | Off: one multi-plate project. On: a file per plate. |
| **Name of the result** | from the first file | The printer's model is added to the name. A name that is already taken in the folder gets a number, never overwrites. |

## :material-tune-variant: Common settings for a batch

Use **Configure for the whole batch** below the printer rows. Check only the fields you want to replace for every selected process: layer height, walls, top/bottom layer counts and minimum thickness, infill pattern/density, brim type/width and automatic supports. More settings includes surface patterns and seam placement. The choices, and their names in Ukrainian, are those of the slicer selected for the assembly, and only choices a project can carry are offered. Unchecked fields keep each process's own value; machine and material profiles remain individual and saved presets are unchanged.

The counter shows how many common fields are set. **Use profiles for everything** removes them all. Layer height must fit the chosen nozzle's machine profile; an unusable target reports its reason separately. Layer counts and minimum shell thickness apply together: reducing layer height does not force a thinner shell when a minimum thickness is set.

Projects embed these overrides and list them as design settings, so the Slice dialog can carry them onto the selected process. Explicit edits in that dialog win. Re-layout retains the common choices.

A changed outer brim of a fixed width (*Outer brim only*, *Outer and inner brim* or OrcaSlicer's *Mouse ear*) keeps the models its width plus the brim gap away from the bed edge and from excluded areas. The gap between models stays as set in **Gap between parts, mm**: neighbouring brims may merge, as they do in the slicer. An automatic brim and a brim that comes from the process itself reserve nothing, because the slicer decides their width. Support geometry is generated during slicing, so inspect the sliced preview before printing a dense plate.

An infill of 100 % needs a solid pattern in Bambu Studio. When the pattern is a sparse one, such as Gyroid – picked by you or coming from the process profile – the project gets **Rectilinear**, as Bambu Studio itself does.

A brim that needs painting is not offered: Bambu Studio's *Painted* brim is ears painted on the model by hand, not OrcaSlicer's automatic *Mouse ear*. A value the selected slicer does not offer – set before the slicer was switched, or kept with a project laid out again – stays shown with a note until you change it. When the project is assembled for Bambu Studio, such a value is refused for that printer with the reason: the Quarter Cubic, Lateral Honeycomb, Lateral Lattice, TPMS-D and TPMS-FK infill patterns, the *Aligned back* seam and the *Mouse ear* brim. Pick another value, or assemble for OrcaSlicer.

## :material-clipboard-list-outline: For an order { #for-an-order }

An order of the [Workshop](/features/projects/) offers **Assemble project** for the parts [that have no plate yet](/features/projects/#assemble). The window is the same one; it only starts filled in:

- **Kits** multiplies what one unit takes of every part. **What is left** puts in all that the order still needs: without what is printed, is printing, is queued or is taken from stock. When that is too much for one project, the window says how many kits it takes. You can change the count of a single part too; a new number of kits sets them all again. A line of single parts has no kits and starts with what is left.
- **The parts** are those without a plate. A part that has one is named under them, and **Add** puts it in as well. A file that cannot be assembled is named with the reason, for example that it is still loading.
- **Common settings** hold what the product says of printing these parts: layer height, walls, top and bottom layers, infill density and pattern, supports. Change or untick any of them. A line under the settings says what is asked, and another what you choose yourself: the material, the nozzle, the colour, and an infill the slicer has no such name for.
- **The presets** start with a printer whose nozzle suits the parts and a filament of the line's material. If you pick another material, the window warns that the plan will not take such a plate. The next project you assemble on the same page starts with the printer, the nozzle and the bed plate of the one before.

**When the nozzle does not take the layer.** A layer of 0.3 mm may be asked and a 0.4 nozzle allowed, while Bambu Lab's profiles for that nozzle take up to 0.28 mm. The window says so above its buttons, and **Assemble** waits: press **Take 0.28** or choose a printer profile with another nozzle. With several printers the offer is the thickest layer all of them take.

The project joins the product of the order. When the folder it is saved in is not linked to that product, this needs the right to change products (`products:update`); without it the project is saved all the same, and the summary says that you have to link it yourself.

## :material-progress-clock: While it runs

Assembling is a background job in its own worker; you can close the dialog and keep working — the job tracker in the corner follows it and tells you when it is done.

The dialog shows where the job is: waiting behind another assembly, converting STEP files, placing parts for each printer, saving. **Stop** ends it and saves nothing. Once the job has started saving files it can no longer be stopped — a stop at that moment would leave files behind a message saying nothing was saved.

One assembly runs at a time; the next ones wait in a queue.

During long search the dialog shows the best copy and plate counts and elapsed time. **Stop searching and use the best layout** finishes at the next solver boundary and saves normally; **Stop** still cancels and saves nothing. The search only translates and rotates on the plate: no mirroring, scaling or automatic tilting. It may improve density but does not prove an optimum or guarantee an improvement.

## :material-check-circle-outline: The result

The summary lists every printer with a **picture of each plate**, how many of each part landed where, and a link to each saved file. The files appear in the folder of the first selected model.

Beside each saved file sits a **Slice** button. It opens the [Slice dialog](/features/slicer-api/) over the summary — the summary stays, so the other files can be sliced after the first — and the dialog starts on the presets the project was assembled with: that printer, that process and that filament, the very ones you picked even when another source holds a preset of the same name. The button is there when server-side slicing is enabled and you may upload to the library (`library:upload`) — what **Slice** in the File Manager needs.

What you slice from a project assembled here joins the products the project is in, so an [order's plan](/features/projects/#assemble) finds the plates at once.

- A part that fits no plate of a printer — too large for its area, or taller than it prints — fails **that printer only**, and is named with the reason. The other printers still get their projects.
- A printer row whose preset could not be read fails alone, too.
- When you closed the dialog and something did not work out for one of the printers, the tracker asks you to acknowledge it instead of showing a green "done".

**Edit and try again** returns from a completed or failed assembly to the same inputs. It starts no new job and keeps the previous result. Adjust the settings, then press **Assemble** or **Re-layout** to submit another attempt. Moving previous outputs to the trash must be opted into again.

## :material-cube-scan: STEP models

A STEP or STP file is converted on the server before packing, at the precision Bambu Studio imports STEP with, so round surfaces stay round. It needs the same optional component as [STEP thumbnails](/features/file-manager/#step-thumbnails): the Docker image and the Windows installer carry it, a native install chooses it at install time. Without it, a selection with a STEP file is refused with a message saying so, and STL / OBJ assemblies work as usual.

The conversion is strict on purpose. A model is taken only whole: a file that refers to geometry in another file, a surface that is not a closed body, a mirrored assembly the kernel cannot reproduce, or a model too detailed for the limits stops the assembly and **names the part** — a layout is never made without one of the parts you asked for. A STEP file may be up to 64 MB.

## :material-refresh: Re-layout

A project assembled here remembers its parts, quantities, presets, bed plate and layout settings. **Re-layout** opens the same dialog with those values. Change a quantity, the gap or the rotation and lay it out again. The models come from the project itself, so the original STL / STEP files may already be gone.

- **Move the previous file to the trash** (on by default) replaces the old project. It needs the right to delete that file; a file a print job is using is kept. A file in a linked external folder has no trash — it is removed from the library and stays on its share, and the summary says so.
- For a project saved as a file per plate, re-layout works on the whole set and needs every file of it in the library.
- A sliced copy of the project does not carry these values, so it has no **Re-layout**.

## :material-ruler: Limits

| | |
|---|---|
| Files in one assembly | 100 |
| Copies in total | 2000 |
| Printers | 8 |
| Plates in one project | 36 — Bambu Studio and OrcaSlicer open no more |
| Plates with **A separate file for each plate** | 512 |
| Source files together | 200 MB |
| One STEP file | 64 MB |
| Time for one assembly | 15 minutes |
| Assemblies waiting in the queue | 16 |

Single-filament projects only: every part is saved with the one filament preset of its printer row.

## :material-help-circle-outline: When something fails

| Message | What to do |
|---|---|
| *Some parts do not fit this printer* | The named part is larger or taller than the printer's area. Turn it with **Orientation**, or leave that printer out. |
| *… – fits only around the blocked corner of the plate, and Bambu Studio does not slice that* | The part would fit the bed only with its hollow around the front-left corner that has to stay free. Turn it with **Orientation**, or assemble for a printer without such a corner. |
| *This needs … plates, and one project for Bambu Studio or OrcaSlicer holds at most 36* | Turn on **A separate file for each plate**, or place fewer copies and put the rest into a second assembly. |
| *This needs … plates, and one assembly saves at most 512 files* | Place fewer copies and put the rest into a second assembly. |
| *The STEP file could not be converted into a printable model* | Open it in your CAD program or slicer and export it as STL, or as a STEP with all geometry embedded. |
| *The STEP model is too large or too detailed to convert* | Export it as STL at the precision you need. |
| *STEP support is not installed on this server* | Install the STEP preview component — see [Installation → STEP previews](/getting-started/installation/#step-previews). |
| *A source file changed while the project was being assembled — nothing was saved* | The file was replaced during the job. Start again. |
| *Assembling took too long and was stopped* | Fewer copies, coarser rotation steps, or fewer printers in one go. |
| *Layer height … is outside the … range for this nozzle* | A common layer height does not fit this printer's nozzle. Choose a value inside the range shown, or untick **Layer height**. |
| *The machine preset has no usable layer height limits for this nozzle* | The printer preset gives no layer height range to check against. Pick another printer preset, or untick **Layer height**. |
| *The selected brim leaves no printable area* | The brim width plus its gap leave nothing of the bed. Make the brim narrower, or untick it. |
| *Bambu Studio does not support … for …* | The value exists only in OrcaSlicer. Pick another value, or assemble for OrcaSlicer. |

The state of the assembly worker is reported with the other workers by `GET /api/v1/system/info` (`assembly_worker`) and is part of a support bundle.
