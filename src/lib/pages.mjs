// The site's pages as the SEO outputs see them: every content entry by language and
// slug, the nav (src/sidebar.generated.mjs) as an ordered walk, and the canonical URL.

import { getCollection } from "astro:content";
import sidebar from "../sidebar.generated.mjs";
import { SITE } from "../site.mjs";

const CONTENT = "src/content/docs/";
export const LOCALES = ["en", "uk"];

/** Absolute canonical URL of a page; `slug` is "" for the home page. */
export function urlOf(locale, slug) {
  return `${SITE}${locale === "uk" ? "/uk" : ""}/${slug ? `${slug}/` : ""}`;
}

/** `{ locale, slug, isIndex, entry }` of a content entry, read from its file path. */
export function describe(entry) {
  const file = entry.filePath.replace(/\\/g, "/");
  let rel = file.slice(file.indexOf(CONTENT) + CONTENT.length).replace(/\.mdx?$/, "");
  const locale = rel.startsWith("uk/") || rel === "uk" ? "uk" : "en";
  if (locale === "uk") rel = rel.replace(/^uk\/?/, "");
  const isIndex = rel === "index" || rel.endsWith("/index");
  const slug = rel.replace(/(^|\/)index$/, "");
  return { locale, slug, isIndex, entry };
}

let byKey;
/** Every page, keyed `${locale}:${slug}`. */
export async function pages() {
  if (!byKey) {
    byKey = new Map();
    for (const entry of await getCollection("docs")) {
      const page = describe(entry);
      byKey.set(`${page.locale}:${page.slug}`, page);
    }
  }
  return byKey;
}

const slugOf = (item) => item.slug ?? item.link.replace(/^\/|\/$/g, "");

/** The nav's pages in order, each with the sections it sits in (outermost first). */
export function navPages(items = sidebar, sections = []) {
  const out = [];
  for (const item of items) {
    if (item.items) out.push(...navPages(item.items, [...sections, item]));
    else out.push({ slug: slugOf(item), item, sections });
  }
  return out;
}

/** A nav label in a language; an untranslated one stays English, as in mkdocs-static-i18n. */
export function labelOf(item, locale) {
  return (locale === "uk" && item.translations?.uk) || item.label;
}

/**
 * A page's name as the nav gives it, in a language — the name MkDocs carried into the
 * social tags, the JSON-LD headline and the last crumb. A page the nav lists without a
 * label (a section's index) or does not list goes by its title.
 */
export function navTitle(locale, slug, entry) {
  const item = navPages().find((p) => p.slug === slug)?.item;
  return (item?.label && labelOf(item, locale)) || entry.data.title;
}

/**
 * The page's place in the nav: Home, then each enclosing section that has an index page
 * to link (every crumb but the last needs a URL to be valid), then the page itself.
 */
export async function breadcrumbs(locale, slug) {
  const all = await pages();
  const page = all.get(`${locale}:${slug}`);
  const crumbs = [{ name: locale === "uk" ? "Головна" : "Home", url: urlOf(locale, "") }];
  const found = navPages().find((p) => p.slug === slug);
  for (const section of found?.sections ?? []) {
    const index = section.items
      .filter((c) => !c.items)
      .map((c) => all.get(`${locale}:${slugOf(c)}`))
      .find((p) => p?.isIndex);
    if (index) crumbs.push({ name: labelOf(section, locale), url: urlOf(locale, index.slug) });
  }
  crumbs.push({ name: navTitle(locale, slug, page.entry), url: urlOf(locale, slug) });
  return crumbs;
}
