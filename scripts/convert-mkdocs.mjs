#!/usr/bin/env node
// Converts the MkDocs Material tree (docs/ + mkdocs.yml) into Starlight content.
//
// Repeatable: it rewrites its outputs from scratch every run, so the MkDocs
// tree on `dev` can keep moving until the switch-over and be converted again.
//
//   node scripts/convert-mkdocs.mjs [--report path.json]
//
// Writes:
//   src/content/docs/**          pages (en at the root, uk under uk/)
//   src/sidebar.generated.mjs    the sidebar, from mkdocs.yml `nav:` + `nav_translations`
//   public/**                    every non-Markdown file under docs/ (assets, brand, robots.txt)
//
// What it changes in a page, and nothing else (the text stays the text):
//   `x.uk.md` → `uk/x.md`; the body's `# H1` → frontmatter (`heading:` when it differs from `title:`);
//   `!!! type "T"` → `:::variant[T]`; `??? type "T"` → `<details>`; `=== "Tab"` → <Tabs> (file → .mdx);
//   relative `.md` / asset links → absolute site paths; `++keys++` → <kbd>; emoji shortcodes → Unicode;
//   pymdownx.smartsymbols arrows; `markdown` attributes on HTML blocks → blank-line separated blocks;
//   `hide: [navigation, toc]` → `template: splash`, `tableOfContents: false`.
// Left in the source for build-time plugins: `:material-x:` icons, `{#id}`, `[link](url){ .class }`.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseDocument } from "yaml";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "docs");
const OUT = path.join(ROOT, "src", "content", "docs");
const PUBLIC = path.join(ROOT, "public");
const SIDEBAR_OUT = path.join(ROOT, "src", "sidebar.generated.mjs");
const args = process.argv.slice(2);
const reportPath = args.includes("--report") ? args[args.indexOf("--report") + 1] : null;

const report = { pages: 0, mdx: 0, asides: 0, details: 0, tabGroups: 0, links: 0, keys: 0, emoji: 0, symbols: 0, mdInHtml: 0, headings: { removedH1: 0, keptAsHeading: [] }, warnings: [] };
const warn = (file, msg) => report.warnings.push(`${file}: ${msg}`);

// ── Inventory ────────────────────────────────────────────────────────────────
const allFiles = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else allFiles.push(path.relative(SRC, p).split(path.sep).join("/"));
  }
})(SRC);
const mdFiles = allFiles.filter((f) => f.endsWith(".md"));
const enPages = new Set(mdFiles.filter((f) => !f.endsWith(".uk.md")));
const ukPages = new Set(mdFiles.filter((f) => f.endsWith(".uk.md")).map((f) => f.replace(/\.uk\.md$/, ".md")));
const assetSet = new Set(allFiles.filter((f) => !f.endsWith(".md")));

// ── Admonition / details mapping ─────────────────────────────────────────────
const ASIDE = {
  note: "note", info: "note", abstract: "note", summary: "note", tldr: "note", quote: "note", question: "note",
  tip: "tip", hint: "tip", success: "tip", check: "tip", done: "tip", example: "tip",
  warning: "caution", caution: "caution", attention: "caution", important: "caution", failure: "caution", fail: "caution", missing: "caution", bug: "caution",
  danger: "danger", error: "danger",
};

// pymdownx.keys: the labels the current site renders.
const KEYS = {
  ctrl: "Ctrl", control: "Ctrl", cmd: "Cmd", command: "Cmd", shift: "Shift", alt: "Alt", enter: "Enter", esc: "Esc", escape: "Esc",
  tab: "Tab", space: "Space", del: "Del", delete: "Del", home: "Home", end: "End", "page-up": "Page Up", "page-down": "Page Down",
  "arrow-up": "Up", "arrow-down": "Down", "arrow-left": "Left", "arrow-right": "Right", minus: "-", plus: "+", question: "?", slash: "/",
};
const keyLabel = (k) => KEYS[k] ?? (/^f\d+$/.test(k) ? k.toUpperCase() : k.length === 1 ? k.toUpperCase() : null);

const EMOJI = { rocket: "🚀", checkered_flag: "🏁", wrench: "🔧", sparkles: "✨", heart: "❤️", footprints: "👣", printer: "🖨️" };

// pymdownx.smartsymbols, the ones that can occur in prose.
const SYMBOLS = [
  [/<-->/g, "↔"], [/(^|[^<!-])-->/g, "$1→"], [/<--(?!-)/g, "←"], [/\(tm\)/g, "™"], [/\(c\)/g, "©"], [/\(r\)/g, "®"], [/\+\/-/g, "±"], [/=\/=/g, "≠"],
];

// ── Link mapping ─────────────────────────────────────────────────────────────
function pageUrl(rel, locale) {
  let p = rel.replace(/\.md$/, "");
  if (p === "index") p = "";
  else if (p.endsWith("/index")) p = p.slice(0, -"/index".length);
  const url = p ? `/${p}/` : "/";
  return locale === "uk" ? (url === "/" ? "/uk/" : `/uk${url}`) : url;
}

function mapTarget(target, srcRel, locale, file) {
  if (/^([a-z][a-z0-9+.-]*:|\/\/|#|\/)/i.test(target)) return target;
  const m = target.match(/^([^#?]*)(\?[^#]*)?(#.*)?$/);
  const [, p, query = "", hash = ""] = m;
  if (!p) return target;
  let resolved = path.posix.normalize(path.posix.join(path.posix.dirname(srcRel), decodeURI(p)));
  report.links++;
  // A Ukrainian page may name its twin explicitly (`x.uk.md`); MkDocs resolves both forms.
  if (resolved.endsWith(".uk.md")) {
    if (locale !== "uk") warn(file, `English page links a Ukrainian file ${target}`);
    resolved = resolved.replace(/\.uk\.md$/, ".md");
  }
  if (resolved.endsWith(".md")) {
    const exists = locale === "uk" ? ukPages.has(resolved) || enPages.has(resolved) : enPages.has(resolved);
    if (!exists) warn(file, `link to missing page ${target}`);
    if (locale === "uk" && !ukPages.has(resolved)) return pageUrl(resolved, "en") + query + hash;
    return pageUrl(resolved, locale) + query + hash;
  }
  if (assetSet.has(resolved)) return `/${resolved}${query}${hash}`;
  const asDir = resolved.replace(/\/$/, "");
  if (enPages.has(`${asDir}/index.md`) || enPages.has(`${asDir}.md`)) {
    const rel = enPages.has(`${asDir}/index.md`) ? `${asDir}/index.md` : `${asDir}.md`;
    return pageUrl(rel, locale) + query + hash;
  }
  warn(file, `unresolved link ${target}`);
  return target;
}

// ── Inline transforms (outside code spans) ───────────────────────────────────
function maskCode(line) {
  const saved = [];
  const masked = line.replace(/(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)/g, (s) => {
    saved.push(s);
    return `\u0000${saved.length - 1}\u0000`;
  });
  return { masked, restore: (s) => s.replace(/\u0000(\d+)\u0000/g, (_, i) => saved[Number(i)]) };
}

function inline(line, ctx) {
  const { masked, restore } = maskCode(line);
  let s = masked;
  // Links and images: ](target "title") — target without spaces, optional <...>.
  s = s.replace(/\]\((<[^>]+>|[^)\s]+)(\s+"[^"]*")?\)/g, (all, t, title = "") => {
    const raw = t.startsWith("<") ? t.slice(1, -1) : t;
    return `](${mapTarget(raw, ctx.srcRel, ctx.locale, ctx.file)}${title})`;
  });
  // Reference definitions.
  s = s.replace(/^(\s*\[(?!\^)[^\]]+\]:\s*)(\S+)/,(all, lead, t) => lead + mapTarget(t, ctx.srcRel, ctx.locale, ctx.file));
  // ++ctrl+c++
  s = s.replace(/\+\+([a-z0-9]+(?:[+-][a-z0-9]+)*)\+\+/gi, (all, combo) => {
    const parts = combo.split("+");
    const labels = parts.map((k) => keyLabel(k.toLowerCase()));
    if (labels.some((l) => l === null)) {
      warn(ctx.file, `unknown key in ${all}`);
      return all;
    }
    report.keys++;
    return labels.map((l) => `<kbd>${l}</kbd>`).join("+");
  });
  // Emoji shortcodes (not icons: those have a set prefix and a hyphen).
  s = s.replace(/:([a-z_]+):/g, (all, name) => {
    if (!EMOJI[name]) return all;
    report.emoji++;
    return EMOJI[name];
  });
  for (const [re, rep] of SYMBOLS) {
    s = s.replace(re, (...m) => {
      report.symbols++;
      return typeof rep === "string" ? rep.replace("$1", m[1] ?? "") : rep;
    });
  }
  // `markdown` attribute on inline HTML (span etc.).
  s = s.replace(/(<[a-z][a-z0-9]*\b[^>]*?)\s+markdown(?:="[^"]*")?([^>]*>)/gi, (all, a, b) => {
    report.mdInHtml++;
    return a + b;
  });
  if (ctx.mdx) s = mdxEscape(s);
  return restore(s);
}

// MDX: braces are expressions, `<` must start a real tag, void tags self-close.
const HTML_TAGS = new Set("a abbr b br code del details div em i img kbd li mark ol p s small span strong sub summary sup table tbody td th thead tr u ul".split(" "));
function mdxEscape(s) {
  s = s.replace(/(?<!\\)\{/g, "\\{").replace(/(?<!\\)\}/g, "\\}");
  // Heading attributes stay real: `## Title {#id}` is read by the parser in MDX too.
  s = s.replace(/^(#{1,6} .*?)\\\{(\s*#[^}\\]+)\\\}\s*$/, "$1{$2}");
  s = s.replace(/<(\/?)([A-Za-z][A-Za-z0-9-]*)([^>]*)>/g, (all, slash, tag, rest) => {
    if (tag === "Tabs" || tag === "TabItem" || HTML_TAGS.has(tag.toLowerCase())) {
      if (/^(br|img)$/i.test(tag) && !rest.trim().endsWith("/")) return `<${slash}${tag}${rest.replace(/\s*$/, "")} />`;
      return all;
    }
    if (/^https?:/.test(tag + rest)) return all;
    return `&lt;${slash}${tag}${rest}&gt;`;
  });
  s = s.replace(/<(https?:\/\/[^>\s]+)>/g, "[$1]($1)");
  s = s.replace(/<(?![A-Za-z/!])/g, "&lt;");
  return s;
}

// ── Block conversion ─────────────────────────────────────────────────────────
const indentOf = (l) => l.match(/^ */)[0].length;
const isBlank = (l) => /^\s*$/.test(l);

/** Lines belonging to a block opened at `indent` on line i: blank or indented ≥ indent+4. */
function collectBody(lines, i, indent) {
  const body = [];
  let j = i + 1;
  while (j < lines.length && (isBlank(lines[j]) || indentOf(lines[j]) >= indent + 4)) body.push(lines[j++]);
  while (body.length && isBlank(body[body.length - 1])) {
    body.pop();
    j--;
  }
  return { body: body.map((l) => (isBlank(l) ? "" : l.slice(indent + 4))), next: j };
}

/** Returns { out: string[], fence: number } — fence is the longest `:::` used inside. */
function convertBlocks(lines, ctx) {
  const out = [];
  let maxFence = 0;
  let i = 0;
  const divStack = [];
  while (i < lines.length) {
    const line = lines[i];
    const ind = indentOf(line);
    const pad = " ".repeat(ind);
    const t = line.slice(ind);

    // Fenced code: copy verbatim.
    const fm = t.match(/^(`{3,}|~{3,})/);
    if (fm) {
      const fence = fm[1];
      out.push(line);
      i++;
      while (i < lines.length) {
        const l = lines[i];
        out.push(l);
        i++;
        if (l.slice(indentOf(l)).startsWith(fence[0].repeat(fence.length)) && l.trim().replace(new RegExp(`^\\${fence[0]}+`), "") === "") break;
      }
      continue;
    }

    // Admonition / collapsible.
    const am = t.match(/^(!!!|\?\?\?\+?)\s+([a-z]+)(?:\s+"(.*)")?\s*$/);
    if (am) {
      const [, kind, type, title = ""] = am;
      const { body, next } = collectBody(lines, i, ind);
      const inner = convertBlocks(body, ctx);
      const variant = ASIDE[type];
      if (!variant) warn(ctx.file, `unknown admonition type ${type}`);
      if (kind === "!!!") {
        const fence = ":".repeat(Math.max(3, inner.fence + 1));
        maxFence = Math.max(maxFence, fence.length);
        const label = title ? `[${inline(title.replace(/([[\]])/g, "\\$1"), ctx)}]` : "";
        out.push(`${pad}${fence}${variant ?? "note"}${label}`, ...inner.out.map((l) => (l ? pad + l : l)), `${pad}${fence}`);
        report.asides++;
      } else {
        maxFence = Math.max(maxFence, inner.fence);
        if (/:[a-z]+-[a-z0-9-]+:/.test(title)) warn(ctx.file, `icon in a collapsible title: ${title}`);
        const summary = summaryHtml(title);
        out.push(`${pad}<details${kind === "???+" ? " open" : ""}>`, `${pad}<summary>${summary}</summary>`, "", ...inner.out.map((l) => (l ? pad + l : l)), "", `${pad}</details>`);
        report.details++;
      }
      i = next;
      continue;
    }

    // Content tabs: one group = consecutive `=== "…"` items.
    if (/^===\+?\s+"/.test(t)) {
      if (!ctx.mdx) throw new Error(`${ctx.file}: tabs found after the MDX decision`);
      const items = [];
      let j = i;
      while (j < lines.length) {
        const tm = lines[j].slice(ind).match(/^===\+?\s+"(.*)"\s*$/);
        if (!tm || indentOf(lines[j]) !== ind) break;
        const { body, next } = collectBody(lines, j, ind);
        items.push({ label: tm[1], body });
        j = next;
        let k = j;
        while (k < lines.length && isBlank(lines[k])) k++;
        if (k < lines.length && indentOf(lines[k]) === ind && /^===\+?\s+"/.test(lines[k].slice(ind))) j = k;
        else break;
      }
      out.push(`${pad}<Tabs syncKey="docs">`);
      for (const it of items) {
        const inner = convertBlocks(it.body, ctx);
        maxFence = Math.max(maxFence, inner.fence);
        out.push(`${pad}<TabItem label="${it.label.replace(/"/g, "&quot;")}">`, "", ...inner.out.map((l) => (l ? pad + l : l)), "", `${pad}</TabItem>`);
      }
      out.push(`${pad}</Tabs>`);
      report.tabGroups++;
      i = j;
      continue;
    }

    // HTML blocks with `markdown`: the contents must stand apart by blank lines.
    const dm = t.match(/^<div\b([^>]*)>\s*$/);
    if (dm) {
      const isMd = /\smarkdown(?:="[^"]*")?/.test(dm[1]);
      divStack.push(isMd);
      if (isMd) {
        report.mdInHtml++;
        out.push(pad + t.replace(/\s+markdown(?:="[^"]*")?/, ""));
        if (i + 1 < lines.length && !isBlank(lines[i + 1])) out.push("");
      } else out.push(ctx.mdx ? inline(line, ctx) : line);
      i++;
      continue;
    }
    if (/^<\/div>\s*$/.test(t) && divStack.length) {
      const isMd = divStack.pop();
      if (isMd && out.length && !isBlank(out[out.length - 1])) out.push("");
      out.push(line);
      i++;
      continue;
    }

    out.push(isBlank(line) ? "" : inline(line, ctx));
    i++;
  }
  return { out, fence: maxFence };
}

function hasTabs(lines) {
  let fence = null;
  for (const l of lines) {
    const t = l.trimStart();
    const fm = t.match(/^(`{3,}|~{3,})/);
    if (fm) {
      if (!fence) fence = fm[1][0];
      else if (t[0] === fence && /^[`~]+\s*$/.test(t)) fence = null;
      continue;
    }
    if (!fence && /^===\+?\s+"/.test(t)) return true;
  }
  return false;
}

function summaryHtml(title) {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return esc(title)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(?<![*\w])\*([^*]+)\*(?!\*)/g, "<em>$1</em>");
}

// ── Page conversion ──────────────────────────────────────────────────────────
function convertPage(file) {
  const locale = file.endsWith(".uk.md") ? "uk" : "en";
  const srcRel = locale === "uk" ? file.replace(/\.uk\.md$/, ".md") : file;
  const text = fs.readFileSync(path.join(SRC, file), "utf8").replace(/\r\n/g, "\n");
  const fmMatch = text.match(/^---\n([\s\S]*?)\n---\n/);
  const fmDoc = parseDocument(fmMatch ? fmMatch[1] : "");
  const fm = fmDoc.toJS() ?? {};
  let body = (fmMatch ? text.slice(fmMatch[0].length) : text).split("\n");

  // A page's own <style> naming Material's H1 (the home page hides its title, as the
  // MkDocs site did) names the panel Starlight renders the H1 in, so no empty band is left.
  body = body.map((line) => line.replace(/\.md-typeset h1\b/g, ".content-panel:has(> .sl-container > h1#_top)"));

  // The H1 becomes the page title Starlight renders.
  let h1 = null;
  for (let i = 0; i < body.length; i++) {
    if (/^(```|~~~)/.test(body[i])) break;
    const m = body[i].match(/^# (.+?)\s*$/);
    if (m) {
      h1 = m[1];
      body.splice(i, 1);
      if (i < body.length && isBlank(body[i])) body.splice(i, 1);
      report.headings.removedH1++;
      break;
    }
  }
  const front = {};
  front.title = fm.title ?? h1 ?? path.posix.basename(srcRel, ".md");
  if (h1 && h1 !== front.title) {
    front.heading = h1;
    report.headings.keptAsHeading.push(file);
  }
  if (fm.description) front.description = fm.description;
  for (const [k, v] of Object.entries(fm)) {
    if (k === "title" || k === "description") continue;
    if (k === "hide") {
      if (v.includes("navigation")) front.template = "splash";
      if (v.includes("toc")) front.tableOfContents = false;
      continue;
    }
    warn(file, `frontmatter key ${k} not carried over`);
  }

  // A page with content tabs becomes MDX, and then every line is escaped for MDX.
  const isMdx = hasTabs(body);
  const result = convertBlocks(body, { file, srcRel, locale, mdx: isMdx });

  const yamlStr = (s) => JSON.stringify(String(s));
  const fmOut = ["---", `title: ${yamlStr(front.title)}`];
  if (front.heading) fmOut.push(`heading: ${yamlStr(front.heading)}`);
  if (front.description) fmOut.push(`description: ${yamlStr(front.description)}`);
  if (front.template) fmOut.push(`template: ${front.template}`);
  if (front.tableOfContents === false) fmOut.push("tableOfContents: false");
  fmOut.push("---", "");
  if (isMdx) fmOut.push("import { Tabs, TabItem } from '@astrojs/starlight/components';", "");

  const outRel = (locale === "uk" ? `uk/${srcRel}` : srcRel).replace(/\.md$/, isMdx ? ".mdx" : ".md");
  const outPath = path.join(OUT, outRel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const content = [...fmOut, ...result.out].join("\n").replace(/\n{3,}/g, "\n\n").replace(/\s*$/, "\n");
  fs.writeFileSync(outPath, content);
  report.pages++;
  if (isMdx) report.mdx++;
  return { file, outRel, title: front.title };
}

// ── Sidebar from mkdocs.yml ──────────────────────────────────────────────────
function buildSidebar(titles) {
  const doc = parseDocument(fs.readFileSync(path.join(ROOT, "mkdocs.yml"), "utf8"), { logLevel: "silent" });
  const cfg = doc.toJS({ maxAliasCount: -1 });
  const ukLang = cfg.plugins.find((p) => p && p.i18n).i18n.languages.find((l) => l.locale === "uk");
  const navT = ukLang.nav_translations ?? {};
  const untranslated = [];
  const slugOf = (rel) => pageUrl(rel, "en").replace(/^\/|\/$/g, "");
  const ukLabel = (label, rel) => {
    if (navT[label]) return navT[label];
    // No translation in mkdocs.yml: the Ukrainian page's own title rather than the English label.
    untranslated.push(label);
    return rel ? titles.get(`uk:${rel}`) : undefined;
  };
  function item(entry) {
    if (typeof entry === "string") return pageUrl(entry, "en") === "/" ? { link: "/" } : { slug: slugOf(entry) };
    const [[label, value]] = Object.entries(entry);
    if (typeof value === "string") {
      const uk = ukLabel(label, value);
      const base = pageUrl(value, "en") === "/" ? { label, link: "/" } : { label, slug: slugOf(value) };
      return uk && uk !== label ? { ...base, translations: { uk } } : base;
    }
    const uk = ukLabel(label, null);
    const group = { label, items: value.map(item) };
    return uk && uk !== label ? { label, translations: { uk }, items: group.items } : group;
  }
  const sidebar = cfg.nav.map(item);
  fs.writeFileSync(SIDEBAR_OUT, `// Generated by scripts/convert-mkdocs.mjs from mkdocs.yml — do not edit by hand.\nexport default ${JSON.stringify(sidebar, null, "\t")};\n`);
  return untranslated;
}

// ── Run ──────────────────────────────────────────────────────────────────────
fs.rmSync(OUT, { recursive: true, force: true });
const titles = new Map();
for (const f of mdFiles.sort()) {
  const r = convertPage(f);
  titles.set(`${f.endsWith(".uk.md") ? "uk" : "en"}:${r.file.replace(/\.uk\.md$/, ".md")}`, r.title);
}
for (const f of assetSet) {
  if (f.startsWith("stylesheets/")) continue;
  const dest = path.join(PUBLIC, f);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(SRC, f), dest);
}
const untranslated = buildSidebar(titles);
report.untranslatedNavLabels = untranslated;
console.log(JSON.stringify({ ...report, warnings: report.warnings.length }, null, 2));
if (report.warnings.length) console.log(report.warnings.join("\n"));
if (reportPath) fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
