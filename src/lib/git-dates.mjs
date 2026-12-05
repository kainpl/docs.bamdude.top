// The last commit that changed every page, from one `git log` per build — the date a
// sitemap's <lastmod>, a TechArticle's dateModified and `article:modified_time` carry.
// Never the build clock: a site whose lastmod is always "now" loses the one sitemap
// field Google reads, and Google trusts it only while it is accurate.
//
// A page is followed across the move from MkDocs: `docs/<path>.md` and
// `docs/<path>.uk.md` are the same pages as `src/content/docs/<path>.md(x)` and
// `src/content/docs/uk/<path>.md(x)`, so a page's date is its last real change on
// either side. A commit that changes the files but not what they say — the move itself,
// a mass reformat — carries the trailer `Content-Dates: unchanged` and dates nothing.
//
// A shallow checkout has one commit and would date every file to HEAD, so nothing is
// recorded then and the date is left out — omitted beats wrong. Both workflows check
// out with fetch-depth 0, so that branch is not taken there.

import { execFileSync } from "node:child_process";

const CONTENT = "src/content/docs/";
const MKDOCS = "docs/";
let dates;

/** `${locale}:${slug}` of a page source on either side of the move, else undefined. */
function pageOf(file) {
  file = file.replace(/\\/g, "/");
  let rel;
  let locale = "en";
  const at = file.indexOf(CONTENT);
  if (at >= 0) {
    rel = file.slice(at + CONTENT.length);
    if (!/\.mdx?$/.test(rel)) return undefined;
    rel = rel.replace(/\.mdx?$/, "");
    if (rel.startsWith("uk/")) [locale, rel] = ["uk", rel.slice(3)];
  } else if (file.startsWith(MKDOCS) && file.endsWith(".md")) {
    rel = file.slice(MKDOCS.length, -3);
    if (rel.endsWith(".uk")) [locale, rel] = ["uk", rel.slice(0, -3)];
  } else {
    return undefined;
  }
  return `${locale}:${rel.replace(/(^|\/)index$/, "")}`;
}

function load() {
  dates = new Map();
  try {
    const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 256 << 20 });
    if (git("rev-parse", "--is-shallow-repository").trim() === "true") return;
    const log = git(
      "log",
      "--format=__%cI",
      "--name-only",
      "--invert-grep",
      "--grep=^Content-Dates: unchanged$",
      "--",
      CONTENT,
      MKDOCS,
    );
    let current;
    // Newest first, so the first sighting of a page is its last change.
    for (const line of log.split("\n")) {
      if (line.startsWith("__")) current = line.slice(2);
      else if (line && current) {
        const page = pageOf(line);
        if (page && !dates.has(page)) dates.set(page, current);
      }
    }
  } catch {
    // No git, or not a repository: no dates.
  }
}

/** ISO 8601 date of the last commit that changed the page `filePath` is the source of, or undefined. */
export function lastmod(filePath) {
  if (!dates) load();
  const page = filePath ? pageOf(filePath) : undefined;
  return page ? dates.get(page) : undefined;
}
