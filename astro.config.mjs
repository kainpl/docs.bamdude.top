// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { satteri } from "@astrojs/markdown-satteri";
import starlightLinksValidator from "starlight-links-validator";
import starlightSidebarTopics from "starlight-sidebar-topics";
import sidebar from "./src/sidebar.generated.mjs";
import { headingIds, icons, linkAttrs, mermaid } from "./src/markdown/plugins.mjs";
import gcode from "./src/grammars/gcode.mjs";
import promql from "./src/grammars/promql.mjs";
import { SITE, SITE_DESCRIPTION, SITE_NAME, SOCIAL } from "./src/site.mjs";

/**
 * Each top-level entry of the nav becomes a topic: the list of sections at the top of the
 * sidebar, with only the current section's tree below it — what Material's top tabs were.
 * @param {any[]} entries
 */
function topicsFromSidebar(entries) {
  return entries.map((e) => {
    const label = e.translations?.uk ? { en: e.label, uk: e.translations.uk } : e.label;
    if (!e.items) return { label, link: e.link ?? `/${e.slug}/`, items: [e] };
    const first = e.items[0];
    return { label, link: first.link ?? `/${first.slug}/`, items: e.items };
  });
}

export default defineConfig({
  site: SITE,
  trailingSlash: "always",
  markdown: {
    processor: satteri({
      mdastPlugins: [mermaid(), linkAttrs(), icons()],
      hastPlugins: [headingIds()],
      features: {
        // The MkDocs site never curled quotes or turned `--flag` into a dash in prose.
        smartPunctuation: false,
        headingAttributes: true,
        definitionList: true,
      },
    }),
  },
  integrations: [
    // Starlight adds `@astrojs/sitemap` unless an integration of that name is already present.
    // The sitemap is ours (src/pages/sitemap.xml.ts): at /sitemap.xml, where robots.txt and
    // Search Console already point, with each page's <lastmod> from git. This stand-in only
    // takes the name; it does nothing.
    { name: "@astrojs/sitemap", hooks: {} },
    starlight({
      title: SITE_NAME,
      description: SITE_DESCRIPTION,
      // "Page - BamDude Documentation", as the MkDocs site titled its pages.
      titleDelimiter: "-",
      defaultLocale: "root",
      locales: {
        root: { label: "English", lang: "en" },
        uk: { label: "Українська", lang: "uk" },
      },
      logo: { src: "./src/assets/logo.svg" },
      // The tab icons are emitted by src/routeData.ts, in the landing's order; this is
      // the one Starlight would have emitted alone.
      favicon: "/brand/svg/mark-adaptive.svg",
      // Rendered by src/components/SocialIcons.astro: GitHub as the repository widget.
      social: [...SOCIAL],
      editLink: { baseUrl: "https://github.com/kainpl/docs.bamdude.top/edit/main/" },
      expressiveCode: {
        // Pygments highlighted both on the MkDocs site; Shiki ships neither.
        // `env` blocks are dotenv files.
        shiki: { langs: [gcode, promql], langAlias: { env: "dotenv" } },
      },
      plugins: [
        // A broken link or anchor fails the build, and so does a Ukrainian page linking an English one.
        // `http://localhost:8000` in the install guides is the reader's own server, on purpose.
        starlightLinksValidator({ errorOnInconsistentLocale: true, errorOnLocalLinks: false }),
        starlightSidebarTopics(topicsFromSidebar(sidebar)),
      ],
      routeMiddleware: "./src/routeData.ts",
      customCss: ["./src/styles/custom.css"],
      components: {
        Banner: "./src/components/Banner.astro",
        MarkdownContent: "./src/components/MarkdownContent.astro",
        PageTitle: "./src/components/PageTitle.astro",
        SocialIcons: "./src/components/SocialIcons.astro",
      },
    }),
  ],
});
