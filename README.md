# BamDude Documentation

Source for the BamDude documentation site at **<https://docs.bamdude.top/>** (built with [Astro Starlight](https://starlight.astro.build/)).

The companion code repository lives at [kainpl/bamdude](https://github.com/kainpl/bamdude); issues, releases, and the application itself stay there. This repo only ships docs content + the static-site build config.

## Layout

- `src/content/docs/` — Markdown pages, structured by topic (`getting-started/`, `features/`, `reference/`, …). English pages at the root, their Ukrainian twins under `uk/` at the same path.
- `src/sidebar.mjs` — the navigation tree, with the Ukrainian label of every entry. Its top-level entries are the sections listed at the top of the sidebar.
- `src/content/i18n/` — the site's own UI strings (and the Ukrainian search-dialog texts).
- `public/` — files served as they are: `assets/` (images, the OG cards, downloads), `brand/` (the landing's icons, same paths), `robots.txt`.
- `public/assets/downloads/obico-ml.sh` — downloadable Linux installer/updater for a standalone Obico ML container. User guide: `src/content/docs/addons/obico-ml.md` and its `uk/` twin; offline regression tests: `tests/test_obico_ml.py` (run on Linux with `python3 -m unittest discover -s tests -v`).
- `src/markdown/plugins.mjs` — the Markdown plugins: icon shortcodes, link classes, Mermaid, heading ids.
- `src/routeData.ts`, `src/lib/` — the page `<head>` (Open Graph, JSON-LD, tab icons, analytics), `/sitemap.xml` and `/llms.txt`.
- `scripts/check-site.mjs` — the checks CI runs on the built site; `scripts/published-urls.txt` — every URL the site has published.

## Local development

Node 22.23.4 or newer.

```bash
npm ci            # install
npm run dev       # live-reload server on http://localhost:4321/
npm run build     # static build into dist/ — a broken link or anchor fails it
npm run check:site
npm run typecheck
```

`make serve` and `make build` do the same — see `Makefile`.

## Branches

- **`main`** — production. The published site at <https://docs.bamdude.top/> tracks this branch.
- **`dev`** — active development; default working branch. Promote to `main` (fast-forward merge) when a doc set is ready to publish.

## Dependency updates

`.github/dependabot.yml` schedules one update: GitHub Actions, grouped into a
single PR a month against `dev`. npm version updates are deliberately not
scheduled; Dependabot security updates come from the dependency graph and
open against the default branch. Versions in `package.json` are exact and
`package-lock.json` is committed, so a build installs exactly what was tested.

## Contributing

Pages are language-paired: `src/content/docs/<topic>.md` (English) + `src/content/docs/uk/<topic>.md` (Ukrainian). Keep them in sync — every English change should land with a matching Ukrainian update in the same PR. Add a new page in both languages, register it once in `src/sidebar.mjs` (with its `uk` label), and once it is live add its URL to `scripts/published-urls.txt`.

Writing a page:

- Frontmatter `title` (the `<title>`, the sidebar's fallback label and the social title) and `description` (search results and `llms.txt`). `heading` sets a visible H1 that differs from the title.
- Callouts are `:::note[Title]` / `:::tip` / `:::caution` / `:::danger` … `:::`; a collapsible is `<details><summary>…</summary> … </details>`.
- Tabs need the page to be `.mdx`, `import { Tabs, TabItem } from '@astrojs/starlight/components';`, and `<Tabs syncKey="docs"><TabItem label="…">`.
- Icons: `:material-name:`, `:octicons-name-24:`, `:simple-name:` and `:lucide-spool:`, optionally followed by `{ .lg .middle }`. A name the icon set does not have fails the build.
- Links are site paths with a trailing slash: `/features/archiving/#anchor`, and `/uk/features/archiving/#…` from a Ukrainian page — the build fails on a Ukrainian page linking an English one. A button is `[Text](/path/){ .md-button }`.
- A heading's anchor is its text, lower-cased, punctuation dropped, spaces turned into `-` (Cyrillic stays Cyrillic); a repeat gets `_1`. `## Heading {#custom-id}` sets one by hand.
- Diagrams are ` ```mermaid ` fences; keys are `<kbd>Ctrl</kbd>`.
- A page's date (the sitemap's `<lastmod>`, `dateModified`) is its last commit. A commit that changes pages without changing what they say — a mass reformat, a move — ends its message with the trailer `Content-Dates: unchanged`, and the dates stay.

## Deploy

`main`-branch pushes build on a **self-hosted GitHub Actions runner running on the production server itself** (`npm ci`, `astro check`, `astro build`, the site checks), then rsync `dist/` into the local nginx web root. Cloudflare sits in front of nginx (proxied DNS, `Full (Strict)` SSL). No SSH keys in GH Secrets — the runner is already on the host. PRs into `main` / `dev` run the same build and checks on `ubuntu-latest` as a CI gate, so broken links and anchors are caught before merge.

See **[`DEPLOY.md`](DEPLOY.md)** for required GitHub Actions secrets, the runner-install recipe, the nginx server block, and Cloudflare settings.
