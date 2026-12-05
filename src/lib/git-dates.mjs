// The last commit of every page's source file, from one `git log` per build — the
// date a sitemap's <lastmod>, a TechArticle's dateModified and `article:modified_time`
// carry. Never the build clock: a site whose lastmod is always "now" loses the one
// sitemap field Google reads.
//
// A shallow checkout has one commit and would date every file to HEAD, so nothing is
// recorded then and the date is left out — omitted beats wrong. Both workflows check
// out with fetch-depth 0, so that branch is not taken there.

import { execFileSync } from "node:child_process";
import path from "node:path";

const CONTENT = "src/content/docs";
let dates;

const key = (p) => {
  const abs = path.resolve(p);
  return process.platform === "win32" ? abs.toLowerCase() : abs;
};

function load() {
  dates = new Map();
  try {
    const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 256 << 20 });
    if (git("rev-parse", "--is-shallow-repository").trim() === "true") return;
    const root = git("rev-parse", "--show-toplevel").trim();
    let current;
    // Newest first, so the first sighting of a file is its last change.
    for (const line of git("log", "--format=__%cI", "--name-only", "--", CONTENT).split("\n")) {
      if (line.startsWith("__")) current = line.slice(2);
      else if (line && current) {
        const k = key(path.join(root, line));
        if (!dates.has(k)) dates.set(k, current);
      }
    }
  } catch {
    // No git, or not a repository: no dates.
  }
}

/** ISO 8601 date of the last commit that touched `filePath`, or undefined. */
export function lastmod(filePath) {
  if (!dates) load();
  return filePath ? dates.get(key(filePath)) : undefined;
}
