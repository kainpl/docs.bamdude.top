---
title: "Slicer API (server-side slicing)"
description: "Slice STL and 3MF files with OrcaSlicer or Bambu Studio – installed on the computer or in a Docker container – and get a printable .gcode.3mf back without leaving BamDude"
---

BamDude can slice STL and unsliced 3MF files **on the server** with **OrcaSlicer** or **Bambu Studio**: the one installed on its own Windows computer, or one in a Docker container – a *sidecar*. Drop a file in the library, click **Slice**, pick a printer model + filament profile, and a printable `.gcode.3mf` lands back in the library a minute later — no laptop, no slicer round-trip, no dragging files around.

This is opt-in: BamDude itself ships no slicer. You either [install one](#installed-slicer) on the computer or [run the sidecar](#docker-compose) and tell BamDude its address.

---

## :material-source-branch: Where the slicer runs { #where-it-runs }

Each slicer has two places to run, and you choose for each one separately in **Settings → Slicing → Where it runs**:

| | **Installed on this computer** | **Sidecar at an address** |
|---|---|---|
| **What it is** | The OrcaSlicer or Bambu Studio installed on the computer BamDude runs on | A Docker container with the slicer, on this computer or another one |
| **Where it works** | BamDude on Windows x64 without Docker | Everywhere |
| **Slicer version** | The one you installed: update the slicer and BamDude slices with the new one | The one the container was built with, until you rebuild it |
| **Progress in percent** | No – the Windows slicers report none, you see only that a slice is running | Yes |
| **Set up** | Install the slicer, press one button | Build and start the container |

You can change the choice at any time, without restarting BamDude. It applies from the next slice: slices already running finish where they started. The sidecar's address is kept while the installed slicer is chosen, so going back is one press.

The two can be mixed – Bambu Studio installed here, OrcaSlicer in a container on another computer. BamDude never slices with the other one on its own: when the chosen slicer is not ready, the slice is refused with the reason, because the other place may hold another version with other presets.

A new installation starts on **Sidecar at an address**. When a sidecar does not answer and the slicer is installed on the computer, Settings says so and offers it.

---

## :material-microsoft-windows: A slicer installed on the computer { #installed-slicer }

1. Install [Bambu Studio](https://bambulab.com/en/download/studio), [OrcaSlicer](https://github.com/OrcaSlicer/OrcaSlicer/releases) or both with their own installers, for all users, into `Program Files`.
2. In BamDude open **Settings → Slicing** and turn on **Enable server-side slicing**.
3. Under the slicer pick **Installed on this computer**. If you installed it while the page was open, press **Search again** first.
4. When the line says **Ready** with the version, slice.

OrcaSlicer needs one more minute the first time: its Windows installer packs the presets in a form only OrcaSlicer reads, so BamDude downloads the presets of exactly your version from OrcaSlicer's GitHub, about 130 MB. It happens once for each version, again after OrcaSlicer is updated. Bambu Studio needs no download.

You can keep the slicer's own window open while BamDude slices. You can also update the slicer without stopping BamDude: it notices the new version and slices with it. Update when nothing is being sliced and the slicer's window is closed – an installer cannot replace a program that is running, and a silent update of OrcaSlicer (through winget, for one) then leaves the old program in place without a word.

Slicing runs at a lower priority than your other programs, so a heavy model takes longer on a busy computer.

**Which versions.** Bambu Studio 2.0 or newer and OrcaSlicer 2.4 or newer. Every BamDude is checked with one version of each slicer; with another one it slices too, and Settings and the Slice dialog show both versions with a request to look the result over before you print it.

When the slicer cannot be used, the line in Settings says why:

| State | What to do |
|---|---|
| **Not found** | Install the slicer for all users on the computer BamDude runs on, then press **Search again**. An installation for one user only, or from the Microsoft Store, is not used. |
| **Unprotected folder** | Any user of the computer can replace the program where it is installed – a folder on `D:\` with the usual rights, for example – and BamDude runs as a system service. Install the slicer in `Program Files`. |
| **Version too old** | Update the slicer. |
| **Downloading presets…** | Wait until OrcaSlicer's presets are here. |
| **No presets** | The download failed; the text below names the reason – no internet, no release with this version, no room on the disk. Press **Try again**. |
| **Starting…**, **Starting again…** | Wait a few seconds. |
| **Does not start** | The reason is in BamDude's log. |
| **No Node.js** | BamDude's own Node.js is missing: update or reinstall BamDude. |
| **Not available here** | BamDude runs in Docker, on Linux or macOS, or on Windows for ARM. From a container it does not see the computer's programs: use the sidecar. |

---

## :material-sitemap-outline: Architecture

```
                ┌───────────────┐
   Library file │   BamDude     │   STL / 3MF (settings)
  ──────────►   │   backend     │ ──────────────────►
                │               │                          ┌──────────────────┐
                │  slicer_api   │   POST /slice            │ slicer-api       │
                │  HTTP bridge  │ ──────────────────►      │ sidecar          │
                │               │                          │   OrcaSlicer or  │
                │               │   GET /slice/progress    │   BambuStudio    │
                │               │ ◄──────────────────      │   CLI inside     │
                │               │                          │                  │
                │               │   .gcode.3mf bytes       │                  │
                │               │ ◄──────────────────      │                  │
                │               │                          └──────────────────┘
                │  Library row  │
                │  + archive    │
                └───────────────┘
```

With a slicer installed on the computer the picture is the same: BamDude carries the sidecar's own HTTP service and runs it beside itself, on `127.0.0.1` with a key made anew at each start. No other computer reaches it.

The bridge keeps the sliced output **in the library** (or the archive, depending on which page you sliced from), records every parameter that went into the slice, and falls back to a clean error if the sidecar is offline or rejects the file.

---

## :material-package-variant: Supported sidecars

| Slicer | Container | Notes |
|--------|-----------|-------|
| **OrcaSlicer** | Open-source community-maintained image | Recommended — actively developed, broad printer/filament coverage. |
| **BambuStudio** | Bambu Lab's official slicer | Use when you need an exact byte-for-byte match with what Bambu Studio Desktop would produce. |

Both speak the same `/slice` HTTP API. You can run either one or both at once; pick the active one(s) in **Settings → Slicing**.

---

## :material-docker: Setup with Docker Compose { #docker-compose }

The BamDude repo ships a ready-made stack at [`slicer-api/`](https://github.com/kainpl/bamdude/tree/main/slicer-api) — the simplest route is to use it directly:

```bash
git clone https://github.com/kainpl/bamdude.git
cd bamdude/slicer-api/
cp .env.example .env       # optional — pin slicer versions / ports

# Pick exactly one:
docker compose --profile orca   up -d   # OrcaSlicer only      (host port 3003)
docker compose --profile bambu  up -d   # BambuStudio only     (host port 3001)
docker compose --profile all    up -d   # both
```

A bare `docker compose up -d` (no profile) starts nothing — you must include `--profile orca`, `--profile bambu`, or `--profile all`. Then in BamDude → **Settings → Slicing**, leave **Sidecar at an address** chosen and fill the address of the slicer(s) you started (`http://localhost:3003` for Orca, `http://localhost:3001` for BambuStudio).

### Publish on one host address

Set `SIDECAR_BIND` in `slicer-api/.env` to choose one host address for both sidecar ports. Unset or empty keeps publication on all interfaces. When BamDude runs on the same machine with host networking, set `SIDECAR_BIND=127.0.0.1` and use the IPv4 loopback address in the sidecar URLs. For a bridged BamDude container or a remote server, use a host address that BamDude can reach. Use brackets with IPv6, for example `SIDECAR_BIND=[::1]`.

### Run with an unprivileged UID

Rebuild the sidecar images before switching to an unprivileged UID. In a local Compose override, set `user: "10001:10001"` and put `HOME: /app/data` under `environment` for each enabled sidecar service. Use your chosen UID and GID in place of 10001. Its mounted data directory and any existing files must be writable by that account. The main Compose recipe keeps the image's default user.

:::caution[Docker Desktop 4.71 first-build workaround]
Docker Desktop 4.71 (engine 29.4.1 / compose v5.1.x / buildx 0.33.x-desktop) ships a broken `buildx bake` compose-bridge: `docker compose build` dies immediately with `failed to execute bake: exit status 1` and no further detail, regardless of profile shape. `COMPOSE_BAKE=false` does NOT disable it on this version.

**Workaround for the first build** — run buildx directly; the image is then cached and `compose up -d` reuses it:

```bash
docker buildx bake -f docker-compose.yml orca-slicer-api
docker buildx bake -f docker-compose.yml bambu-studio-api
docker compose --profile all up -d
```

Do not turn BuildKit off (`DOCKER_BUILDKIT=0`) instead: the classic builder does not tell the build which architecture it is for, and the OrcaSlicer image then stops with `Unsupported architecture`.

Older Docker Desktop releases (4.70 and below) and Docker CE on Linux are unaffected.
:::

### Running the sidecar(s) on a different host

If your BamDude server can't run the sidecar containers itself (resource limits, no Docker available, etc.), put the sidecar(s) on another host and point BamDude at them via URL. Use the same `slicer-api/docker-compose.yml` from the BamDude repo on the sidecar host, then in BamDude's `Settings → Slicing` set the URL to `http://<sidecar-host>:3003` / `:3001` instead of `localhost`. The sidecar exposes no auth — keep it on a trusted network (LAN, Tailscale, WireGuard).

You can also override the env-var defaults that BamDude reads at startup: `SLICER_API_URL` (default `http://localhost:3003`) and `BAMBU_STUDIO_API_URL` (default `http://localhost:3001`). The UI URL fields take precedence when set.

### Updating the sidecars { #updating-the-sidecars }

There are two reasons to rebuild the containers, and the second needs no version change:

- **A newer slicer** — change `ORCA_VERSION` / `BAMBU_VERSION`.
- **A newer sidecar** — the HTTP wrapper around the slicer is built together with the container, so it is as old as your last build, whatever BamDude it serves. BamDude asks each sidecar for its version, and when the running one is older than BamDude needs, the Slice dialog says so under the slicer cards, and **Settings → Slicing** under the sidecar's address: *"This slicer container is older than this BamDude needs: …"*, with the commands below. Slicing keeps working meanwhile, as far as the older container can: some presets may be missing from the lists, a preset the slicer cannot resolve is sliced on the slicer's built-in defaults instead of being [refused](#failure-modes), a setting of -1 (an automatic value, such as Bambu Studio's **Support wall loops**) is sliced with the preset's value instead, and a [slicer's refusal](#failure-modes) shows the slicer's own English line instead of a sentence chosen by the error number.

Which version you run stands under each slicer in **Settings → Slicing** and in **Information → Services → Slicers**: *API 1.10.0 (needs 1.8.0 or later) · Node.js 26.15.1 · build ff37f06* — the version of the wrapper beside the oldest one BamDude works with in full, the Node.js it runs on and the commit of its source the image was built from. It is not the slicer's own version, which stands beside the slicer's state. A container built from an older source names its version only, and the oldest ones not even that (*API version not reported*).

Either way, rebuild and restart:

```bash
cd slicer-api
docker compose --profile all build --no-cache
docker compose --profile all up -d
```

Substitute `orca` / `bambu` for `all` if you run only one. The `--profile` flag belongs on both commands: without it Compose skips both services, reports success, and the old container keeps serving.

Two traps, both silent:

- **The build context is the sidecar's GitHub repository** (`https://github.com/kainpl/orca-slicer-api.git#bamdude/profile-resolver`), not a folder on your disk. A rebuild fetches the sidecar's code from there; `--no-cache` is what makes Docker fetch it — and the slicer itself — again instead of reusing the layers of the previous build.
- **The slicer version is stated twice** — as the default in `docker-compose.yml` and in `.env` — and `.env` wins. An `.env` copied from an older `.env.example` keeps building the older slicer however new the compose file is; change both.

---

## :material-cog: Settings → Slicing

| Setting | What it does |
|---------|--------------|
| **Preferred slicer** | `OrcaSlicer` or `Bambu Studio`. The slicer BamDude slices with unless you pick the other one. The Slice dialog and both [filament calibration](/features/filament-calibration/#choosing-presets) pages show **Slice with** cards to override it — remembered per source file in the Slice dialog and per printer in calibration (in the browser's localStorage). |
| **Enable server-side slicing** (`use_slicer_api`) | Master toggle. When off, the Slice button disappears from the File Manager — slicing falls back to opening the source in the user's local desktop slicer via URI scheme. A slicer installed on this computer does not run then: its standard presets are missing from every list, and a [filament family](/features/filament-families/) made from a type gets no preset. A sidecar goes on giving both. |
| **Where it runs** (`slicer_source_orcaslicer`, `slicer_source_bambu_studio`) | For each slicer: **Sidecar at an address** (the default) or **Installed on this computer**. See [Where the slicer runs](#where-it-runs). |
| **OrcaSlicer API URL** (`orcaslicer_api_url`) | Shown while the sidecar is chosen. URL of the OrcaSlicer sidecar — e.g. `http://localhost:3003` for the default compose recipe. Empty = use `SLICER_API_URL` env default. |
| **BambuStudio API URL** (`bambu_studio_api_url`) | Shown while the sidecar is chosen. URL of the BambuStudio sidecar — e.g. `http://localhost:3001`. Empty = use `BAMBU_STUDIO_API_URL` env default. |
| **Slicer stall timeout** (`slicer_stall_timeout_minutes`) | Under **Settings → Slicing**. Minutes to keep waiting **with no progress** from the slicer. Default **15**, range 1–240. See below. |

:::note[The stall timeout is not a limit on how long a model may take]
While a slice runs, BamDude asks the slicer for progress once a second — that
is what drives the progress toast. **The clock resets on every progress
update**, so a heavy model that keeps reporting runs to completion however long
it needs, and only real silence ends the wait.

A slicer installed on Windows, or an older sidecar, reports no progress. There
is nothing to judge liveness by, so the same number bounds **total** slicing
time instead: raise it for models that take longer.

A sidecar that won't accept a connection at all is still reported as
unreachable, immediately.
:::

The desktop **Open in Slicer** button is controlled by a separate, independent setting — **Settings → Slicing → Open in Slicer** — a dropdown that defaults to **Same as API slicer**. Point it at a different slicer to, e.g., slice with Bambu Studio on the server but open files locally in OrcaSlicer (or vice versa); existing setups are unchanged until you pick a different value.

The handoff is a link, and the two slicers do not take the same files over one: **Bambu Studio accepts only a 3MF** — it refuses an STL or STEP link before downloading anything — while **OrcaSlicer takes 3MF, STL and STEP**. So the file menu offers Open in Slicer only for a file the configured slicer will take, and the 3D preview opens an STL in OrcaSlicer (naming it on the button) when Bambu Studio is the one configured.

Preset tiers (Imported/Local → Orca Cloud → Bambu Cloud → Standard) are listed automatically by the backend at slice time and don't need a per-install setting — see "Slicing a file" below.

---

## :material-cursor-default-click: Slicing a file

From **File Manager**: action menu on an STL or 3MF file → **Slice**. Neither slicer's command line reads a STEP file; **Open in Slicer** hands one to OrcaSlicer on your computer.

The Slice modal opens with three preset dropdowns:

- **Printer profile** — from the unified preset listing. Each entry is sourced from one of four tiers listed in fixed precedence with **no cross-tier dedup** (`local` → `orca_cloud` → `cloud` → `standard`): `local` (your imported/local `.json` profiles), `orca_cloud` (per-user Orca Cloud presets), `cloud` (per-user Bambu Cloud presets), `standard` (the presets that come with the slicer). Because there is no dedup, a preset with the same name in two tiers is listed once per tier — it is not hidden just because another tier has one by that name. The dropdown groups its entries by source — see [Preset lists](#preset-lists). Defaults to the printer the source 3MF was prepared with when that profile is available. Otherwise it takes a printer profile with a 0.4 mm nozzle from all the lists — whatever the filters below show — then any other nozzle; a bare model entry such as `Bambu Lab A1`, which states no nozzle, is never picked by itself.
- **Process profile** — the same sources as the printer field, but **filtered to the selected printer**: profiles for other printers drop into a trailing **"Other printers"** group instead of disappearing, and profiles with no printer info stay in the main list (never hidden). Defaults to the process the 3MF was prepared with when compatible. A file prepared for another printer starts on the same process of the selected one – *0.16mm High Quality @BBL X1C* becomes *0.16mm High Quality @BBL H3C* – from any source; with none of that name, on the compatible one whose layer height is nearest the height in the file's process name. A file whose process name says no height, or that names no process, starts on the one nearest 0.20 mm (the slicer's own "Standard"), rather than the alphabetically first — which on Bambu's naming was always the finest and slowest. Changing the printer re-picks an automatically picked process that no longer fits; a process you picked yourself [stays](#explicit-choice).
- **Filament profile(s)** — one dropdown per filament slot **the project declares**, not just the ones this plate paints with, filtered the same way (compatible profiles first, "Other printers" group trailing). A slot starts on the filament profile the 3MF project itself names for it, when that profile is in the lists, fits the selected printer and is of the plate's material; when several sources hold a profile of that name, the one from the same source as the chosen printer profile is taken. Otherwise the modal pre-picks the best match per slot using the source 3MF's filament metadata: a profile of the slot's own **base material** (PLA, PETG, ABS… — the type the profile states, not a particular brand or profile family; the PA-CF / PA12-CF / PAHT-CF group counts as one, as it does when printing), an exact type ahead of an equivalent one, colour breaking ties and printer-incompatible profiles demoted. A profile of another material is picked only when there is nothing else — and then one the selected printer can use comes ahead of one made for another printer — and a profile **you** chose — by hand or from a saved pipeline — is never swapped out for its material, so slicing a PLA-labelled model in PETG stays your call. A single click on **Slice** usually does the right thing for multi-color jobs. Beside each dropdown sits a **colour** control — the colour that slot is printed in, written into the sliced file so its thumbnail and the print dialog show it. It starts at the colour the source plate was designed with, or the slicer's default green for a source with none (an STL); set it to the spool you will load. Neither slicer keeps a colour on a filament profile, so without it every sliced file came back Bambu green. It is a record, not a requirement: the print dialog still maps the slot to a spool of any colour.

    :::caution[Why every declared slot is listed, even the unused ones]
    The slicer binds this list **by position**. Take a model that declares four
    filaments but paints with slot 4 alone — a common MakerWorld shape. With
    a single dropdown, your pick would land in **slot 1**; slot 4, the
    one the model actually prints with, would be sliced with whatever the author
    had left in it, and the print would come out in the wrong material with nothing
    on screen to suggest anything was off.

    Slots this plate doesn't use are shown greyed out (see below), so choosing
    a filament for slot 4 sets slot 4.
    :::

    The **Print** dialog is deliberately different: it asks which spools the job
    needs, and it needs the narrow answer — otherwise it would have you load three
    spools the print never touches.

The modal caches the cloud and standard preset listings for a few minutes, so if you delete or rename a preset in Bambu Studio / Bambu Handy it can take a while to disappear from the dropdowns. A **Refresh** control on the preset list fetches the latest listings immediately. Importing or deleting a local profile in **Settings** also refreshes the slice dialog's presets right away.

BamDude checks the preset's own list of compatible printers first. A preset without a list can take it from the profile it was saved from, including presets in Bambu Cloud and Orca Cloud. BamDude checks the details of private Bambu Cloud presets when the list omits compatibility. When the catalogue has no list for either, BamDude reads the printer and nozzle from the preset tags (for example, `@BBL A1M` or `@Bambu Lab A1 mini 0.6 nozzle`), starting with the base profile. A label after the printer tag, as in `@BBL A1M - Workshop`, leaves the tag intact. The nozzle size can be written `0.2 nozzle`, `0.2mm nozzle`, `0.2mm` or `0.2` after the model (`@BBL A1 0.2mm nozzle`); a size counts from 0.1 to 2.0 mm, and a bare number only with its decimal point, so a model name that ends in a number is never read as a size. A bare size such as `@0.2` only provides nozzle information. A model tag with no nozzle size uses the stock 0.4 mm convention. When choosing defaults, BamDude prefers suitable presets from the selected printer's source. Changing the printer's source updates automatic picks and preserves your manual choices. The preset pickers for [Assemble Project](/features/assemble-project/) and [filament calibration](/features/filament-calibration/#choosing-presets) apply the same rules.

Bundled profiles include the slicer's compatibility list when the sidecar supplies it. That list lets a profile named for one model support others, such as P1S or X1E. If no profile is known to fit, the field shows all profiles and says so.

A **slicer picker** sits at the top of the Slice modal — two card-buttons (mirroring the "Filament Tracking" pattern in Settings) with their own live health badges. Auto-locks to the only slicer that is ready when the other one is not; you pick freely when both are; the card of the other one is disabled and says why – offline, or the [state of the installed slicer](#installed-slicer). First-time default is the global *Preferred slicer* setting; subsequent opens of the same source file default to your last pick (per-file localStorage). Only a pick you make on a card is remembered: the slicer the dialog falls back to while the other is down is not.

For multi-plate 3MFs the modal embeds an **inline plate selector** at the top of its body, mirroring the Print modal's plate picker — a vertical paginator + details card. Plate 1 auto-selects on load so the filament-requirements + presets queries flow without blocking on user interaction; clicking a different plate re-keys those queries. A **Slice all plates** checkbox sits above the picker: tick it to slice every plate into one multi-plate output (sends `plate=0`) instead of a single picked plate. A plate with nothing on it is left out.

**Re-slicing for a different printer** — you can slice a 3MF that was built for another printer model. Pick any printer profile and the slicer re-slices for that target (bed, kinematics, nozzle count and start-gcode all come from the chosen profile). When the target crosses a nozzle class (single-nozzle ↔ dual-nozzle H2D/H2C/X2D), BamDude forwards the slicer's `--arrange` so BambuStudio repositions objects for the target bed and reconciles the embedded project settings; a cross-class "slice all plates" run slices each plate independently and merges them. If the slicer still can't produce a valid result, its reason is shown in a dismissible dialog rather than a vanishing toast.

### Turn and move objects { #object-placement }

**Orientation and placement of objects** opens an editor of the single objects of a 3MF or an STL. Pick an object in the 3D view or in the list, then:

- **Rotate** – drag a ring, press **−90°** / **+90°**, or type the angles. The object is turned about X, then Y, then Z, in the printer's axes, and set back on the bed.
- **Move** – drag an arrow or type the shift in millimeters from where the object stands in the file.

The changes are for this slice only; the file is not changed. They stay when you close the editor and when you pick another plate, and with **Slice all plates** each plate takes its own. Before slicing, BamDude checks the changed plate against the picked printer's bed: an object off the bed, or one that runs into its neighbour, stops the slice with a message naming the object.

With **Auto-arrange on the bed** the slicer places the objects, so only the angles stay yours. With **Auto-orient objects** it turns them, and neither your angles nor your shifts are used: how much room an object needs is known only after the slicer has turned it. What is not used is locked in the editor and kept for when you clear the box, and the view shows the slicer's own result: BamDude slices the plate for the preview and saves no file. If that slice fails, the reason is shown over the model.

A project laid out for another bed says so: the slice puts the plate in the middle of the picked printer's bed, with its prime tower. An object that has no room there stops the slice with a message naming it – turn on **Auto-arrange on the bed** or pick a larger printer. A STEP file has no objects until it is sliced, so it has no editor.

A 3MF that is not a project of the chosen slicer – one exported from a CAD program, or an OrcaSlicer project that names itself so when Bambu Studio slices it – is laid out by the slicer whatever places the file gives. There you can turn the objects, the shifts are locked, and the view shows where the slicer puts them. To choose the places, save the file as a project in the slicer first.

Over the API, `object_rotations` lists the changes: `instance_index` (the object's place in the 3MF's build list, from 0; 0 for an STL), `x`, `y`, `z` in degrees and `translate_x_mm`, `translate_y_mm`. `POST /library/files/{id}/geometry-preview` and `POST /archives/{id}/geometry-preview` take the same body as a slice and answer with the slicer's 3MF.

### Copies and a file per plate { #copies-and-plates }

**Copies of the plate** repeats everything on one plate of a 3MF up to 100 times on one bed, and the slicer arranges the copies. Painting, modifiers and object settings go with every copy. Copies that do not fit fail with a message that says so; a plate takes at most 400 objects with its copies.

**One file per plate**, under **Slice all plates**, saves each plate as its own file with the plate number in its name, instead of one file with every plate. Slicing an archive this way makes an archive for each plate. If a plate fails, the message names it and says how many files before it are saved.

The API fields are `copies` and `one_file_per_plate`.

### The process-settings panel { #process-settings }

The **Process settings** panel is the process tab of the slicer that slices. With Bambu Studio it has Bambu Studio's pages (Quality, Strength, Speed, Support, Others), options, limits and defaults and its **Simple** and **Advanced** modes; with OrcaSlicer, OrcaSlicer's, **Expert** included. Both are taken from the slicer versions BamDude is checked with, so an option only the other slicer has is not offered. Pick the other slicer and the panel follows; a value you typed for an option only the first slicer has is kept for a switch back, never sent to the slicer without it.

The panel hides an option the slicer hides and greys out one it greys out, by the slicer's own rules, judged as described under [the designer's print settings](#designer-settings). A hidden option that carries a value of this slice – one you typed, or a file's setting you ticked – stays in view, greyed, so it can be undone. A setting of the file that the slicer's tab does not show is listed under **Other settings from this file**. As in the slicer, the support **Style** offers the tree styles for tree supports and **Grid** and **Snug** for normal ones; in OrcaSlicer the prime tower's **Wall type** offers no **Cone** on a Bambu Lab printer, and **Brim type** offers **Leading edge only** only for a belt printer, which no Bambu Lab printer is. The options only a Klipper printer uses are hidden, since every Bambu Lab printer runs Marlin-flavoured G-code: **Enable accel_to_decel** in both slicers, **Exclude objects** in Bambu Studio and its **Outline tolerance** in OrcaSlicer. The options that name a program or plugin to run on the result (post-processing scripts, OrcaSlicer's plugins, their settings and its printer agent) are not offered, and the server drops them from what a slice is sent and from the file's own settings it carries.

What the slice is sent is worked out when you press **Slice**: the values that differ from the presets picked at that moment, so a value equal to a preset you picked since is not sent. A value the slicing slicer does not take stays in its field with a note and is not sent:

- a choice it does not have, set before a switch of slicer, or a percentage where it takes an amount – *This slicer does not take the value … – it is not sent.*;
- a number outside the range the slicer's own fields take, or one its command line refuses the whole slice for besides that, such as a **Layer height** or a bridge flow of 0 – *This slicer takes 1 to 90 – 0 is not sent.*, *This slicer takes more than 0 – 0 is not sent.*;
- a value set under the other slicer that this one reads as something else: **Support wall loops** 0 allows support of infill only in Bambu Studio and is OrcaSlicer's automatic count, an **Ironing inset** of 0 no inset in Bambu Studio and half the nozzle in OrcaSlicer, one **Brim type** is Bambu Studio's **Painted** and OrcaSlicer's **Mouse ear**, and a seam gap or wipe speed written without % is a percentage in Bambu Studio and millimetres or mm/s in OrcaSlicer – *Set under the other slicer, where … means something else – it is not sent.*, with **Use it here** to take it as this slicer reads it.

A setting of the file you tick is judged the same way, as written under the slicer that wrote the file: BamDude reads which from the file – OrcaSlicer's own marks and the form of its version numbers; a file of OrcaSlicer 1.6–1.8, which wrote Bambu Studio's, reads as Bambu Studio's. One the slicing slicer does not take is said beside its tick and not sent; a value the two slicers read differently is sent only to the slicer that wrote it, and not at all from a file that does not say – *The file does not say which slicer wrote it, and the two read … differently – it is not sent.*

Above the settings the panel names a combination the slicer refuses the slice for, by the same checks its command line runs before it slices: **Spiral vase** with a wall count other than 1, with infill, top shell layers or supports; in Bambu Studio a **Sparse infill density** of 100 % with a pattern the top surface does not take; a line width wider than the printer's nozzle allows – 2.5 times the nozzle in Bambu Studio (the printer preset's own nozzle), 5 times in OrcaSlicer, whose **Bridge** width may be no wider than the printer's smallest nozzle – or no wider than the **Layer height**; a **Layer height** or first layer height above the nozzle; in OrcaSlicer a **Bridge** narrower than the layer unless **Thick external bridges** and **Thick internal bridges** are both on, and, with organic tree supports, a **Tip Diameter** narrower than the support line or a **Tree support branch diameter** narrower than twice that or than the tip. On a printer whose nozzles differ, a check that depends on which nozzles the print uses – they follow the model's filaments – is held to the one that refuses least, so what is held back is refused whichever is used. A value you typed or ticked in such a combination is not sent – *Not sent: …* – so the slice runs with the preset's; a combination of the preset's own is said, as the slicer would refuse it. **Set them so** sets the values the slicer asks for, and in Bambu Studio **Use Rectilinear** switches the pattern, as Bambu Studio's own dialog offers. While the preset's own values cannot be read, a combination your own values make alone – the spiral vase and three walls both set here – is still held back; one that rests on the preset is only said, and the line says the slicer may refuse. The nozzle checks wait until the printer preset's nozzles are read. What needs the model itself – several objects in spiral vase mode, the prime tower, the build volume – is the slicer's to judge, and its message is shown with the failed slice.

The field's reset clears such a value; **Reset** clears every value of this slicer's options you changed, and keeps the values of options only the other slicer has for a switch back. With the file's own settings in use (**as designed**), the panel's header says **The file's own settings** instead of counting changes.

### Process parameter language

The process-settings panel follows the interface language. In Ukrainian, tabs, groups, parameter names, tooltips, choices and units are the slicer's own Ukrainian – Bambu Studio's with Bambu Studio, OrcaSlicer's with OrcaSlicer, as their words differ – with reviewed supplements for text a slicer's translation lacks or gets plainly wrong. Search accepts Ukrainian text, English names and original keys such as `layer_height`; it also finds translated choice names such as Gyroid. Switching language keeps your edits. Only displayed text changes: settings submitted to the slicer retain their original keys and values. Unavailable translations fall back to English; imported preset names stay as you named them.

A slow or unavailable Ukrainian catalog leaves the editor usable with English text; changing language during loading preserves edits. The two lateral lattice angles retain distinct labels, and tooltip function names such as `Flow::spacing()` remain literal.

### A filament's settings for one slice { #filament-settings }

Each filament row the slice prints has **Filament settings**: it opens the profile picked for the row as the slicing slicer's **Filament** tab shows it – Bambu Studio's pages and groups with Bambu Studio, OrcaSlicer's with OrcaSlicer, in the interface language, as the process panel. A value changed there goes into this slice, for this filament only; the profile itself is not changed. An option the printer profile makes the slicer hide – air filtration on a printer without it, a fan it does not have – is hidden here too; the filament's identity (its type, vendor and the like) is shown and not changed; each option on the **Setting Overrides** page has a box – unticked, the printer's own value stands.

The button counts the values the slice will be sent and is marked red while one is a value the slicer does not take; that value stays in its field with the reason and is not sent, as in the process panel.

On a dual-nozzle profile (H2D, X2D) a filament profile holds a value per nozzle variant, and the slice writes a value only into the variant the filament prints with – the [side and flow](#nozzles) it is sliced for. The tab shows that variant's value; while the side or the flow is not decided, it shows each possible variant's value beside the option, says that a value goes into each of them and suggests picking a side.

A file's own filament settings for that slot – as for the process, what the designer changed from the stock profile – are offered with boxes, the ones tied to the designer's printer unticked. The tab is not offered with the file's own settings, nor on a row the slice does not print.

### Preset lists: groups, order and search { #preset-lists }

Each preset dropdown is grouped by **source**, your own first:

1. **Imported** — the profiles imported into BamDude ([Local Profiles](/features/local-profiles/)).
2. **Orca Cloud** — your [Orca Cloud](/features/orca-cloud/) profiles.
3. **Bambu Cloud – my presets** — the presets you saved in your [Bambu Cloud](/features/cloud-profiles/) account.
4. **Bambu Cloud** — Bambu's stock presets, as your account lists them.
5. **Standard** — the presets that come with the slicer.

A group with nothing in it is not shown. In a process or filament field, profiles made for another printer than the selected one follow in the trailing **Other printers** group, where each entry names its source after its name.

A name is not an identity. A stock preset that Bambu Cloud and the slicer's bundle both carry under one name is **two entries**, one under **Bambu Cloud** and one under **Standard**: they are different content — the Standard one is the running slicer's — and neither stands in for the other.

Inside a group the order is Bambu presets, then Generic, then every other brand; in the filament lists the support materials (support, PVA, BVOH, HIPS) come after all the rest. Within that, names are sorted without regard to case and with numbers by value, so `0.08mm` comes before `0.20mm` and `PA6` before `PA12`. A preset cloned in the slicer under its default `# …` name is listed where the preset it copies would be.

The slicer determines which cloud appears in the printer, process and filament lists. OrcaSlicer shows Orca Cloud, and Bambu Studio shows Bambu Cloud. Imported and bundled profiles are available with either slicer. A manual choice from the other cloud is kept for when you switch back. Pick an available profile to run with the current slicer.

A **Preset source** segment above the fields chooses whose profiles the lists show: **All**, **My Presets** or **Built-in**. My presets are the imported ones, your Orca Cloud profiles and the presets you saved in Bambu Cloud; built-in ones are the Standard presets and Bambu's stock cloud presets. The first time it is **My Presets**. The choice is one setting for every place that shows it — this dialog, [filament calibration](/features/filament-calibration/) and [Assemble project](/features/assemble-project/) — and is remembered in this browser. Changing it picks the dialog's own process and filament choices again; the ones you made stay. When it hides every fitting profile of a field, the field shows the built-in ones too and says so: *No profile of your own fits here, so built-in profiles are shown too.*, with **Show all**, which sets the segment to **All**.

The magnifier button beside a list opens a search box (**Search presets…**). The words you type narrow that list: every word has to occur in the entry, in any order and any case. The chosen preset always stays listed. **Enter** takes the first match, **↓** moves into the narrowed list, and **Esc** closes the search without closing the dialog. A query nothing matches says **No matching presets.**

### A profile you pick stays picked { #explicit-choice }

The dialog makes automatic picks, and it replaces only its own. A process or filament profile **you** choose — from the list, or by applying [saved settings](/features/slicer-pipelines/) — is an explicit choice, and no automatic pass replaces it: not **Refresh**, not another plate of the project, not **Slice all plates**, not a change of printer, and not the material check that re-picks an automatic filament pick.

- **A chosen profile made for another printer stays.** It sits in the **Other printers** group, and the field says so underneath: *"This profile is listed for another printer than the selected one."* Automatic picks follow the printer; yours wait for you.
- **A chosen profile that is no longer in the lists** — deleted, or gone after a refresh — is replaced by an automatic pick, and a banner names the fields to look at: *"A profile you chose is no longer in the list, so another one was selected. Check: …"*.
- **A printer profile that is no longer in the lists is not replaced**, whoever chose it. The field says *The chosen profile is no longer in the list. Choose one to continue.*, and **Slice** and saving the settings wait until you choose a printer profile — also when the same profile comes back on a later **Refresh**.
- **Applying saved settings** is the one action besides your own pick that replaces a choice, and it says what it did: *"Applied "name". Changed: Printer profile, Process profile"* — or *"Applied "name". Nothing changed — these were already the selection."*

### Only models of my farm, only loaded filaments { #farm-filters }

Two switches above the preset fields narrow the lists to what the farm can print. Both are off by default and remembered per browser.

| Switch | Narrows | To |
|---|---|---|
| **Only models of my farm** | **Printer profile** | Profiles of the printer models of your farm — every printer that is not archived, online or not, paused or in maintenance, and of the models whose files Bambu Studio lets that printer print (a P1S also takes P1P and X1-series profiles) — and of a nozzle size fitted on one of them, when the profile states a size. A printer whose nozzles are not known rules out no size. |
| **Only filaments that are loaded** | Every filament field | Profiles of the filaments loaded on the online printers. Once a printer profile is chosen, only the online printers of that model count. |

- **Online**, for the loaded filaments, means connected, active and not archived.
- **Loaded** means the spool assigned to a slot — its own filament profile, not what the slot shows the printer. A slot advertised as a Generic profile for [AMS Backup](/features/ams/) counts as the filament that is really in it. A spool without a filament profile of its own is matched by material: every profile of that material counts. External spool holders count; an empty slot does not.
- **The lists follow the farm while the dialog is open**: a printer connecting or disconnecting, a spool assigned or unassigned.
- **A filter narrows what a list offers and nothing else.** The profile you chose stays chosen and stays listed even when the filter would hide it, and a filter never changes a profile you picked by hand. The automatic picks follow the source and the loaded filament: a process or filament field the dialog fills by itself takes a profile those filters offer — of the source you chose, and loaded while **Only filaments that are loaded** is on — when one suits the plate's material and the printer, and the usual pick otherwise. **Only models of my farm** changes no pick, and the printer's own automatic pick ignores every filter.

When a filter would leave a field with nothing that fits, the field does not stay empty: it sets that filter aside for itself, shows what is left, and says which filter it set aside, with **Show all**, which switches that filter off for good. The farm switch is set aside first, then the source:

| Field | Message |
|---|---|
| Printer profile | *No profile of a printer model in your farm fits here, so every printer profile is shown.* |
| Filament profiles | *No profile of a loaded filament fits here, so every filament profile is shown.* |
| Any field | *No profile of your own fits here, so built-in profiles are shown too.* |

The switches need the right to view printers (`printers:read`) and are not shown without it. When the printers cannot be read, nothing is narrowed and the dialog says so — *"The printers could not be read, so every profile is shown."* — with **Retry**. Both switches are answered by one read, `GET /api/v1/slicer/loaded-filaments`; an [API key](/features/api-keys/) limited to some printers sees only those.

### Bed plate { #bed-plate }

The **Bed plate** picker sets the plate the slice is made for (`--curr-bed-type` on the CLI):

| Plate | Offered with |
|---|---|
| **Cool Plate** | both slicers |
| **Engineering Plate** | both slicers |
| **Smooth PEI / High Temp Plate** | both slicers |
| **Textured PEI Plate** | both slicers |
| **Cool Plate SuperTack** | both slicers |
| **Textured Cool Plate** | OrcaSlicer only |

The default, **Textured PEI Plate**, matches the factory plate on the modern Bambu lineup; A1 / A1-mini owners flip to SuperTack once, and the plate you choose is remembered in the browser. Sliced 3MFs from Bambu Studio still honour their embedded per-plate `bed_type` (BamDude forwards the original bytes) — the override only kicks in for sources without one.

**Textured Cool Plate** exists in OrcaSlicer only, so it is listed while OrcaSlicer is the slicer of this job. When the slicer is Bambu Studio and that plate is the current one, the dialog changes it to the default and says so under the field — *"Textured Cool Plate is available only with OrcaSlicer. The bed plate was changed to Textured PEI Plate."* — and switching back to OrcaSlicer puts it back. A slice request that names it for Bambu Studio is refused (422): *"Textured Cool Plate is available only with OrcaSlicer. Pick another bed plate, or slice with OrcaSlicer."*

The same picker is on both [filament calibration](/features/filament-calibration/#choosing-presets) pages and in each printer row in [Assemble project](/features/assemble-project/). When you open an assembled project in the Slice dialog, it starts on the bed plate saved in that file.

### Nozzle flow and filament sides { #nozzles }

A slice is cut for the nozzles your printers have. Before it slices, BamDude reads the printers of the printer profile's model and sends the slicer each nozzle's flow class and, on an H2D or X2D, the side each filament prints from; for an H3C or P3C, the hotends on the printer's rack. With **Use the file's built-in settings** none of this is sent, and the file keeps its own.

**The printers it reads** are the printers of the profile's model that are active and not archived, that you may use – for an [API key](/features/api-keys/), those on its list that its owner may use – and whose nozzles BamDude knows: connected, or switched off after BamDude heard what they hold. When you slice an archive again, the printer it was printed on is read alone while it still qualifies. A printer that is switched off but still active counts with the nozzles it last reported until BamDude restarts or connects to it again: an H2D in for repair with a 0.2 mm right nozzle still closes the right side to a 0.4 mm profile. To leave such a printer out, archive it or make it inactive.

**Nozzle flow.** Each nozzle is sliced for one class – **Standard**, **High Flow**, **TPU High Flow**, **TPU285** or **E3D High Flow**, the classes Bambu Studio knows; OrcaSlicer has no TPU285 – and a class is offered when the printer profile has a variant for it. Left to **Auto**, the class is the one of the first printer read, in the order the printers were added, whose nozzles on the sides the slice uses are of the profile's size and of a known class; a class the profile has no variant for is sliced as Standard. On an H2C it is the class every rack hotend of the profile's size shares. When no printer fits, the slicer keeps what the project or the profile says.

**The rack of an H3C or P3C.** On **Auto** the slicer is told which hotend stands in each position of one printer's rack, and each filament is cut for the hotend its spool feeds, when a spool of its material and colour is loaded on a hotend that can print it; of two such spools, the one of its own profile. A colour the eye cannot tell from the filament's counts as the same. A filament with no such spool is cut for the class of the hotend that the nearest colour of its material feeds and, when no spool of its material is loaded, for the class most of the hotends that can print it are: *Bambu TPU 75A (2.85 mm)*, for one, for the TPU285 hotend. With several such printers, a plate is cut for the one that has, in the profile's size, a hotend and a spool of its material for every filament the plate prints and, of those, the one whose spools match best – their colour, then the nearest colour, then their profile. **Slice all plates** sends one rack for all of them, the one whose classes serve the plates best; each plate is still cut for the printer that suits it, and a filament several plates print is cut once, for the class with which the most of them print. When no rack has a hotend for all of them, a filament without its hotend is cut for a Standard one. An empty position is left out. A class you pick is sent instead of the rack, and every filament is cut for it. OrcaSlicer is sent no rack.

**Filament sides** (H2D, X2D). Each filament prints from one side. **Auto** gives it, in this order: the only side whose nozzle is the profile's size on every printer read; the side the plate's own filament map gives it, when the project was saved with a manual map for that plate; the side its spool sits on, when a spool of its material and colour is loaded, and on the same side of every printer read that has one. The slicer decides while no map goes. A map goes once a filament of the plate is placed – by you or by any of these – or the plate has its own manual map (with **Slice all plates**, any plate has one – unless the slice is arranged, which plans each plate by itself), or a printer's nozzle size closes a side; then a filament still on **Auto** goes to the left side. A side you pick is sent as you picked it, and when a printer read has another nozzle size on that side the dialog says so: *"A printer has another nozzle size on this side than the profile – this filament cannot print there."*

**One filament on an H2C.** A plate that prints one filament goes to the side its spool is loaded on, when a spool of its material and colour is on the same side of every printer read that has one loaded – the rack included; otherwise the slicer puts it on the left hotend. A plate of several filaments, or one with its own manual map, is left to the slicer and the file. There is no side to pick: the dialog names the side under the filament – *"Side: Right (loaded spool)"*.

**In the dialog.** Under the printer profile there is a flow picker for each nozzle whose profile offers more than one class – **Left nozzle flow** and **Right nozzle flow**, **Nozzle flow** on a single nozzle, **Rack nozzle flow** on an H2C – and, on an H2D or X2D profile, a **Side** picker under each filament the plate prints. Each one shows what the slice will send and why – *"High Flow – as on H2D-1"*, *"the hotends on H3C-1's rack"*, *"Auto – Left (nozzle size)"*, and under a filament of an H3C or P3C slice *"PrintTool 4: High Flow (loaded spool)"*; a Standard no printer gave says why: the profile has no variant for that printer's nozzle, the printer did not report its nozzle's flow, or *"the slicer container knows only Standard and High Flow"*. A slice that would be refused is said before you press **Slice**: *"This slice would be refused: …"*. What it shows is the answer for the slice as it will be sent – the colours, the arrange and the settings you changed included – and it is printer facts, so it needs the right to view printers (`printers:read`); without it the pickers are offered and the slice goes as usual, and the dialog shows only the all-plates note below, which it works out itself. With **Slice all plates** on a profile that offers **Side** pickers, a side you picked or a plate with its own map, the dialog adds *"The sides are sent for every plate and replace the plates’ own filament maps."* – except with **Auto-arrange on the bed**, which slices the plates one by one, each with its own map and the sides you picked. A re-slice that crosses a nozzle class is arranged the same way; the plan's answer knows it, the dialog's own note does not.

**When the slice fails.** A slice that fails with sides only the spools chose is tried again with the plate's own map, and then with the file's own settings; one that fails on an H3C's or P3C's hotends is tried again with the hotends left to the slicer. A side you picked or that a nozzle size set, and a class you picked, is never dropped that way: the failure is reported with the slicer's reason.

**An older slicer container** asks to be [rebuilt](#updating-the-sidecars). One that does not know sides or flow classes is sent neither, and the dialog offers no pickers; a side you picked or a nozzle size set, or a class you picked, fails the slice and says why. One that knows only Standard and High Flow offers those two, and slices any other class Auto would choose as Standard. One that does not know the rack cuts an H3C or P3C slice for one class, the one every hotend of the profile's size shares.

The same nozzles decide where the job prints: neither the [AutoQueue](/features/auto-queue/) nor a printer's own queue switches on a printer whose nozzle on the file's side is known to be another size (see [Filament routing](/features/filament-routing/)).

### Presets the slicer offers { #standard-presets }

The **Standard** group is the preset set of your **preferred** slicer – the one in its sidecar, or the one installed on the computer. It stays that slicer's set when you pick the other one in the Slice dialog; a preset the picked slicer does not have refuses the slice and says so. What is in it:

- **Presets a brand keeps in a folder of its own** (P1P, Polymaker, SUNLU and others) are listed with the rest.
- **A stock Bambu filament** on a printer with more than one kind of nozzle (`Bambu PLA Basic @BBL H2D`) takes the per-nozzle values and the settings of the templates its profile includes, as Bambu Studio slices it: its own settings over the templates, the templates over the profile it inherits from. [Assemble project](/features/assemble-project/) reads it the same way.
- **A preset with `/` in its name** (`Bambu Support For PLA/PETG …`) is listed under that name and sliced with its own settings.
- **OrcaSlicer's filament library** — the presets named `… @System` — is offered with OrcaSlicer; Bambu Studio has no such library. A library preset that names its printers (`Polymaker PolyLite PLA @BBL A1`) is offered for those printers. A generic one (`Generic PLA @System`) is offered for a printer only when that printer has **no preset of its own for the same filament** — "the same filament" being the name up to its `@` — so a printer with a `Generic PLA @BBL X1C` is not offered `Generic PLA @System` beside it.
- **A printer preset saved under a name of your own** (`Bambu Lab H2D 0.4 nozzle - Skew`) is the printer it was saved from: its model, nozzle and compatible process and filament profiles are the parent's, and it slices as that printer with your changes. A printer preset cloned in the slicer under its default `# …` name is matched as the preset it copies.

### Slice as designed (keep the file's embedded settings)

Normally the slice applies your picked **Printer / Process / Filament** presets,
which *override* whatever the file's author baked into its embedded
`project_settings.config`. That override is what makes re-slicing for a different
printer work — but it also means a [MakerWorld](/features/makerworld/) model set up for,
say, five walls comes out at your process preset's default of two.

When the source 3MF carries embedded settings **and** the printer you've picked
matches the printer the file was designed for, the modal shows a **Use the file's
built-in settings** checkbox. Tick it and BamDude slices with no preset override,
so the designer's own wall count, infill, filament and other process settings
drive the result.

- **The preset dropdowns and the bed-type picker grey out** — printer, process,
  filament and bed type. They're bypassed on this path, so they're locked to make
  that obvious (and so changing the printer can't silently pull you off the
  design and hide the checkbox).
- **Filament comes from the file too**, not your AMS picks. If the file's
  filaments don't match what's loaded, map them on the printer, or leave the
  checkbox off and pick your own.
- **It's offered only when your printer matches the design's target model.**
  Honouring embedded settings for a *different* model would place the object on
  the wrong bed — that's exactly what the preset path is for — so the checkbox
  simply isn't shown when the printer differs.

:::note[This is not a settings merge]
It's all-or-nothing: you get the designer's complete profile, or you get
yours. Keeping the author's walls while swapping in *your* filament isn't
supported — for that, use **The designer's print settings** below, which is
per-setting and works across printers.
:::

### The designer's print settings (per-setting, across printers) { #designer-settings }

The middle ground between "your preset" and "slice as designed": pick your own
printer, process and filaments, and carry **only the individual settings the
author changed**.

When the source 3MF declares deviations from its stock profile, the Slice modal
adds a **The designer's print settings** panel listing exactly which process
settings the author changed and what each was set to, with a checkbox per
setting. Only what you tick is applied.

| Group | Examples | Default |
|---|---|:---:|
| **Design intent** | wall count, infill density and pattern, supports, seam position, brim, ironing | :material-check: ticked |
| **Defines the preset** — badged `overrides preset` | layer height, first-layer height | :material-close: unticked |
| **Machine-tuned** — badged `machine-tuned` | speeds, accelerations, jerk, fan speeds, temperatures, prime-tower geometry | :material-close: unticked |

Layer height and first-layer height *are* the process preset you picked — "0.08mm High Quality" is its
layer height — so the file's value is offered, with the preset's own beside it, but never ticked for you:
a file's 0.2 never slices quietly over an explicitly picked 0.08 preset.

Machine-tuned values were chosen for the *author's* printer. On yours they can be
merely wrong, or outside the range your profile accepts — which fails the slice
outright — so they are listed with a badge and left off for you to decide.

**Supports follow the ticks.** A file with supports switched on turns them on
for your slice too — they are design intent, ticked by default. Untick them and
the slice keeps your preset's own support settings; an unticked support setting
is not carried in behind your back. A file that records no deviations at
all (an older export, say) has nothing to tick, and its supports are
carried as they are.

The same ticks appear beside each option in the **Process settings** panel, and
a tick in either place is the same tick. That panel hides or greys out an
option only when the slicer would — judged by your preset's values, the file's
values you ticked and anything you typed, not by the slicer's built-in
defaults, which would switch off the whole Support page for a preset with
supports on. A hidden or greyed option's "from file" tick can still be cleared.

:::note[Nothing here is guessed]
Bambu Studio writes the list of deviations into the 3MF itself
(`different_settings_to_system` in `Metadata/project_settings.config`).
BamDude reads that list; it does not diff profiles or infer intent.

A file whose list doesn't match its own filament count is **ignored rather
than interpreted** — misreading it would risk carrying the author's machine
start-up G-code onto your printer.
:::

The panel works when re-slicing for a **different** printer, which is exactly
where "Slice as designed" isn't offered. It also appears when re-printing from an
archive.

When you export a sliced 3MF using Bambu Studio with a built-in or stock Bambu Cloud process, BamDude records the process settings it changed. A saved stock reference keeps this behavior when a private preset shares its name. Bambu Studio uses the recorded list to retain your overrides and selected designer settings when it reopens the project with the system preset.

### Filament slots your plate doesn't use

In a multi-plate project each plate usually paints with only some of the
project's filament slots. The slice dialog labels the others **"– not used by
this plate"** and greys out their dropdowns — but the slicer still wants a
profile for every slot, and it validates all of them.

A slot counts as used when the plate's objects print with it — their filament
assignments and the paint on their surfaces — and also when the slice's process
settings name it: the support and support-interface filament while the slice
prints support material (supports on, a raft, or support enforced for the first
layers, as in Bambu Studio), the wall, surface and infill filament pickers, and
OrcaSlicer's prime tower filament while the prime tower is on — under the names
OrcaSlicer gave these settings before as well. A height range set on an object
counts with the filament it prints with and its own pickers, and a tool change
placed at a layer with the filament it switches to. Those are the
settings the slice runs with: the picked process preset's own values, read from
the slicer that slices, the designer's settings you left ticked and what you
change in the dialog's settings panel. Pick a support filament there and its slot's dropdown opens; switch
supports off and it greys out again, unless the file's own settings print with
that slot. What one object or part of the plate sets for itself in the file counts
too – supports or a raft switched on for that object alone, a wall or infill
filament picked for it – laid over the slice's settings as the slicer lays them:
an object with its own supports prints them with the support filament the dialog
sets, and that slot's picker opens. Slicing **as designed** takes them from the
file alone. A project
saved by Bambu Studio before 2.4 names slot 1 in its wall and infill pickers even
when nobody picked it, so in a file such a value counts only when the designer
picked it. Slicing such a project as designed on the Bambu Studio slicer still
prints its walls and infill with slot 1, as Bambu Studio reads such a project,
and the dialog marks slot 1 used; OrcaSlicer prints them with each object's own
filament.

The count leans wide on purpose. OrcaSlicer prints its prime tower filament only
on a plate whose objects and supports name more than one filament between them –
one filament named by both counts twice – and reads a Bambu Studio
wall or infill picker of 1 – an object's, or one under an older name – as the
object's own filament; the dialog and the slice still count those slots. A slot
left out of the count would take another slot's profile, which is wrong if the
plate prints with it; a slot counted only keeps the profile picked for it.

For a project that has not been sliced yet, the dialog reads the plate's slots
from the file, as the slice itself does. Only a file that does not say what sits
on which plate is asked by a short preview slice, and when that gives no answer
either, every slot stays open. A project already sliced is read the same way: the
dialog offers the slots its plate's objects print with, not the ones its earlier
slice used, so a filament that slice took only for supports since switched off is
not marked used.

So before slicing a single plate, BamDude replaces every unused slot's profile
with the one from the plate's **lowest used slot** — the profile only: the slot keeps its own colour in the sliced file. That keeps the slot count
(and the file's per-slot references) intact while every loaded profile is one the
plate prints with, so a profile saved for another printer (e.g. an
`@Bambu Lab H2D` filament baked into the source file) in a slot your plate
ignores does not stop the slice with *"filament preset (slot N) is not
compatible with printer …"*. The slicer's check of the filaments' temperatures
reads only the filaments the plate prints with, so an unused slot never trips it.

Slicing **all plates** skips this: across the whole project every defined slot is
used by some plate, so each one's profile is honoured as picked. Slicing **as
designed** skips it too: it loads no filament profile at all.

### Add a filament { #add-filament }

**Add filament** under the filament rows adds a slot after the file's own, with a profile (the first row's to start), colour, side and [Filament settings](#filament-settings) of its own – so supports, an interface or a region can print in a filament the model does not use: pick it in the process settings. Up to 16 filaments, the file's own included. Only the last added row has **Remove filament**, greyed out while a process setting prints with it. Offered for 3MF and STL files; not with the file's own settings, which add nothing – the added rows are hidden while they are on.

In a 3MF project without mixes, an added filament nothing prints with is left out of the slice, and its row says so.

In a [mixed-colour project](#mixed-filaments) the added filaments go in before the mixes, as Bambu Studio's own renumbering puts them: each mix moves up by the number added, and the dialog shows it with its new number – in the block, in the process settings and in what the slice is sent; a setting you typed that names a mix moves with it. The file itself is not changed. This takes the Bambu Studio slicer with an up-to-date container; an older one refuses the slice and asks for a rebuild. OrcaSlicer cannot add a filament to a mixed-colour project: slice it with Bambu Studio, or without the added filament. Nor can a mixed-colour project whose list of filament colours is not as long as its list of filaments.

### Mixed-colour projects { #mixed-filaments }

Bambu Studio can mix two or more filaments of one material into a new colour – a *mixed filament*, printed by alternating thin layers of them, in fixed shares or as a gradient from the bottom of the model to the top. A mix is a slot of the project, but it takes no profile of its own: it prints with the profiles of its filaments.

- The dialog's filament rows are the project's filaments, never its mixes. A mix the slice prints – one the plate's objects use, or one only a process setting names, such as the support interface – opens the row of every filament it is made of.
- The mixes the slice prints stand in a **Mixed filaments** block under the rows: each with a swatch in the colour Bambu Studio gives it from the colours picked for its filaments (worked out by Bambu Studio's own mixing model once the profiles are picked) and its filaments with their shares.
- **Tune** changes a mix for this slice only – never the library file or the archive: the share of each filament (whole percents, each at least 10 %, adding up to 100 %), a gradient's share at the bottom and at the top with **Reverse**, a gradient's **Curve** (points of height and share; while it is set, it decides the shares and the range applies only without it) and **One gradient per part**. **Back to the file's mix** drops the changes. What a mix is made of, and making or deleting one, stays in Bambu Studio.
- The process-settings panel offers a mix where the slicer's own panel does: Bambu Studio in its support, support interface, wall and infill filament pickers; OrcaSlicer in its wall, surface and infill pickers, not for supports or the prime tower.
- Bambu Studio does not slice a broken mix: one made of a filament the project does not have, of another mix, of filaments of different materials – by the profiles picked – or on nozzles of different sizes. The block names the mix and why, and **Slice** waits while the slice prints one.
- Without Bambu Studio's mixed-colour sublayers, which its stock process profiles switch on only for some P3C and H3C profiles, a mix's shares are rounded to simple fractions and whole layers alternate; the block says when they are off for the slice, and warns when they meet a project with a variable layer height.
- A project with a filament after a mix – Bambu Studio never writes one, an edited file may – slices only with the file's own settings.
- OrcaSlicer slices mixed-colour projects too, their shares, gradients and curves included.

### Painted multi-colour models { #painted-models }

A model painted with several filaments in the slicer keeps its colours when sliced here. Which slots a plate prints with is read from the objects' filament assignments **and** from the paint data on their surfaces, and every painted area counts, however small — a colour used on one small detail makes its slot a used one, sliced with the profile picked for it. A slot the plate really does not use keeps its own colour in the sliced file, whatever profile stands in for it.

### Reachability indicators

The state of the slicers surfaces in three places, sharing one React Query cache + the `GET /api/v1/slicer/health/{slicer}` endpoint (30 s in-process cache):

- **Settings → Slicing** — a status for each slicer: the version when it is ready, else the error or the [state of the installed slicer](#installed-slicer); under it the [version of the service](#updating-the-sidecars) that runs the slicer, with a note when a container is older than BamDude needs.
- **Slice modal** — the picker cards each carry a live health badge (see above), and a note under them when the picked slicer's container is older than BamDude needs — see [Updating the sidecars](#updating-the-sidecars) — or when the installed slicer is of another version than BamDude is checked with.
- **Information → Services → Slicers** — version, state and where it runs for each slicer: the address of a sidecar, or the number of restarts of an installed one's service; and the version of the service, its Node.js and its build (auto-refresh 30 s alongside the rest of system info).

A persistent toast in the bottom-right tracks the job: live progress percent + elapsed time, replaced by a transient success / error toast on completion. The sliced output lands in the same library folder with `.gcode.3mf` extension and `source_type='sliced'` provenance — the original file is untouched.

The success toast stays up for ten seconds with **Add to queue**: it opens the queue's print dialog on the file the slice made – or on the archive, when an archive was sliced again – where you can also have the file [removed from the library once it prints](/features/print-queue/#remove-after-start). The button is there for whoever may queue prints (`queue:create`); for a re-sliced archive, also `archives:reprint_own` or `archives:reprint_all`.

---

## :material-shield-key: Permissions

| Permission | Grants |
|------------|--------|
| `library:upload` | Trigger a slice from the File Manager (the sliced output is a fresh library upload). |
| `archives:reprint_own` / `archives:reprint_all` | Slice an archive — beside `library:upload`. Re-slicing makes new print work from the archive, so it asks the right to reprint it: your own prints, or any. An API key cannot re-slice an archive its owner may not see. |
| `library:read` | Poll the job-tracker toast (`/api/v1/slice-jobs/{id}`) and the filament-discovery preview slice progress (`/api/v1/slicer/preview-progress/{id}`). |
| `cloud:auth` | Required to fetch the `cloud` preset tier — without it, the modal shows only `local` + `standard` tiers. |
| `printers:read` | The **Only models of my farm** / **Only filaments that are loaded** switches of the Slice modal, and what the nozzle pickers show the slice will send — without it neither is shown. |

The Settings → Slicing toggle, **Where it runs** and the URL fields are gated by `settings:update`.

---

## :material-alert-circle-outline: Failure modes { #failure-modes }

- **The installed slicer is not ready** → nothing is sliced, and the message says why: still starting, not found, presets not downloaded. Over the API it is a 503 with `error: slicer_not_ready` and the `state`. What each state means: [A slicer installed on the computer](#installed-slicer).
- **Sidecar offline** → 502 surfaced as toast, job marked failed; original file untouched. "Could not connect" and "gave up waiting" are reported as **different** things, and the timeout message names the limit that was reached and where to change it.
- **Slice produced nothing** → a reply that is "OK" with a few bytes — a misconfigured slicer service, a reverse proxy returning its own error page, a truncated response, the slicer crashing without writing output — is **rejected before the file is stored**, rather than being saved, queued, and sent to a printer that then does nothing. A slice refused as too large is named for what it is: a size limit on the proxy in front of the slicer, not a fault of the slicer.
- **Profile not found** → 400 names the missing profile so you can add it via [K-Profiles](/features/kprofiles/) or pick a different tier.
- **A preset the slicer cannot resolve** → a preset is a chain: it inherits from a parent, and the slicer has to find every link. When one is missing the slice is refused and nothing is sliced — never sliced on the slicer's built-in defaults — and the message names the preset and the missing parent: *"The preset 'X' cannot be sliced: its parent preset 'Y' is not among the slicer's profiles, so nothing was sliced. Pick another preset, or rebuild the slicer containers if the parent belongs to a newer slicer version."* For a **Standard** pick that the running slicer does not have: *"The preset 'X' is not among the slicer's profiles, so nothing was sliced. …"* What to do: pick another preset — a stock one of the same printer or filament; for an imported preset whose parent was not fetched at import, re-import it once the parent can be fetched ([Local Profiles](/features/local-profiles/)); when the parent belongs to a newer slicer, raise the slicer version and [rebuild the containers](#updating-the-sidecars). This refusal does not fall back to the file's embedded settings (below), and it needs a current sidecar.
- **The archive has only the G-code** – some slicers send the printer a file without the 3D model. The dialog says so and keeps **Slice** off; attach the project with **Upload Source 3MF** in the archive's menu.
- **The slicer refuses the slice** (a filament the bed plate does not take, an object that does not fit the bed, a part hanging in the air, a preset the slicer cannot load, …) → the **Slice failed** window says what is wrong and what to do about it, in your interface language, chosen by the slicer's error number — for example *"A filament of this slice cannot be printed on the selected bed plate. Pick another bed plate in the Slice dialog, or another filament for that slot."* When the slicer gave a reason of its own, it follows in quotes, as the slicer wrote it: *… The slicer says: "Plate 1: Cool Plate does not support filament 1"*. Slicing every plate of a project names the plate that was refused (*"Plate 2: …"*). The slicer's internal bookkeeping lines are left out; BamDude's log keeps the sidecar's answer with the slicer's console output, shortened. Such a refusal is about the file's content: it is answered as a refusal (400) and never retried with the file's embedded settings (below). It needs a current sidecar — on an older one the Slice dialog asks you to [rebuild the containers](#updating-the-sidecars). An error number the pinned slicer version does not know reads *"The slicer refused the slice with error N."*
- **Sidecar rejects the file** for any other reason (a failure before the slicer ran, an upload the sidecar does not take) → the message shows the sidecar's own text, so you don't have to dig in container logs. On an older sidecar a slicer's refusal shows the slicer's own English line instead of the sentence above.
- **Embedded-settings fallback** — after a slicer crash with the selected profiles, BamDude can retry a 3MF once using the settings in `Metadata/project_settings.config`. It retries only when the file and the selected printer profile identify the same known printer model. Otherwise the original error is shown. A successful retry marks the result with `used_embedded_settings: true`.
- **Cloud presets unreachable** (token expired / network down) → the modal renders the `cloud` tier with a status banner and falls back to `local` + `standard` only.

---

## :material-link-variant: Related

- [File Manager](/features/file-manager/) — where the Slice button lives.
- [K-Profiles](/features/kprofiles/) — how to feed your local OrcaSlicer filament profiles into the `local` tier.
- [MakerWorld import](/features/makerworld/) — pair imported plates with server-side slicing when no plate matches your printer.
