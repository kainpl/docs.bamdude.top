// /sitemap.xml (and its .gz twin, as MkDocs published both): every page in both
// languages with its hreflang alternates, and <lastmod> from git — omitted when there is
// no date rather than the build clock. No <changefreq>/<priority>: Google ignores them.

import { lastmod } from "./git-dates.mjs";
import { LOCALES, navPages, pages, urlOf } from "./pages.mjs";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function sitemapXml() {
  const all = await pages();
  // Nav order first, then any page the nav does not list.
  const order = [...new Set([...navPages().map((p) => p.slug), ...[...all.values()].map((p) => p.slug).sort()])];
  const out = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ];
  for (const locale of LOCALES) {
    for (const slug of order) {
      const page = all.get(`${locale}:${slug}`);
      if (!page) continue;
      const date = lastmod(page.entry.filePath);
      out.push("    <url>", `        <loc>${esc(urlOf(locale, slug))}</loc>`);
      if (date) out.push(`        <lastmod>${date}</lastmod>`);
      for (const alt of LOCALES) {
        if (all.has(`${alt}:${slug}`)) {
          out.push(`        <xhtml:link rel="alternate" hreflang="${alt}" href="${esc(urlOf(alt, slug))}"/>`);
        }
      }
      out.push("    </url>");
    }
  }
  out.push("</urlset>", "");
  return out.join("\n");
}
