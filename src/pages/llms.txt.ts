import type { APIRoute } from "astro";
import { llms } from "../lib/llms.mjs";

export const GET: APIRoute = async () =>
  new Response((await llms()).index, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
