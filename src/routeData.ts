// The <head> every page gets beyond Starlight's defaults: the tab icons in the landing's
// order, Open Graph / Twitter tags, JSON-LD that stitches into the landing's records, the
// sitemap link, and Google Analytics when the build has an id. Ported from the MkDocs
// site's hooks/seo_head.py and overrides/main.html — the same facts, the same @ids.
//
// Only facts the code can vouch for go in: no ratings, no versions, no profiles that do
// not exist.

import { defineRouteMiddleware, type StarlightRouteData } from "@astrojs/starlight/route-data";
import { lastmod } from "./lib/git-dates.mjs";
import { breadcrumbs, describe, navTitle, pages, urlOf } from "./lib/pages.mjs";
import { DOCKER_HUB, LANDING, REPO_URL, SITE, SITE_DESCRIPTION, SITE_NAME } from "./site.mjs";

type HeadConfig = StarlightRouteData["head"];

const OG_LOCALES = { en: "en_US", uk: "uk_UA" } as const;
const GA_ID = import.meta.env.PUBLIC_GA_ID;

// Same files, same names, same order as bamdude.top: the browser picks the first icon it
// understands, so the SVG comes first. CI checks all three are in the built index.
const ICONS: HeadConfig = [
  { tag: "link", attrs: { rel: "icon", href: "/brand/svg/mark-adaptive.svg", type: "image/svg+xml" } },
  { tag: "link", attrs: { rel: "icon", href: "/brand/favicon.ico", sizes: "32x32" } },
  { tag: "link", attrs: { rel: "apple-touch-icon", href: "/brand/png/apple-touch-icon.png" } },
];

const meta = (attrs: Record<string, string>) => ({ tag: "meta" as const, attrs });

/** Starlight's own tags that ours replace. */
function replaced({ tag, attrs = {} }: HeadConfig[number]): boolean {
  if (tag === "link") return attrs.rel === "shortcut icon" || attrs.rel === "sitemap";
  if (tag === "meta") return String(attrs.property ?? "").startsWith("og:") || attrs.name === "twitter:card";
  return false;
}

function analytics(id: string): HeadConfig {
  // Material's Google integration, less what Starlight has no use for (instant navigation,
  // the feedback widget): page views, and the search term when the search box loses focus.
  const script = [
    "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}",
    `gtag("js",new Date);gtag("config",${JSON.stringify(id)});`,
    'document.addEventListener("focusout",function(e){var t=e.target;',
    't&&t.matches&&t.matches(".pagefind-ui__search-input")&&t.value&&gtag("event","search",{search_term:t.value})});',
  ].join("");
  return [
    { tag: "script", attrs: { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}` } },
    { tag: "script", content: script },
  ];
}

export const onRequest = defineRouteMiddleware(async (context) => {
  const route = context.locals.starlightRoute;
  const { entry } = route;
  const head = route.head.filter((h) => !replaced(h));
  const at = head.findIndex((h) => h.tag === "meta" && h.attrs?.name === "generator");
  head.splice(at < 0 ? head.length : at, 0, ...ICONS);
  head.push({ tag: "link", attrs: { rel: "sitemap", href: "/sitemap.xml" } });
  if (GA_ID) head.push(...analytics(GA_ID));
  route.head = head;

  // The 404 page is no content entry and gets no social tags, as on the MkDocs site.
  if (!entry.filePath) return;
  const { locale, slug } = describe(entry);
  if (!(await pages()).has(`${locale}:${slug}`)) return;

  const lang = locale === "uk" ? "uk" : "en";
  const url = urlOf(lang, slug);
  const isHome = slug === "";
  const name = navTitle(lang, slug, entry);
  const title = isHome ? SITE_NAME : `${name} - ${SITE_NAME}`;
  const description = entry.data.description || SITE_DESCRIPTION;
  const image = `${SITE}/assets/og-${lang}.png`;
  const modified = lastmod(entry.filePath);
  const orgId = `${LANDING}/#organization`;
  const websiteId = `${SITE}/#website`;
  const crumbs = isHome ? [] : await breadcrumbs(lang, slug);
  const breadcrumbId = `${url}#breadcrumb`;

  const article: Record<string, unknown> = {
    "@type": "TechArticle",
    "@id": url,
    url,
    headline: name,
    description,
    inLanguage: lang,
    isPartOf: { "@id": websiteId },
    about: { "@id": `${LANDING}/#software` },
    author: { "@id": orgId },
    publisher: { "@id": orgId },
    image,
  };
  if (modified) article.dateModified = modified;
  if (crumbs.length > 1) article.breadcrumb = { "@id": breadcrumbId };

  const graph: Record<string, unknown>[] = [
    {
      "@type": "Organization",
      "@id": orgId,
      name: "BamDude",
      // The Cyrillic spellings, as on the landing's Organization (src/layouts/BaseLayout.astro there).
      alternateName: ["БамДуд", "Бамдудь"],
      url: `${LANDING}/`,
      logo: { "@type": "ImageObject", url: `${LANDING}/brand/png/icon-tile-512.png`, width: 512, height: 512 },
      sameAs: [REPO_URL, DOCKER_HUB],
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      name: SITE_NAME,
      url: `${SITE}/`,
      inLanguage: ["en", "uk"],
      publisher: { "@id": orgId },
    },
    article,
  ];
  if (crumbs.length > 1) {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
    });
  }

  head.push(
    meta({ name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1" }),
    meta({ property: "og:type", content: "article" }),
    meta({ property: "og:site_name", content: SITE_NAME }),
    meta({ property: "og:title", content: title }),
    meta({ property: "og:description", content: description }),
    meta({ property: "og:url", content: url }),
    meta({ property: "og:image", content: image }),
    meta({ property: "og:image:width", content: "1200" }),
    meta({ property: "og:image:height", content: "630" }),
    meta({ property: "og:image:type", content: "image/png" }),
    meta({ property: "og:image:alt", content: title }),
    meta({ property: "og:locale", content: OG_LOCALES[lang] }),
    meta({ property: "og:locale:alternate", content: OG_LOCALES[lang === "uk" ? "en" : "uk"] }),
    ...(modified ? [meta({ property: "article:modified_time", content: modified })] : []),
    meta({ name: "twitter:card", content: "summary_large_image" }),
    meta({ name: "twitter:title", content: title }),
    meta({ name: "twitter:description", content: description }),
    meta({ name: "twitter:image", content: image }),
    meta({ name: "twitter:image:alt", content: title }),
    {
      tag: "script",
      attrs: { type: "application/ld+json" },
      // `</` cannot end the script early inside a JSON string.
      content: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c"),
    },
  );
});
