// Sätteri plugins that keep the MkDocs Material authoring syntax working, and
// the anchors the old site published.
//
//   icons        `:material-x:`, `:octicons-x-24:`, `:simple-x:`, `:lucide-x:`
//                (+ an optional `{ .class }`) → inline SVG, as Material rendered them.
//   linkAttrs    `[text](url){ .md-button }` → the class on the link (attr_list for links).
//   mermaid      ```mermaid fences → <pre class="mermaid">, rendered in the browser.
//   headingIds   every heading without an explicit `{#id}` gets the id Python-Markdown's
//                `slugify_unicode` + `unique()` gave it, so links into the old site keep landing.
//
// An unknown icon name fails the build: a misspelt icon is a broken page, not a warning.

import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

const SETS = {
  material: require("@iconify-json/mdi/icons.json"),
  octicons: require("@iconify-json/octicon/icons.json"),
  simple: require("@iconify-json/simple-icons/icons.json"),
};
const LOCAL_DIR = new URL("../icons/", import.meta.url);

const ICON_RE = /:(material|octicons|simple|lucide)-([a-z0-9-]+):(\{[^}\n]*\})?/g;

const svgCache = new Map();
export function iconSvg(set, name) {
  const key = `${set}-${name}`;
  if (svgCache.has(key)) return svgCache.get(key);
  let svg;
  if (set === "lucide") {
    const file = new URL(`lucide/${name}.svg`, LOCAL_DIR);
    if (!fs.existsSync(file)) throw new Error(`Unknown icon :${key}: (no src/icons/lucide/${name}.svg)`);
    svg = fs.readFileSync(file, "utf8").trim();
  } else {
    const json = SETS[set];
    let id = name;
    let extra = {};
    while (!json.icons[id] && json.aliases?.[id]) {
      extra = { ...json.aliases[id], ...extra };
      id = json.aliases[id].parent;
    }
    const icon = json.icons[id];
    if (!icon) throw new Error(`Unknown icon :${key}: (not in the ${set} icon set)`);
    const w = extra.width ?? icon.width ?? json.width ?? 16;
    const h = extra.height ?? icon.height ?? json.height ?? 16;
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${icon.body}</svg>`;
  }
  svgCache.set(key, svg);
  return svg;
}

function parseAttrs(attrs) {
  const classes = [];
  const props = {};
  let id;
  for (const tok of attrs.slice(1, -1).match(/[.#][\w-]+|[\w-]+="[^"]*"|[\w-]+=\S+/g) ?? []) {
    if (tok[0] === ".") classes.push(tok.slice(1));
    else if (tok[0] === "#") id = tok.slice(1);
    else {
      const [k, ...v] = tok.split("=");
      props[k] = v.join("=").replace(/^"|"$/g, "");
    }
  }
  return { classes, id, props };
}

const escAttr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");

function htmlNode(value, sourceFormat) {
  return sourceFormat === "mdx"
    ? { type: "mdxJsxTextElement", name: "Fragment", attributes: [{ type: "mdxJsxAttribute", name: "set:html", value }], children: [] }
    : { type: "html", value };
}

export function icons() {
  return ({ sourceFormat }) => ({
    name: "bamdude-icons",
    text(node, ctx) {
      if (!node.value.includes(":")) return;
      ICON_RE.lastIndex = 0;
      if (!ICON_RE.test(node.value)) return;
      ICON_RE.lastIndex = 0;
      const parts = [];
      let last = 0;
      for (const m of node.value.matchAll(ICON_RE)) {
        const [all, set, name, attrs] = m;
        if (m.index > last) parts.push({ type: "text", value: node.value.slice(last, m.index) });
        const { classes } = attrs ? parseAttrs(attrs) : { classes: [] };
        const cls = ["twemoji", ...classes].join(" ");
        parts.push(htmlNode(`<span class="${escAttr(cls)}">${iconSvg(set, name)}</span>`, sourceFormat));
        last = m.index + all.length;
      }
      if (last < node.value.length) parts.push({ type: "text", value: node.value.slice(last) });
      ctx.replaceNode(node, parts);
    },
  });
}

const ATTR_RE = /^\{\s*((?:[.#][\w-]+|[\w-]+="[^"]*")(?:\s+(?:[.#][\w-]+|[\w-]+="[^"]*"))*)\s*\}/;

export function linkAttrs() {
  return () => ({
    name: "bamdude-link-attrs",
    paragraph(node, ctx) {
      const kids = node.children;
      let changed = false;
      const next = [];
      for (let i = 0; i < kids.length; i++) {
        const k = kids[i];
        const after = kids[i + 1];
        if (k.type === "link" && after?.type === "text") {
          const m = after.value.match(ATTR_RE);
          if (m) {
            const { classes, id, props } = parseAttrs(m[0]);
            const hProperties = { ...(k.data?.hProperties ?? {}), ...props };
            if (classes.length) hProperties.className = classes;
            if (id) hProperties.id = id;
            next.push({ ...k, data: { ...(k.data ?? {}), hProperties } });
            const rest = after.value.slice(m[0].length);
            if (rest) next.push({ type: "text", value: rest });
            i++;
            changed = true;
            continue;
          }
        }
        next.push(k);
      }
      if (changed) ctx.setProperty(node, "children", next);
    },
  });
}

const escHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function mermaid() {
  return ({ sourceFormat }) => ({
    name: "bamdude-mermaid",
    code(node, ctx) {
      if (node.lang !== "mermaid") return;
      const html = `<pre class="mermaid">${escHtml(node.value)}</pre>`;
      ctx.replaceNode(
        node,
        sourceFormat === "mdx"
          ? { type: "mdxJsxFlowElement", name: "Fragment", attributes: [{ type: "mdxJsxAttribute", name: "set:html", value: html }], children: [] }
          : { type: "html", value: html },
      );
    },
  });
}

// Python-Markdown 3.x, markdown/extensions/toc.py: slugify(value, "-", unicode=True) and unique().
export function slugifyUnicode(value) {
  const v = value.replace(/[^\p{L}\p{N}_\s-]/gu, "").trim().toLowerCase();
  return v.replace(/[-\s]+/g, "-");
}
function unique(id, ids) {
  while (ids.has(id) || !id) {
    const m = id.match(/^(.*)_([0-9]+)$/);
    id = m ? `${m[1]}_${Number(m[2]) + 1}` : `${id}_1`;
  }
  ids.add(id);
  return id;
}

const HEADINGS = ["h1", "h2", "h3", "h4", "h5", "h6"];

export function headingIds() {
  return () => {
    let used = null;
    return {
      name: "bamdude-heading-ids",
      element: {
        filter: HEADINGS,
        visit(node, ctx) {
          if (!used) {
            used = new Set();
            // The page's H1 is now the frontmatter title, but it took its slug first on the old site.
            const fm = ctx.data?.astro?.frontmatter ?? {};
            const h1 = fm.heading ?? fm.title;
            if (h1) unique(slugifyUnicode(h1.replace(/<[^>]+>/g, "")), used);
          }
          const existing = node.properties?.id;
          if (typeof existing === "string" && existing) {
            used.add(existing);
            return;
          }
          ctx.setProperty(node, "id", unique(slugifyUnicode(ctx.textContent(node)), used));
        },
      },
    };
  };
}
