import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { docsLoader, i18nLoader } from "@astrojs/starlight/loaders";
import { docsSchema, i18nSchema } from "@astrojs/starlight/schema";

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        // The visible page heading, when it differs from `title` (which stays the
        // <title>, the sidebar fallback and the OG title). See src/components/PageTitle.astro.
        heading: z.string().optional(),
      }),
    }),
  }),
  // The site's own UI strings, and the Ukrainian search-dialog texts Starlight does not ship.
  i18n: defineCollection({
    loader: i18nLoader(),
    schema: i18nSchema({
      extend: z.object({
        "bd.repo.title": z.string().optional(),
      }),
    }),
  }),
};
