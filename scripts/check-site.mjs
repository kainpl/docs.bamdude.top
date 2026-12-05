#!/usr/bin/env node
// Post-build checks on dist/: what the build itself cannot see, and what used to break
// silently. Broken links and anchors are the build's own failure (starlight-links-validator).
//
//   node scripts/check-site.mjs [dist]
//
// 1. Identity: the header logo, the three tab icons in the landing's order, and the
//    JSON-LD Organization.logo at the landing's URL character for character (both sites
//    declare the same @id). Moving one of the brand/ files without the other is what this
//    is here to catch — it caught exactly that on 2026-09-20.
// 2. Every page has a canonical URL, og:title, JSON-LD, and hreflang en + uk + x-default,
//    all absolute.
// 3. No `?q=` link anywhere: Googlebot harvested such URLs from Material's share button.
// 4. robots.txt names /sitemap.xml; the sitemap lists every page and nothing else, and
//    on a full clone every entry has a <lastmod>.
// 5. llms.txt and llms-full.txt are there and list the English pages.
// 6. Every URL the site ever published (scripts/published-urls.txt) still answers.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const DIST = path.resolve(process.argv[2] ?? "dist");
const SITE = "https://docs.bamdude.top";
const problems = [];
const fail = (msg) => problems.push(msg);
const read = (rel) => fs.readFileSync(path.join(DIST, rel), "utf8");

function pages() {
  const out = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name === "index.html") {
        const rel = path.relative(DIST, dir).split(path.sep).join("/");
        out.push(rel ? `/${rel}/` : "/");
      }
    }
  })(DIST);
  return out.sort();
}

// 1. Identity.
const home = read("index.html");
if (!/<a[^>]*class="site-title[^"]*"[^>]*><img[^>]+src="\/_astro\/logo\.[\w-]+\.svg"/.test(home)) {
  fail("index.html: the header logo (src/assets/logo.svg) is not in the site title");
}
const icons = [...home.matchAll(/<link rel="(icon|apple-touch-icon)" href="([^"]+)"/g)].map((m) => m[2]);
const ICONS = ["/brand/svg/mark-adaptive.svg", "/brand/favicon.ico", "/brand/png/apple-touch-icon.png"];
if (JSON.stringify(icons) !== JSON.stringify(ICONS)) fail(`index.html: tab icons ${JSON.stringify(icons)}, expected ${JSON.stringify(ICONS)}`);
for (const icon of ICONS) if (!fs.existsSync(path.join(DIST, icon))) fail(`${icon} is linked but not in dist/`);
if (!home.includes('"url":"https://bamdude.top/brand/png/icon-tile-512.png"')) {
  fail("index.html: JSON-LD Organization.logo is not https://bamdude.top/brand/png/icon-tile-512.png");
}

// 2 + 3. Every page.
const all = pages().filter((p) => p !== "/404/");
for (const url of all) {
  const html = read(path.join(url, "index.html"));
  const head = html.slice(0, html.indexOf("</head>"));
  if (!head.includes(`<link rel="canonical" href="${SITE}${url}"`)) fail(`${url}: canonical is not ${SITE}${url}`);
  if (!/<meta property="og:title" content="[^"]+"/.test(head)) fail(`${url}: no og:title`);
  if (!head.includes('<script type="application/ld+json">')) fail(`${url}: no JSON-LD`);
  const langs = [...head.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
  for (const [, lang, href] of langs) if (!href.startsWith(`${SITE}/`)) fail(`${url}: hreflang ${lang} is not absolute: ${href}`);
  const have = langs.map((m) => m[1]).sort().join(",");
  if (have !== "en,uk,x-default") fail(`${url}: hreflang set is ${have || "empty"}`);
  if (/href="[^"]*\?q=/.test(html)) fail(`${url}: a link with ?q=`);
}

// 4. robots.txt and the sitemap.
if (!read("robots.txt").includes(`Sitemap: ${SITE}/sitemap.xml`)) fail(`robots.txt does not name ${SITE}/sitemap.xml`);
const sitemap = read("sitemap.xml");
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
const expected = all.map((u) => `${SITE}${u}`).sort();
for (const u of expected) if (!locs.includes(u)) fail(`sitemap.xml: missing ${u}`);
for (const u of locs) if (!expected.includes(u)) fail(`sitemap.xml: lists ${u}, which is no page`);
let shallow = true;
try {
  shallow = execFileSync("git", ["rev-parse", "--is-shallow-repository"], { encoding: "utf8" }).trim() === "true";
} catch {
  // Not a git checkout: no dates expected.
}
if (!shallow) {
  const undated = (sitemap.match(/<url>/g) ?? []).length - (sitemap.match(/<lastmod>/g) ?? []).length;
  if (undated) fail(`sitemap.xml: ${undated} entries without <lastmod> on a full clone`);
}

// 5. llms.txt / llms-full.txt.
const llms = read("llms.txt");
const full = read("llms-full.txt");
if (!llms.startsWith("# BamDude Documentation") || !full.startsWith("# BamDude Documentation")) {
  fail("llms.txt / llms-full.txt do not start with the site's name");
}
const listed = new Set([...llms.matchAll(/\]\((https:[^)]+)\)/g)].map((m) => m[1]));
for (const u of expected.filter((x) => !x.startsWith(`${SITE}/uk/`))) if (!listed.has(u)) fail(`llms.txt: missing ${u}`);

// 6. Every URL the site has published.
const published = fs
  .readFileSync(new URL("./published-urls.txt", import.meta.url), "utf8")
  .split("\n")
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith("#"));
for (const url of published) if (!all.includes(url)) fail(`${url} was published and no longer answers`);

console.log(`${all.length} pages checked; ${problems.length} problem(s)`);
for (const p of problems.slice(0, 50)) console.log(`  ${p}`);
process.exit(problems.length ? 1 : 0);
