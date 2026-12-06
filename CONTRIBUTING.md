# Contributing to the BamDude documentation

The site at <https://docs.bamdude.top/> is built with
[Astro Starlight](https://starlight.astro.build/) from the Markdown in this repository.
Until December 2026 it was MkDocs Material; the pages kept their URLs, anchors and most
of their syntax, but a few Material habits no longer work — see
[What does not work](#what-does-not-work). Agents: [`CLAUDE.md`](CLAUDE.md) has the
same rules in short form.

## Before you start

- Node 22.23.4 or newer, then `npm ci`.
- `npm run dev` — live preview on <http://localhost:4321/>.
- Before a pull request: `npm run build` (a broken link or anchor fails it),
  `npm run check:site` (what the build cannot see — see [Checks](#checks)) and
  `npm run typecheck`.
- Pull requests go into **`dev`**. `main` is the published site; a push to `main`
  deploys it, and only the maintainer promotes `dev` to `main`.

## Where things live

| Path | What |
|---|---|
| `src/content/docs/<path>.md` | An English page, served at `/<path>/` |
| `src/content/docs/uk/<path>.md` | Its Ukrainian twin, served at `/uk/<path>/` |
| `src/sidebar.mjs` | The navigation: every page once, with the Ukrainian label of each entry |
| `public/assets/images/` | Pictures, linked as `/assets/images/…` |
| `public/assets/downloads/` | Files to download (the Obico ML installer) |
| `public/brand/` | The landing's icons, at the landing's paths — do not move them |
| `src/content/i18n/` | The site's own interface strings |
| `scripts/published-urls.txt` | Every URL the site has published |

`index.md` is a section's own page (`features/index.md` → `/features/`). A page that
uses tabs is `.mdx` instead of `.md`; the URL is the same.

## The rules

1. **Both languages, in the same change.** Every English page has a Ukrainian twin
   at the same path under `uk/`, with the same headings in the same order. A change to
   one is a change to both. A Ukrainian page links only to Ukrainian pages (`/uk/…`);
   the build fails otherwise.
2. **The page describes what the app does now.** Button, field and menu names are
   copied from the app's locale files (`frontend/src/i18n/locales/{en,uk}.ts` in
   [kainpl/bamdude](https://github.com/kainpl/bamdude); the Telegram bot's from
   `backend/app/data/telegram_ui_{en,uk}.json`), and every claim is checked against the
   code. When a change makes a sentence false, the sentence is corrected in the same
   change.
3. **No version notes.** No "since 0.7", "new in", "in development". The site describes
   the current release; the changelog lives in the app's repository.
4. **A published URL never disappears.** `npm run check:site` fails when a URL in
   `scripts/published-urls.txt` no longer answers, so moving, renaming or removing a page
   is agreed with the maintainer first.

## A new page

1. Write `src/content/docs/<path>.md` and `src/content/docs/uk/<path>.md`, each with:

   ```yaml
   ---
   title: "Spool Labels"          # the <title>, the sidebar label, the social title
   description: "One sentence"    # search results and llms.txt
   ---
   ```

   `heading: "…"` sets a visible H1 different from `title` (the home page uses it).
2. Add it once to `src/sidebar.mjs`: `{ "slug": "features/labels" }` takes each
   language's page title as its label; with `"label"`, also give
   `"translations": { "uk": "…" }`, or the Ukrainian sidebar shows the English one.
3. When the page is live, add its URL to `scripts/published-urls.txt`.

## Writing a page

**Callouts**

```md
:::note[Optional title]
Text.
:::
```

`note`, `tip`, `caution` and `danger`.

**Collapsible block** — HTML, with blank lines around the Markdown inside:

```md
<details>
<summary>The printer never prints</summary>

Text with **Markdown**.

</details>
```

**Tabs** — the page must be `.mdx`, with the import after the frontmatter:

```mdx
import { Tabs, TabItem } from '@astrojs/starlight/components';

<Tabs syncKey="docs">
<TabItem label=":material-docker: Docker">

Text.

</TabItem>
<TabItem label="Linux — `.deb`">

Text.

</TabItem>
</Tabs>
```

`syncKey="docs"` makes every tab set with the same labels switch together. A label may
start with an icon and contain `code`.

**Icons** — `:material-name:` ([Material Design Icons](https://pictogrammers.com/library/mdi/)),
`:octicons-name-24:`, `:simple-name:` ([Simple Icons](https://simpleicons.org/)) and
`:lucide-spool:` (our own SVGs in `src/icons/lucide/`). `{ .lg .middle }` after an icon
makes it large. A name the set does not have fails the build.

**Links** — site paths with a trailing slash: `/features/archiving/`,
`/features/archiving/#an-anchor`, and `/uk/features/archiving/#…` from a Ukrainian page.
A link styled as a button: `[Get started](/getting-started/){ .md-button }`
(`.md-button--primary` for the filled one).

**Anchors** — a heading's id is its text, lower-cased, punctuation dropped, spaces
turned into `-`; Cyrillic stays Cyrillic; a repeated heading gets `_1`, `_2`. Changing a
heading changes its anchor and breaks links into it, so search for the old anchor first.
`## Heading {#custom-id}` fixes an id by hand.

**Tables** — GitHub tables. A `|` inside a cell, even inside `code`, is written `\|`.

**Code** — fenced, with a language: ` ```bash `, ` ```yaml `, ` ```env `, ` ```gcode `,
` ```promql `. A first line that is only a file-name comment (`# .env`,
`# docker-compose.yml`) becomes the block's title.

**Pictures** — `![Alt text](/assets/images/name.png)`; attributes go after it:
`![Logo](/assets/partners/x.png){ width="64" }`.

**Keys** — `<kbd>Ctrl</kbd>+<kbd>K</kbd>`. **Diagrams** — ` ```mermaid ` fences.
**Footnotes** — `[^name]` and `[^name]: text`. **Definition lists** — a term line, then
`: definition`. **Emoji** — the character itself (🚀).

**Typography** — `1/3`, `1st`, `-->`, `+/-` and `(c)` are printed as ⅓, 1<sup>st</sup>,
→, ± and ©, as on the old site.

**Card grid** — a list inside `<div class="grid cards">` (blank line after the tag and
before `</div>`), one card per item; see `index.md` › Partners.

## What does not work

These were MkDocs Material syntax. `npm run check:site` fails on most of them, because
they show on the page as text:

| Material | Here |
|---|---|
| `!!! note "Title"`, `??? tip` | `:::note[Title]`, `<details>` |
| `=== "Tab"` | `<Tabs>` / `<TabItem>` in an `.mdx` page |
| `++ctrl+k++` | `<kbd>Ctrl</kbd>+<kbd>K</kbd>` |
| `[text](other-page.md#anchor)` | `/other-page/#anchor` |
| `:rocket:` emoji shortcodes | 🚀 |
| `==mark==`, `^^insert^^`, `~sub~`, `*[ABBR]: …` | not available |
| `docs/x.uk.md` beside `docs/x.md` | `src/content/docs/uk/x.md` |

## Page dates

A page's date (the sitemap's `<lastmod>`, the article's `dateModified`) is its last
commit. A commit that changes pages without changing what they say — a mass reformat,
an escaped character, a move — ends its message with the trailer

```text
Content-Dates: unchanged
```

and the dates stay where they were.

## Checks

| Command | Fails on |
|---|---|
| `npm run build` | a broken link or anchor, a Ukrainian page linking an English one, an unknown icon |
| `npm run check:site` | the logo, tab icons or JSON-LD changed; a page without canonical URL, social title or absolute hreflang; a `?q=` link; the sitemap out of step with the pages; `llms.txt` missing a page; a published URL gone; authoring syntax showing as text |
| `npm run typecheck` | a type error in the site's code |

CI runs all three on every pull request.
