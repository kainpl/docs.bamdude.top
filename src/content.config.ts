import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";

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
};
