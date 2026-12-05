#!/usr/bin/env node
// URL and anchor parity between the MkDocs build (site/) and the Starlight build (dist/).
//
//   node scripts/parity.mjs <old-site-dir> <new-dist-dir> [--json out.json]
//
// (a) every page of the old site exists in the new one (or is listed as missing);
// (b) every heading id (h2–h6) of an old page exists on the new page.
// The old H1's id is reported apart: Starlight's H1 is `_top`, and nothing links a page's own title.
// Exit code 1 when anything old is missing.

import fs from "node:fs";
import path from "node:path";

const [oldDir, newDir] = process.argv.slice(2);
const jsonOut = process.argv.includes("--json") ? process.argv[process.argv.indexOf("--json") + 1] : null;

function pages(dir) {
  const out = new Map();
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        if (["assets", "_astro", "pagefind", "search", "brand", "stylesheets"].includes(e.name) && d === dir) continue;
        walk(p);
      } else if (e.name === "index.html") {
        const url = "/" + path.relative(dir, path.dirname(p)).split(path.sep).join("/");
        out.set(url === "/" ? "/" : `${url}/`.replace(/^\/\//, "/"), p);
      }
    }
  })(dir);
  return out;
}

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"');
function headingIds(file, which) {
  const html = fs.readFileSync(file, "utf8");
  // Only the article: Material's nav and TOC repeat the ids as links, not as ids.
  let body = html;
  if (which === "old") {
    const i = html.indexOf('<article class="md-content__inner');
    body = i >= 0 ? html.slice(i, html.indexOf("</article>", i)) : html;
  } else {
    const i = html.indexOf('class="sl-markdown-content"');
    body = i >= 0 ? html.slice(i) : html;
  }
  const ids = { h1: [], rest: [] };
  for (const m of body.matchAll(/<h([1-6])\b[^>]*\sid="([^"]+)"/g)) (m[1] === "1" ? ids.h1 : ids.rest).push(decode(m[2]));
  return ids;
}

const oldPages = pages(oldDir);
const newPages = pages(newDir);
const result = { oldPages: oldPages.size, newPages: newPages.size, missingPages: [], extraPages: [], anchors: { checked: 0, missing: [] }, oldH1Ids: 0 };

for (const url of oldPages.keys()) if (!newPages.has(url)) result.missingPages.push(url);
for (const url of newPages.keys()) if (!oldPages.has(url)) result.extraPages.push(url);

for (const [url, file] of oldPages) {
  if (!newPages.has(url)) continue;
  const o = headingIds(file, "old");
  const n = new Set(headingIds(newPages.get(url), "new").rest);
  result.oldH1Ids += o.h1.length;
  for (const id of o.rest) {
    result.anchors.checked++;
    if (!n.has(id)) result.anchors.missing.push(`${url}#${id}`);
  }
}

console.log(`pages: old ${result.oldPages}, new ${result.newPages}; missing ${result.missingPages.length}, extra ${result.extraPages.length}`);
if (result.missingPages.length) console.log("  missing:", result.missingPages.join(" "));
if (result.extraPages.length) console.log("  extra:", result.extraPages.join(" "));
console.log(`anchors: ${result.anchors.checked} checked, ${result.anchors.missing.length} missing`);
for (const a of result.anchors.missing.slice(0, 60)) console.log("  ", a);
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(result, null, 2));
process.exit(result.missingPages.length || result.anchors.missing.length ? 1 : 0);
