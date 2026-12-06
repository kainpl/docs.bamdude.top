import { gzipSync } from "node:zlib";
import type { APIRoute } from "astro";
import { sitemapXml } from "../lib/sitemap.mjs";

export const GET: APIRoute = async () =>
  new Response(gzipSync(await sitemapXml()), { headers: { "Content-Type": "application/gzip" } });
