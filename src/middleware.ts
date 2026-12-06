// Icons and code in content-tab titles. Material rendered a tab title as Markdown:
// `=== ":material-docker: Docker"` drew the icon, ``=== "Linux — `.deb`"`` set the code. The
// pages keep those titles as `<TabItem label="…">`, and Starlight renders a label as plain
// text and draws only its own icon set, so both are rendered here, in the tab list and
// nowhere else. Synced tabs key on a tab's textContent; the SVG adds nothing to it and the
// backticks leave it the same way on every page, so the pages still agree.

import { defineMiddleware } from "astro:middleware";
import { iconSvg } from "./markdown/plugins.mjs";

const TAB = /(<a role="tab"[^>]*>)([\s\S]*?)(<\/a>)/g;
const ICON = /:(material|octicons|simple|lucide)-([a-z0-9-]+):\s*/g;
const CODE = /`([^`]+)`/g;

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  if (!response.headers.get("content-type")?.includes("text/html")) return response;
  const html = await response.text();
  const out = html.replace(TAB, (_all, open: string, label: string, close: string) => {
    const rendered = label
      .replace(ICON, (_m, set: string, name: string) => `<span class="twemoji">${iconSvg(set, name)}</span>`)
      .replace(CODE, (_m, code: string) => `<code>${code}</code>`);
    return open + rendered + close;
  });
  return new Response(out, { status: response.status, statusText: response.statusText, headers: response.headers });
});
