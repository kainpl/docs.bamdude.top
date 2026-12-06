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

**[`CONTRIBUTING.md`](CONTRIBUTING.md)** is the writing guide: where a page goes, its
Ukrainian twin, the sidebar, the syntax (callouts, tabs, icons, links, anchors, tables),
what MkDocs Material syntax no longer works, page dates and the checks. Coding agents
start from [`CLAUDE.md`](CLAUDE.md).

## Deploy

`main`-branch pushes build on a **self-hosted GitHub Actions runner running on the production server itself** (`npm ci`, `astro check`, `astro build`, the site checks), then rsync `dist/` into the local nginx web root. Cloudflare sits in front of nginx (proxied DNS, `Full (Strict)` SSL). No SSH keys in GH Secrets — the runner is already on the host. PRs into `main` / `dev` run the same build and checks on `ubuntu-latest` as a CI gate, so broken links and anchors are caught before merge.

See **[`DEPLOY.md`](DEPLOY.md)** for required GitHub Actions secrets, the runner-install recipe, the nginx server block, and Cloudflare settings.
