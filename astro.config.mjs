// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { satteri } from "@astrojs/markdown-satteri";
import starlightLinksValidator from "starlight-links-validator";
import starlightSidebarTopics from "starlight-sidebar-topics";

const TOPICS = process.env.TOPICS === "1";

/** Each top-level entry of the MkDocs nav (a Material top tab) becomes a topic. */
function topicsFromSidebar(entries) {
  return entries
    .filter((e) => e.link !== "/")
    .map((e) => {
      const label = e.translations?.uk ? { en: e.label, uk: e.translations.uk } : e.label ?? e.slug;
      if (!e.items) return { label: label ?? e.slug, link: `/${e.slug}/`, items: [e] };
      const first = e.items[0];
      return { label, link: first.link ?? `/${first.slug}/`, items: e.items };
    });
}
import sidebar from "./src/sidebar.generated.mjs";
import { headingIds, icons, linkAttrs, mermaid } from "./src/markdown/plugins.mjs";

export default defineConfig({
  site: "https://docs.bamdude.top",
  trailingSlash: "always",
  outDir: TOPICS ? "./dist-topics" : "./dist",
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
    starlight({
      title: "BamDude Documentation",
      description: "Self-hosted 3D print farm management for Bambu Lab printers",
      defaultLocale: "root",
      locales: {
        root: { label: "English", lang: "en" },
        uk: { label: "Українська", lang: "uk" },
      },
      logo: { src: "./src/assets/logo.svg" },
      favicon: "/brand/svg/mark-adaptive.svg",
      social: [
        { icon: "github", label: "BamDude on GitHub", href: "https://github.com/kainpl/bamdude" },
        { icon: "heart", label: "Support BamDude", href: "https://send.monobank.ua/jar/2vREyf3SrF" },
      ],
      editLink: { baseUrl: "https://github.com/kainpl/docs.bamdude.top/edit/main/" },
      ...(TOPICS ? {} : { sidebar }),
      // A broken link or anchor fails the build, and so does a Ukrainian page linking an English one.
      // `http://localhost:8000` in the install guides is the reader's own server, on purpose.
      plugins: [
        starlightLinksValidator({ errorOnInconsistentLocale: true, errorOnLocalLinks: false }),
        // PILOT: the Material top tabs as sidebar topics (TOPICS=1), to compare with the plain sidebar.
        ...(TOPICS ? [starlightSidebarTopics(topicsFromSidebar(sidebar))] : []),
      ],
      customCss: ["./src/styles/custom.css"],
      components: {
        PageTitle: "./src/components/PageTitle.astro",
        MarkdownContent: "./src/components/MarkdownContent.astro",
      },
    }),
  ],
});
