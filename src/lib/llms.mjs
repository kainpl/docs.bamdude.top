// `llms.txt` and `llms-full.txt` for AI tools, from the English nav.
//
// `llms.txt` (https://llmstxt.org) is a Markdown index a language model can read in one
// request: the site's name, a short summary, then one link per page with the page's own
// frontmatter `description`, grouped by the nav's sections. `llms-full.txt` carries the
// Markdown source of every English page in the same order, so a tool that wants the whole
// manual makes one request instead of a hundred. The Ukrainian pages are the same pages
// under /uk/, and `llms.txt` says so once.

import { pages, urlOf } from "./pages.mjs";
import sidebar from "../sidebar.generated.mjs";
import { LANDING, REPO_URL, SITE, SITE_NAME } from "../site.mjs";

/** `[section path, [nav items]]` in nav order: a run of pages, then each subsection. */
function walk(items, path, groups) {
  let run = [];
  for (const item of items) {
    if (item.items) {
      if (run.length) groups.push([path, run]);
      run = [];
      walk(item.items, [...path, item.label], groups);
    } else {
      run.push(item);
    }
  }
  if (run.length) groups.push([path, run]);
  return groups;
}

const summary =
  `# ${SITE_NAME}\n\n` +
  "> The documentation of BamDude, a self-hosted print archive and farm-management system for " +
  "Bambu Lab 3D printers: installation, every feature, the settings reference and the API.\n\n" +
  "BamDude talks to Bambu Lab printers over the local network and needs no Bambu Cloud account. " +
  `The product site is ${LANDING} (its own summary: ${LANDING}/llms.txt); the source code is ${REPO_URL}. ` +
  `Every page below also exists in Ukrainian under ${SITE}/uk/. ` +
  `The Markdown text of every English page, in this order, is in ${SITE}/llms-full.txt.\n`;

/** A page's Markdown as a reader wants it: the MDX component imports are build plumbing. */
const markdownOf = (entry) => (entry.body ?? "").replace(/^import .+ from .+;\s*$/gm, "").trim();

export async function llms() {
  const all = await pages();
  const index = [summary];
  const full = [summary];
  let looseRuns = 0;
  for (const [path, items] of walk(sidebar, [], [])) {
    // Top-level pages: the run before the first section, then any after it.
    const heading = path.length ? path.join(" › ") : looseRuns++ === 0 ? "Overview" : "More";
    index.push(`\n## ${heading}\n\n`);
    for (const item of items) {
      const slug = item.slug ?? item.link.replace(/^\/|\/$/g, "");
      const page = all.get(`en:${slug}`);
      // The nav's label where it gives one, as the MkDocs hook listed it; else the page title.
      const title = item.label ?? page?.entry.data.title;
      const url = urlOf("en", slug);
      const description = (page?.entry.data.description ?? "").trim();
      const line = `- [${title}](${url})`;
      index.push(description ? `${line}: ${description}\n` : `${line}\n`);
      const markdown = page ? markdownOf(page.entry) : "";
      if (markdown) full.push(`\n---\n\n# ${title}\n\nSource: ${url}\n\n${markdown}\n`);
    }
  }
  return { index: index.join(""), full: full.join("") };
}
