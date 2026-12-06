# CLAUDE.md — docs.bamdude.top

Guidance for coding agents. The writing guide for everyone is
[`CONTRIBUTING.md`](CONTRIBUTING.md); read it before writing a page. This file adds what
an agent must not break.

## The site

The BamDude documentation, <https://docs.bamdude.top/>: Astro Starlight, English pages
in `src/content/docs/`, Ukrainian twins in `src/content/docs/uk/`. Until December 2026 it
was MkDocs Material. **`docs/`, `mkdocs.yml`, `*.uk.md`, `!!! note`, `=== "Tab"`,
`++ctrl++` and `mkdocs build` are gone** — an older note, a memory or a habit that names
them is out of date.

```bash
npm ci
npm run dev          # http://localhost:4321/
npm run build        # a broken link or anchor, a uk page linking an en one, an unknown icon fail it
npm run check:site   # what the build cannot see
npm run typecheck    # astro check
```

After a change to `src/markdown/plugins.mjs`, `rm -rf .astro` before building: Astro
caches rendered content and keeps the old output otherwise.

## What must not break

- **Both languages in one change.** Same path under `uk/`, same headings in the same
  order; a Ukrainian page links `/uk/…` only.
- **What a page says comes from the app.** Labels are copied from the app's locale
  files, claims checked against its code (the `bamdude` repository); no version notes
  ("since", "new in"). A change that makes a sentence false corrects it.
- **URLs and anchors are public.** Pages, anchors and every URL in
  `scripts/published-urls.txt` are linked from the app, the landing and search engines.
  A heading id is computed the way Python-Markdown did (`headingIds` in
  `src/markdown/plugins.mjs`: `slugify_unicode` + `unique()`); never change that
  function. Renaming a heading renames its anchor: search both repositories for the old
  one first. Moving or removing a page is the maintainer's decision.
- **SEO and identity are wired once.** `src/routeData.ts` (head: canonical, hreflang
  en/uk/x-default absolute, Open Graph, JSON-LD), `src/lib/` (sitemap with git dates,
  `llms.txt`), `public/brand/` (the landing's icons at the landing's paths). The JSON-LD
  `@id`s and `Organization.logo` are shared with the landing (`bamdude.top`): change
  both sites together. `scripts/check-site.mjs` guards all of it; never weaken a check to
  make a build pass.
- **Page dates are commit dates.** A commit that touches pages without changing what they
  say ends with the trailer `Content-Dates: unchanged` (`src/lib/git-dates.mjs`).
- **No `?q=` links.** Search engines harvested them from Material; the check fails on one.

## Traps

- **Text directives.** The Markdown parser reads `:word` after text as a directive
  (`style="border-radius:12px"` holds one). A plugin that reads text across nodes must
  accept `textDirective` nodes; see `attrText` in `src/markdown/plugins.mjs`.
- **GFM tables.** A `|` inside a cell ends the cell even inside `code`: write `\|`.
  Python-Markdown did not need it, so converted pages may still hide one.
- **Tab labels** are plain text in Starlight; icons and `code` in them are rendered by
  `src/middleware.ts`. Synced tabs (`syncKey="docs"`) key on the label's text.
- **Material classes** the pages still use (`.md-button`, `grid cards`, `twemoji`,
  `.lg .middle`) are styled in `src/styles/custom.css`.
- **Leaked syntax** is caught by `check:site` (attribute lists, icon shortcodes, Material
  admonitions, tabs and keys, footnote markers, unrendered asides and code). A new
  pattern of the same kind goes into its `LEAKS` list.

## Branches and deploy

Work on a branch, merge into `dev`; CI (`.github/workflows/ci.yml`) builds and checks
every push to `dev` and every pull request. A push to `main` deploys
(`deploy.yml`, self-hosted runner): only the maintainer promotes `dev` to `main`. Never
trigger `deploy.yml` by hand.
