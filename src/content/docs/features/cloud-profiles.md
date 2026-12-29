---
title: "Cloud Profiles"
description: "Per-user Bambu Cloud sign-in with regional split, MFA, and direct preset/device access from BamDude"
---

Cloud Profiles is the bridge between your Bambu Cloud account and BamDude. Once signed in, your filament / process / printer presets become visible inside the slice modal alongside any locally imported ones (see [Local Profiles](/features/local-profiles/)), printer-firmware checks gain access to the Bambu device list, and slicing pipelines can resolve the same preset names as Bambu Studio.

If Bambu Cloud returns an empty preset category, the other categories still appear in Cloud Profiles. The slice dialog keeps the available cloud and local presets.

The integration is **per-user**. Each BamDude account holds its own Bambu Cloud token — your colleague signing into their own Bambu account doesn't kick you out, and your token doesn't leak into theirs.

:::tip[Also using OrcaSlicer's cloud?]
BamDude can sign into **[Orca Cloud](/features/orca-cloud/)** in parallel — OrcaSlicer 2.4.0-alpha's Supabase profile sync — and surface those profiles alongside your Bambu Cloud presets in the slice modal (ranked above Bambu Cloud). The two integrations are independent; connect either, both, or neither.
:::

---

## :material-earth: Per-user region (BamDude addition)

Bambu Cloud is split across two regional backends — `bambulab.com` (global) and `bambulab.cn` (China) — and your account lives on exactly one of them. Upstream Bambuddy stores the region globally, so an install with mixed users couldn't have one account on global and one on China at the same time.

BamDude lifts that limit with migration **m011**: every `User` row carries its own `cloud_region` column (`global` / `china` / `null`). Sign-in writes the region you picked, and every subsequent request from that user uses the matching backend host, even after a restart. Two users on different regions in the same install is a supported configuration.

| Stored on | Field | Default |
|---|---|---|
| `users` row (auth enabled) | `cloud_token`, `cloud_email`, `cloud_region` | `null` until signed in |
| `settings` table (auth disabled) | `bambu_cloud_token`, `bambu_cloud_email`, `bambu_cloud_region` | Fallback path — single global cred bag |

A `null` / empty / unknown region is treated as `global` for legacy rows that predate the column.

---

## :material-login: Sign-in flows

**Settings → Cloud Profiles → Connect to Bambu Cloud.** Three sub-flows are supported, picked by your account's MFA setup or your preference:

### 1. Email + password + email OTP

Standard Bambu Cloud login for accounts without TOTP.

1. Pick your **region** (Global / China)
2. Enter Bambu **email** + **password**
3. Submit — BamDude calls `/v1/user-service/user/login` and gets back `needs_verification=true`
4. Bambu emails a 6-digit code; type it into BamDude's verify dialog
5. BamDude calls `/cloud/verify` with the code → token stored on your user row → status flips to **Connected**

### 2. Email + password + TOTP

For accounts with an authenticator-app TOTP enrolled.

1. Same first three steps as above, but the login response has `verification_type='totp'` + a `tfa_key`
2. Open Google Authenticator / Authy / 1Password
3. Enter the current 6-digit code
4. BamDude calls `/cloud/verify` with `tfa_key` + code

The flow auto-detects which method your account uses — the dialog renders the right prompt without you choosing.

:::tip[TOTP > email]
If your account has both, TOTP is faster (no email round-trip) and works offline. Make sure your device clock is in sync — TOTP windows are 30 s, a clock drift > 1 minute will make every code look wrong.
:::

### 3. Direct access-token paste

For headless setups, SSO accounts, or environments where the email/OTP round-trip won't work.

1. Click **Use access token instead**
2. Obtain a Bambu Cloud bearer via [`bambu-lab-cloud-api`](https://pypi.org/project/bambu-lab-cloud-api/), or from a browser logged into MakerWorld (DevTools → Application → Cookies → `token`). Bambu Studio no longer exposes the token in any UI, so the old "grab it from Studio" route no longer works. Treat the cookie value as a secret.
3. Paste it into the **Access token** field, pick the region. Whitespace around the pasted value is trimmed. A value that cannot be a token at all — empty, with a space or a line break inside, or with non-ASCII characters — is refused at once as *Invalid token*, before Bambu is asked
4. BamDude verifies the token by calling `/v1/user-service/user/profile`. On success the token is stored against your user row

:::note[China-region accounts must use token login]
China-region Bambu accounts are bound to a phone number rather than an email, so the email/password flow can't be used — the access-token path above is the only way in.
:::

:::note[Cloud Access Token vs Printer Access Code]
The Cloud Access Token is the bearer used for the Bambu API + MQTT — that's what this page wants. The Printer Access Code on the printer's screen (Network settings) is the per-printer LAN credential — different field, different page (the [Printers](/features/printer-control/) form).
:::

### When Bambu Cloud cannot be reached { #cloud-unreachable }

An outage on Bambu's side is told apart from a wrong credential, in all three flows:

| What happened | What you see |
|---|---|
| Bambu Cloud does not answer, or answers with a server error or a page where data belongs | *Bambu Cloud could not be reached: …* with the cause, or *Bambu Cloud could not be reached (it answered HTTP 503)* with the status it gave. Your password, code or token was not judged, and a sign-in that is already stored is kept. Try again later. |
| Wrong password or verification code | Bambu's own refusal message. |
| A pasted token Bambu refuses | *Invalid token*. |
| The stored session has expired and cannot be renewed | The sign-in-expired notice — see [Token lifetime](#token-lifetime). |

The same holds after sign-in: when Bambu Cloud cannot be reached, the preset list, the device list and the firmware check say so and leave the stored sign-in alone. Over the API these are a `502` carrying the message; `401` is answered only when Bambu refused the credential itself.

---

## :material-clock-end: Token lifetime { #token-lifetime }

Bambu Cloud bearers are not permanent. BamDude also stores the
**refresh token** from the login response, and when Bambu reports the stored
token expired it first renews the pair silently — the connection self-heals
within minutes instead of demanding a re-login with an email code every few
months. Only when the renewal itself is refused does the sign-in-expired flow
below appear. Access tokens pasted by hand have no refresh token, so their
expiry leads straight to that flow.

The renewal happens wherever the sign-in is used — the cloud profile pages,
[MakerWorld](/features/makerworld/) downloads, the Slice dialog's cloud presets and the
Git backup's cloud-profile export — and the request that met the expiry is
repeated and succeeds. Requests that meet it at the same moment share one
renewal. If Bambu Cloud cannot be reached for the renewal, the request answers
*Bambu Cloud could not be reached to renew the expired sign-in. Try again
shortly.* and nothing stored changes.

BamDude checks the stored token **against Bambu Lab** rather than assuming it
still works, so **Connected** means Bambu accepted it — not merely that one is
saved. The answer is cached for a few minutes so the several places that poll it
don't each pay a round-trip.

### When the sign-in expires

When the token lapses, **every** Bambu Cloud feature stops at once — cloud
profiles, MakerWorld, slicer presets and printer firmware checks — because they
all carry the same token. The first genuine rejection is recorded once and shared,
so they all agree at the same moment rather than each rediscovering it. The
firmware-updates check reports the expired sign-in as such, instead of listing
your printers with an unknown firmware version.

The Profiles page shows the login form again **with an explicit "sign-in expired"
notice**, so you know why it reappeared. Sign in again there and everything
resumes; nothing else needs reconfiguring.

:::note[An outage is not an expiry]
Only Bambu's documented expiry answer counts as expired. A stray 401 — a
region- or endpoint-specific refusal, a Cloudflare interstitial, a brief blip
— is treated as transient and leaves you signed in. If Bambu Lab is
unreachable altogether, the last known status is kept, so an outage on their
side can never sign you out of a working session.
:::

The same token also gates [MakerWorld import](/features/makerworld/) downloads — if your MakerWorld page suddenly shows `can_download=false`, an expired Bambu Cloud token is the most common cause.

---

## :material-database-search: What gets pulled

Once connected, the slice modal and other consumers can read your Bambu Cloud data live:

| Data | Endpoint | Used by |
|---|---|---|
| Filament / process / printer presets | `GET /api/v1/cloud/settings` | Slice modal, AMS slot config |
| Single preset detail (full setting JSON) | `GET /api/v1/cloud/settings/{id}` | "Inspect preset" / inheritance display |
| Bound printer devices | `GET /api/v1/cloud/devices` | Printer-add wizard, Bambu-Cloud firmware check |
| Per-device firmware | `GET /api/v1/cloud/firmware-updates` | Cloud-side firmware check (different from the LAN-only path in [Firmware Updates](/features/firmware-updates/)) |
| Filament-id → name resolution | `POST /api/v1/cloud/filament-info` | AMS tray tooltips, K-profile filament labels |
| Official filament names | `GET /api/v1/cloud/builtin-filaments` | Served from the built-in [family catalog](/features/filament-families/) |

Custom (private) presets land first in the list, public (built-in) presets after. The Slice dialog lists them as two groups — **Bambu Cloud – my presets** and **Bambu Cloud** — beside [Local Profiles](/features/local-profiles/), Orca Cloud and the slicer's standard presets. Nothing is merged by name: a preset that exists under one name in several sources is listed once per source (see [Slicer API → Preset lists](/features/slicer-api/#preset-lists)).

The **Preset source** segment of the Slice dialog, [filament calibration](/features/filament-calibration/) and [Assemble project](/features/assemble-project/) counts the presets you saved in Bambu Cloud as **My Presets** — with your imported profiles and every [Orca Cloud](/features/orca-cloud/) profile, since Orca Cloud holds only your own — and Bambu's stock cloud presets as **Built-in**. The same rule decides which presets this page lets you edit.

A cloud filament preset's **material** comes from the filament family the preset belongs to — by its setting id, else by the family the preset names, else from its own filament type — and never from its name. A preset for a printer the slicer's bundle does not cover therefore still has a material; one whose material nothing states counts as "unknown" rather than guessed, and stays eligible in the Slice dialog's pre-pick.

:::note[The tab shows your presets only]
The Bambu Cloud tab lists the **private** half of the listing — your own
presets — like the Orca tab does. The cloud's public catalog is not
browsable there: a profile you want to see arrives after you save
or enable it in the slicer. The printer filter lists the printer models
your presets mention, with the "A1M" / "A1 mini" spelling variants
collapsed onto one row.
:::

---

## :material-pencil: CRUD on cloud presets

The filament preset editor takes its **Filament Type** choices from **Settings → Slicing → Preferred Slicer**. For example, Bambu Studio offers `TPU-AMS` and OrcaSlicer offers `SBS`. A profile's current type stays selected when you switch slicers or edit an imported profile with a type outside the list.

Cloud Profiles isn't read-only:

| Action | Endpoint | Effect |
|---|---|---|
| **Create** | `POST /api/v1/cloud/settings` | Creates a new preset on Bambu Cloud — inherits from a base, stores only the diff |
| **Update** | `PUT /api/v1/cloud/settings/{id}` | Renames or updates the setting JSON; its type and base preset stay as they were — saved as a new copy under a new id (see below) |
| **Delete** | `DELETE /api/v1/cloud/settings/{id}` | Removes the preset from Bambu Cloud — cannot be undone |

### An edit keeps what refers to the preset { #edit-keeps-references }

BamDude saves an edit by deleting the preset and saving it again, and the copy gets a **new id**. What BamDude stored under the old id moves to the new one in the same step: the Bambu Cloud presets of your [saved slice settings](/features/slicer-pipelines/), a spool's slicer preset (in Spoolman too), the cloud copy a [custom filament](/features/filament-families/) was pushed to and a Flow Rate calibration waiting for its second pass. Pushing a custom filament again renumbers its cloud copy the same way, and the same references follow it. The Slice dialog and the spool editors list the edited preset at once, not after their cached lists expire. If something could not be moved – Spoolman did not answer, for example – the edit still stands, and a warning says what still names the old version.

If Bambu Cloud refuses the new copy after the old one was deleted, BamDude saves the old preset again as it was, and the message says so. The preset comes back under another id, the references follow it there, and the editor stays open on it, so **Save** tries the edit again. If even that is refused, the message says the previous version could not be restored, a warning says what still names it, and **Create** in the open editor saves the preset from what it holds – your edit included, as the type and base it had – and moves those references to it. If BamDude was restarted in between, a day has passed or the Bambu Cloud sign-in has changed since (another account, or the same one signed in again), Create saves the preset and moves nothing, and a warning says so. When a push of a custom filament loses its cloud copy the same way, the warning says what still names it: push again, then choose the new copy there.

Renaming a preset to a name another of your presets already has is refused before anything is deleted: choose another name. Messages about a push are shown in the interface language; what Bambu Cloud answers stays as Bambu wrote it. When Bambu Cloud's answer is lost (no connection, a server error), BamDude looks in the preset list for a preset of the new name that was not there before the edit, so another preset of that name is never taken for the copy; it asks the list a second time when the copy is not there yet. If the list cannot be read, the message says the edit could not be confirmed – check the list.

The field-definition catalog at `GET /api/v1/cloud/fields/{filament|process|printer}` powers the form — it tells the UI which keys exist for each type, their label, units, validation bounds, and dropdown options.

The **base preset** dropdown in "New preset" offers two groups: **your own
presets and families** (a custom filament created in BamDude appears here once
pushed — a new preset based on one becomes that family's child) and **standard
presets narrowed to your farm's printer models** rather than the full list for
every machine Bambu makes.

**Upload** in the preset window, or a `.json` file dropped on it, fills the form from a preset file. The base you picked stays the preset's parent unless the file names a parent of its own; the window then shows that one after **Inherits from**. You can pick or change the base after the upload too: it changes only the parent, and the values stay. A preset pasted into the **JSON** tab is read the same way. When Bambu Cloud refuses a preset, the message carries the reason Bambu gave, or the HTTP status with its answer.

The tab also carries a **Create filament** button — Bambu Studio's Create
Filament dialog, with the family born directly in the cloud. See
[Filament Families](/features/filament-families/#creating-your-own-filament).

---

## :material-shield-key: Permissions & encryption

| Permission | Grants |
|---|---|
| `cloud:auth` | Sign in / out, list / inspect / create / update / delete cloud presets, read connection status |
| `printers:read` | List bound cloud devices (`/cloud/devices`) |
| `firmware:read` | Read cloud-side firmware status (`/cloud/firmware-updates`) |
| `inventory:read` | Read filament-info / built-in filament fallback (used to label AMS tray tooltips) |

Default groups grant `cloud:auth` to **Administrators** and **Operators**; **Viewers** don't get it (read-only users shouldn't be writing tokens to anyone's account).

### At-rest encryption

When the install has `MFA_ENCRYPTION_KEY` set (Fernet key), TOTP secrets and other MFA cluster fields are encrypted at rest. The Bambu Cloud token field is **not** Fernet-encrypted today — it's stored as a plain `String(500)` on the `users` row. If you need encryption-at-rest for it, run BamDude on an encrypted database volume; the token doesn't leak through API responses (only the auth-status flag, email, and region are surfaced).

---

## :material-power-plug: Headless / API key access

API keys created in BamDude can call the cloud routes the same way they call any other route. Grant `can_read_status` if the key needs to read presets / devices, and the standard `X-API-Key` header rules apply (see [API Keys](/features/api-keys/)).

UI-created API keys are **stamped with the creating user's id**, so the cloud-side calls run against that user's per-user Bambu Cloud token — provided the key has the **Use Bambu Cloud** toggle ticked at create time. Without that opt-in flag, `cloud:*` routes refuse the call rather than silently spending the owner's cloud token. Pre-0.4.3 ownerless keys (the "Legacy" badge in the API-keys list) cannot be promoted to cloud-spend — the toggle is rejected at save time on rows without `user_id`. To migrate, re-create the key under your user account.

For setups without per-user Bambu Cloud (single-user / auth-disabled), the global Settings-table cred bag is the natural store and Cloud-flagged keys still fall through to it as a last resort.

---

## :material-help-circle: Troubleshooting

<details>
<summary>Login returns <code>Invalid credentials</code> but the same password works in Bambu Studio</summary>

Region mismatch is the usual cause — picking **Global** when the account is registered on the China backend (or vice versa) returns generic auth failures, not a friendly "wrong region" hint. Toggle the region dropdown and retry.

</details>

<details>
<summary>Sign-in answers <em>Bambu Cloud could not be reached</em></summary>

Bambu Cloud did not answer, or answered with a server error — BamDude's server could not get through to it. Nothing about your password, code or token was checked, and a stored sign-in is kept. Check that the BamDude host has internet access, then try again later. See [When Bambu Cloud cannot be reached](#cloud-unreachable).

</details>

<details>
<summary>A pasted token is refused as <em>Invalid token</em></summary>

Either the value cannot be a token — it is empty, or has a space, a line break or a non-ASCII character inside (copy the cookie value alone) — or Bambu refused it.

</details>

<details>
<summary>TOTP code rejected</summary>

Clock drift. Open your phone's settings → Date & time → enable Network-provided time. TOTP windows are 30 s, anything over a minute of drift will reject every code. Re-enrol in your authenticator app if the drift is persistent.

</details>

<details>
<summary>Connected, but the preset list is empty</summary>

Two common causes. **(1)** You signed into a sub-account that has no presets — log out and back in with the parent account. **(2)** The slicer-presets cache is stale; the slice-modal will repopulate it on the next open (5-minute TTL) or you can force-reopen the modal.

</details>

<details>
<summary>Status shows Disconnected after a week</summary>

Token expired or revoked server-side. Run the sign-in flow again. If this keeps happening on the same account, Bambu Cloud is forcing re-auth — the access-token paste flow lasts longer for some accounts than the email/password flow.

</details>

<details>
<summary>Other users see my cloud presets</summary>

They shouldn't — `cloud_token` is stored on `users.{your-id}` and the `/cloud/*` route handlers always pull `current_user.cloud_token`. If you actually see this, you're running with auth disabled (where everyone shares the global Settings cred bag) — enable auth and each user gets their own token.

</details>

<details>
<summary>China region — login works but presets won't load</summary>

The TOTP verification has to hit `bambulab.cn`'s TFA endpoint, not `bambulab.com`'s. BamDude routes by the `region` field on the verify call — make sure the region you picked at login matches what the verify dialog sends.

</details>
