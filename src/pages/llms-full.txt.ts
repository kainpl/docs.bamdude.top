import type { APIRoute } from "astro";
import { llms } from "../lib/llms.mjs";

export const GET: APIRoute = async () =>
  new Response((await llms()).full, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
