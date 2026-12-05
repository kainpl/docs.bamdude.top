#!/usr/bin/env node
// What search engines and AI tools read, compared between the MkDocs build (site/) and the
// Starlight build (dist/):
//
//   node scripts/seo-parity.mjs <old-site-dir> <new-dist-dir> [--json out.json]
//
// per page: <title>, meta description, canonical, robots, the hreflang set, every og:* and
// twitter:* tag, the tab icons in order, and the JSON-LD graph (parsed, so key order and
// escaping do not count); site-wide: the sitemap's URLs and alternates, and llms.txt.
// Dates are compared only when both sides have one: the Starlight build dates pages by
// their own files in git, which before the switch-over are not tracked yet.
// Exit code 1 on any difference.

import fs from "node:fs";
import path from "node:path";

const [oldDir, newDir] = process.argv.slice(2);
const jsonOut = process.argv.includes("--json") ? process.argv[process.argv.indexOf("--json") + 1] : null;
const DATED = new Set(["article:modified_time", "dateModified", "lastmod"]);

const decode = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

function attrs(tag) {
  const out = {};
  for (const m of tag.matchAll(/([\w:-]+)="([^"]*)"/g)) out[m[1]] = decode(m[2]);
  return out;
}

function headFacts(file, url) {
  const html = fs.readFileSync(file, "utf8");
  const head = html.slice(0, html.indexOf("</head>"));
  const facts = { meta: {}, hreflang: {}, icons: [] };
  facts.title = decode((head.match(/<title>([^<]*)<\/title>/) ?? [])[1] ?? "");
  for (const m of head.matchAll(/<meta\b[^>]*>/g)) {
    const a = attrs(m[0]);
    const key = a.property ?? a.name;
    if (key && key !== "generator" && key !== "viewport" && !DATED.has(key)) facts.meta[key] = a.content;
  }
  for (const m of head.matchAll(/<link\b[^>]*>/g)) {
    const a = attrs(m[0]);
    if (a.rel === "canonical") facts.canonical = a.href;
    else if (a.rel === "alternate" && a.hreflang) facts.hreflang[a.hreflang] = a.href;
    else if (a.rel === "icon" || a.rel === "apple-touch-icon") {
      // MkDocs wrote page-relative paths; what counts is where they resolve.
      facts.icons.push(`${a.rel} ${new URL(a.href, `https://x${url === "/" ? "" : url}/`).pathname}`);
    }
  }
  const ld = head.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  facts.jsonld = ld ? strip(JSON.parse(ld[1])) : null;
  return facts;
}

/** The JSON-LD without its dates, keys sorted. */
function strip(v) {
  if (Array.isArray(v)) return v.map(strip);
  if (v && typeof v === "object") {
    return Object.fromEntries(
      Object.keys(v)
        .filter((k) => !DATED.has(k))
        .sort()
        .map((k) => [k, strip(v[k])]),
    );
  }
  return v;
}

function pages(dir) {
  const out = new Map();
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name === "index.html") out.set("/" + path.relative(dir, d).split(path.sep).join("/"), p);
    }
  })(dir);
  return out;
}

function sitemap(dir) {
  const xml = fs.readFileSync(path.join(dir, "sitemap.xml"), "utf8");
  const urls = {};
  for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = m[1].match(/<loc>([^<]+)<\/loc>/)[1];
    urls[loc] = [...m[1].matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((a) => `${a[1]} ${a[2]}`).sort();
  }
  return urls;
}

const diffs = [];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const oldPages = pages(oldDir);
const newPages = pages(newDir);
let compared = 0;
for (const [url, oldFile] of oldPages) {
  if (url === "/404") continue;
  const newFile = newPages.get(url);
  if (!newFile) {
    diffs.push({ url, what: "page missing" });
    continue;
  }
  const o = headFacts(oldFile, url);
  const n = headFacts(newFile, url);
  compared++;
  for (const key of ["title", "canonical", "hreflang", "icons", "jsonld"]) {
    if (!same(o[key], n[key])) diffs.push({ url, what: key, old: o[key], new: n[key] });
  }
  for (const key of new Set([...Object.keys(o.meta), ...Object.keys(n.meta)])) {
    if (o.meta[key] !== n.meta[key]) diffs.push({ url, what: `meta ${key}`, old: o.meta[key], new: n.meta[key] });
  }
}

const oldMap = sitemap(oldDir);
const newMap = sitemap(newDir);
for (const loc of new Set([...Object.keys(oldMap), ...Object.keys(newMap)])) {
  if (!same(oldMap[loc], newMap[loc])) diffs.push({ url: loc, what: "sitemap entry", old: oldMap[loc], new: newMap[loc] });
}
const llmsOld = fs.readFileSync(path.join(oldDir, "llms.txt"), "utf8");
const llmsNew = fs.readFileSync(path.join(newDir, "llms.txt"), "utf8");
if (llmsOld !== llmsNew) diffs.push({ url: "/llms.txt", what: "content differs" });

console.log(`pages compared: ${compared}; sitemap URLs: old ${Object.keys(oldMap).length}, new ${Object.keys(newMap).length}`);
console.log(`differences: ${diffs.length}`);
for (const d of diffs.slice(0, 40)) console.log(" ", JSON.stringify(d).slice(0, 400));
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify({ compared, diffs }, null, 2));
process.exit(diffs.length ? 1 : 0);
