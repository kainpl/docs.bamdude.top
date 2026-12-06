// Sätteri plugins that keep the MkDocs Material authoring syntax working, and
// the anchors the old site published.
//
//   icons        `:material-x:`, `:octicons-x-24:`, `:simple-x:`, `:lucide-x:`
//                (+ an optional `{ .class }`) → inline SVG, as Material rendered them; and in
//                the same pass pymdownx.smartsymbols (1/3 → ⅓, 1st → 1<sup>st</sup>, --> → →).
//   linkAttrs    `[text](url){ .md-button }` and `![alt](src){ width="64" }` → the attributes on
//                the link or the image (attr_list for links and images).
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

// pymdownx.smartsymbols with its defaults, which the MkDocs site had on: (tm) (c) (r) +/- =/=
// c/o, arrows, common fractions and ordinal numbers (1st → 1<sup>st</sup>). Word edges are
// Unicode-aware, as Python's are.
const NOT_W = "(?<![\\p{L}\\p{N}_])";
const NOT_W_AFTER = "(?![\\p{L}\\p{N}_])";
const PLAIN_SYMBOLS = {
  "(tm)": "™",
  "(c)": "©",
  "(r)": "®",
  "+/-": "±",
  "=/=": "≠",
  "<-->": "↔",
  "<--": "←",
  "-->": "→",
  "1/4": "¼",
  "1/2": "½",
  "3/4": "¾",
  "1/3": "⅓",
  "2/3": "⅔",
  "1/8": "⅛",
  "3/8": "⅜",
  "5/8": "⅝",
  "7/8": "⅞",
  "1/5": "⅕",
  "2/5": "⅖",
  "3/5": "⅗",
  "4/5": "⅘",
  "1/6": "⅙",
  "5/6": "⅚",
  "c/o": "℅",
};
const SYMBOL_RE = new RegExp(
  [
    "\\(tm\\)|\\(c\\)|\\(r\\)|\\+/-|=/=|<-->|<--|-->",
    `${NOT_W}c/o${NOT_W_AFTER}`,
    `${NOT_W}(?:1/4|1/2|3/4|1/3|2/3|1/8|3/8|5/8|7/8|1/5|2/5|3/5|4/5|1/6|5/6)${NOT_W_AFTER}`,
    `${NOT_W}(?<lead>(?:[1-9][0-9]*)?)(?<tail>(?<=1)(?:1|2|3)th|1st|2nd|3rd|[04-9]th)${NOT_W_AFTER}`,
  ].join("|"),
  "gu",
);

/** `text` with the smart symbols in it: text and <sup> nodes, or undefined when there are none. */
function smartSymbols(text, sourceFormat) {
  SYMBOL_RE.lastIndex = 0;
  if (!SYMBOL_RE.test(text)) return undefined;
  SYMBOL_RE.lastIndex = 0; // matchAll starts where test() stopped
  const parts = [];
  let buf = "";
  let last = 0;
  for (const m of text.matchAll(SYMBOL_RE)) {
    buf += text.slice(last, m.index);
    last = m.index + m[0].length;
    if (m.groups?.tail) {
      buf += m.groups.lead + m.groups.tail.slice(0, -2);
      parts.push({ type: "text", value: buf }, htmlNode(`<sup>${m.groups.tail.slice(-2)}</sup>`, sourceFormat));
      buf = "";
    } else {
      buf += PLAIN_SYMBOLS[m[0]];
    }
  }
  buf += text.slice(last);
  if (buf) parts.push({ type: "text", value: buf });
  return parts;
}

// One pass over every text node: icon shortcodes, then smart symbols in the text between.
export function icons() {
  return ({ sourceFormat }) => ({
    name: "bamdude-icons",
    text(node, ctx) {
      ICON_RE.lastIndex = 0;
      const hasIcon = node.value.includes(":") && ICON_RE.test(node.value);
      const textParts = (value) => smartSymbols(value, sourceFormat) ?? [{ type: "text", value }];
      if (!hasIcon) {
        const parts = smartSymbols(node.value, sourceFormat);
        if (parts) ctx.replaceNode(node, parts);
        return;
      }
      ICON_RE.lastIndex = 0;
      const parts = [];
      let last = 0;
      for (const m of node.value.matchAll(ICON_RE)) {
        const [all, set, name, attrs] = m;
        if (m.index > last) parts.push(...textParts(node.value.slice(last, m.index)));
        const { classes } = attrs ? parseAttrs(attrs) : { classes: [] };
        const cls = ["twemoji", ...classes].join(" ");
        parts.push(htmlNode(`<span class="${escAttr(cls)}">${iconSvg(set, name)}</span>`, sourceFormat));
        last = m.index + all.length;
      }
      if (last < node.value.length) parts.push(...textParts(node.value.slice(last)));
      ctx.replaceNode(node, parts);
    },
  });
}

const ATTR_RE = /^\{\s*((?:[.#][\w-]+|[\w-]+="[^"]*")(?:\s+(?:[.#][\w-]+|[\w-]+="[^"]*"))*)\s*\}/;

// The source text of a node inside an attribute list. A colon followed by a name is a text
// directive to the parser, so `style="border-radius:12px"` arrives as the text
// `style="border-radius` and the directive `:12px`; a bare directive reads back as `:name`.
function attrText(n) {
  if (n.type === "text") return n.value;
  if (n.type === "textDirective" && !n.children?.length && !Object.keys(n.attributes ?? {}).length) return `:${n.name}`;
  return undefined;
}

export function linkAttrs() {
  return () => ({
    name: "bamdude-link-attrs",
    paragraph(node, ctx) {
      const kids = node.children;
      let changed = false;
      const next = [];
      for (let i = 0; i < kids.length; i++) {
        const k = kids[i];
        if ((k.type === "link" || k.type === "image") && kids[i + 1]?.type === "text" && kids[i + 1].value.startsWith("{")) {
          // Read on until the list closes; the first node that closes it is the last one taken.
          let source = "";
          let m = null;
          let j = i + 1;
          for (; j < kids.length; j++) {
            const t = attrText(kids[j]);
            if (t === undefined) break;
            source += t;
            m = source.match(ATTR_RE);
            if (m) break;
          }
          if (m) {
            const { classes, id, props } = parseAttrs(m[0]);
            const hProperties = { ...(k.data?.hProperties ?? {}), ...props };
            if (classes.length) hProperties.className = classes;
            if (id) hProperties.id = id;
            next.push({ ...k, data: { ...(k.data ?? {}), hProperties } });
            const rest = source.slice(m[0].length);
            if (rest) next.push({ type: "text", value: rest });
            i = j;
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
