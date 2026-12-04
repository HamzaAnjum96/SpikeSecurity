// Release check. Reads the built site in _site/ and fails if anything would ship broken:
// links and anchors that lead nowhere, missing or garbled titles and descriptions, share
// cards without an image, structured data that does not parse or points at nothing, pages
// missing from the sitemap, Markdown copies with HTML left in, and pages over budget.
//
//   npm run build && npm run check
//
// The deploy workflow runs it after the build; any error stops the deploy. Warnings are
// printed but do not stop it.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { parseDocument, DomUtils } from "htmlparser2";

const ROOT = path.resolve("_site");
const site = JSON.parse(fs.readFileSync("src/_data/site.json", "utf8"));
const ORIGIN = site.url.replace(/\/$/, "");

// Transfer budgets, compressed (gzip) for text and as stored for fonts and images.
// From docs/site-improvement-plan.md section 7.11; fonts allow for two files since brand 3.1.
const KB = 1024;
const BUDGET = { html: 40 * KB, css: 30 * KB, js: 10 * KB, fonts: 120 * KB, firstLoad: 400 * KB };

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

// ---------------------------------------------------------------- files

if (!fs.existsSync(ROOT)) {
  console.error("No _site/ folder. Run `npm run build` first.");
  process.exit(1);
}
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]));
const files = walk(ROOT).map((f) => "/" + path.relative(ROOT, f).split(path.sep).join("/"));
const fileSet = new Set(files);
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const gz = (p) => zlib.gzipSync(fs.readFileSync(path.join(ROOT, p)), { level: 9 }).length;
const size = (p) => fs.statSync(path.join(ROOT, p)).size;

// Resolve a path on this site the way GitHub Pages does: /about -> /about.html, /x/ -> /x/index.html.
function resolve(p) {
  if (p.endsWith("/")) return fileSet.has(p + "index.html") ? p + "index.html" : null;
  for (const c of [p, p + ".html", p + "/index.html"]) if (fileSet.has(c)) return c;
  return null;
}

// The address a page is published at, as canonical links and the sitemap write it.
const publicUrl = (file) => ORIGIN + (file === "/index.html" ? "/" : file.replace(/\/index\.html$/, "/").replace(/\.html$/, ""));

// Split a reference into a site path and a fragment, or null for anything off the site.
function local(ref, fromFile) {
  if (!ref) return null;
  ref = ref.trim();
  if (/^(mailto|tel|data|javascript|blob|sms):/i.test(ref)) return null;
  let u;
  try {
    u = new URL(ref, ORIGIN + fromFile);
  } catch {
    return { bad: true };
  }
  if (u.origin !== new URL(ORIGIN).origin) return null;
  return { path: decodeURIComponent(u.pathname), hash: decodeURIComponent(u.hash.slice(1)) };
}

const ENTITY = /&(#\d+|#x[0-9a-f]+|[a-z][a-z0-9]*);/i;
const TAG = /<\/?[a-z][a-z0-9-]*(\s[^>]*)?>/i;
const LEAK = /\b(undefined|NaN)\b|\[object Object\]/;

// ---------------------------------------------------------------- parse every page

const pages = new Map();
for (const file of files.filter((f) => f.endsWith(".html"))) {
  const html = read(file);
  const doc = parseDocument(html, { decodeEntities: true });
  const all = (test) => DomUtils.findAll((n) => test(n), doc.children);
  const tags = (name) => all((n) => n.name === name);
  const meta = (attr, val) => {
    const n = all((n) => n.name === "meta" && n.attribs[attr] === val)[0];
    return n ? n.attribs.content : undefined;
  };
  const robots = meta("name", "robots") || "";
  const refresh = meta("http-equiv", "refresh");
  const canonicalEl = all((n) => n.name === "link" && n.attribs.rel === "canonical")[0];
  pages.set(file, {
    file,
    html,
    doc,
    all,
    tags,
    meta,
    redirect: Boolean(refresh),
    indexable: !/noindex/i.test(robots) && !refresh,
    ids: new Set(all((n) => n.attribs && n.attribs.id !== undefined).map((n) => n.attribs.id)),
    // The document title only: an <svg> may carry its own <title> as its accessible name
    title: all((n) => n.name === "title" && n.parent && n.parent.name === "head").map((t) => DomUtils.textContent(t)),
    description: meta("name", "description"),
    canonical: canonicalEl && canonicalEl.attribs.href,
  });
}

// ---------------------------------------------------------------- page checks

const seenTitle = new Map();
const seenDesc = new Map();

for (const p of pages.values()) {
  const at = p.file;
  const html = p.tags("html")[0];
  if (!html || !html.attribs.lang) err(at, "<html> has no lang attribute");
  if (p.title.length !== 1) err(at, `has ${p.title.length} <title> elements`);
  const title = (p.title[0] || "").trim();
  if (!title) err(at, "empty <title>");

  // Duplicate ids break anchors, labels and ARIA references
  const counts = {};
  for (const n of p.all((n) => n.attribs && n.attribs.id !== undefined)) counts[n.attribs.id] = (counts[n.attribs.id] || 0) + 1;
  for (const [id, c] of Object.entries(counts)) if (c > 1) err(at, `id "${id}" is used ${c} times`);

  // Every image needs an alt attribute, even an empty one for decoration
  for (const img of p.tags("img")) if (img.attribs.alt === undefined) err(at, `<img src="${img.attribs.src}"> has no alt attribute`);

  // References inside the site must lead to a file, and fragments to an id on that page
  const refs = [];
  for (const n of p.all((n) => DomUtils.isTag(n))) {
    const a = n.attribs;
    if (n.name === "a" && "href" in a) {
      if (a.href.trim() === "" || a.href.trim() === "#") err(at, `link "${DomUtils.textContent(n).trim().slice(0, 40)}" has an empty href`);
      refs.push(a.href);
    }
    if (n.name === "link" && a.href && !/preconnect|dns-prefetch/.test(a.rel || "")) refs.push(a.href);
    if (["script", "img", "source", "iframe", "video", "audio"].includes(n.name) && a.src) refs.push(a.src);
    if (n.name === "form" && a.action) refs.push(a.action);
    if (n.name === "meta" && /^(og:image|twitter:image|og:url)$/.test(a.property || a.name || "")) refs.push(a.content);
    for (const attr of ["src", "href", "action", "content"]) {
      if (a[attr] !== undefined && /^(undefined|null|NaN)$|\[object Object\]/.test(a[attr])) err(at, `<${n.name} ${attr}="${a[attr]}">`);
    }
  }
  for (const ref of refs) {
    const l = local(ref, at);
    if (!l) continue;
    if (l.bad) {
      err(at, `cannot parse the address "${ref}"`);
      continue;
    }
    const target = l.path === "" ? at : resolve(l.path);
    if (!target) {
      err(at, `"${ref}" leads to a missing page or file`);
      continue;
    }
    if (l.hash && target.endsWith(".html")) {
      const t = pages.get(target);
      if (t && !t.ids.has(l.hash)) err(at, `"${ref}" points at #${l.hash}, which is not on ${target}`);
    }
  }

  // Every page built from the layout carries a content security policy, and anything it loads
  // from another site must be allowed by it, or browsers will block it on the live site.
  // (The brand guidelines page is hand-built and stands alone.)
  const csp = p.meta("http-equiv", "Content-Security-Policy");
  if (!csp && !p.redirect && at !== "/branding.html") err(at, "no content security policy");
  if (csp) {
    for (const n of p.all((n) => DomUtils.isTag(n))) {
      const a = n.attribs;
      const ref =
        (["script", "img", "source", "iframe", "video", "audio"].includes(n.name) && a.src) ||
        (n.name === "link" && /stylesheet|preload|icon|manifest|modulepreload/.test(a.rel || "") && a.href);
      if (!ref || !/^https?:\/\//i.test(ref)) continue;
      const origin = new URL(ref).origin;
      if (origin !== new URL(ORIGIN).origin && !csp.includes(origin)) err(at, `loads ${ref}, which the content security policy blocks; add ${origin} to it in src/_includes/base.njk`);
    }
  }

  // Template leaks in visible text
  const textNodes = DomUtils.findAll(() => true, p.doc.children).flatMap((el) =>
    ["script", "style", "template"].includes(el.name) ? [] : el.children.filter((c) => c.type === "text").map((c) => c.data),
  );
  for (const t of textNodes) {
    if (LEAK.test(t)) err(at, `text contains "${t.match(LEAK)[0]}": ${JSON.stringify(t.trim().slice(0, 60))}`);
    if (ENTITY.test(t)) err(at, `text shows a raw entity "${t.match(ENTITY)[0]}" (escaped twice): ${JSON.stringify(t.trim().slice(0, 60))}`);
  }

  if (p.redirect) continue;

  // One h1, and headings that do not skip a level on the way down
  const heads = p.all((n) => /^h[1-6]$/.test(n.name));
  const h1s = heads.filter((h) => h.name === "h1").length;
  if (h1s !== 1) err(at, `has ${h1s} <h1> elements`);
  let prev = 0;
  for (const h of heads) {
    const lvl = Number(h.name[1]);
    if (prev && lvl > prev + 1) warn(at, `heading jumps from h${prev} to h${lvl}: "${DomUtils.textContent(h).trim().slice(0, 40)}"`);
    prev = lvl;
  }

  // What search results, share cards and AI tools read
  const shown = {
    title,
    description: p.description,
    "og:title": p.meta("property", "og:title"),
    "og:description": p.meta("property", "og:description"),
    "og:image:alt": p.meta("property", "og:image:alt"),
  };
  for (const [k, v] of Object.entries(shown)) {
    if (v === undefined) continue;
    if (ENTITY.test(v)) err(at, `${k} shows a raw entity "${v.match(ENTITY)[0]}" (escaped twice)`);
    if (TAG.test(v)) err(at, `${k} contains HTML: ${JSON.stringify(v.slice(0, 60))}`);
    if (/\s{2,}|^\s|\s$/.test(v)) warn(at, `${k} has stray spaces: ${JSON.stringify(v.slice(0, 60))}`);
    if (LEAK.test(v)) err(at, `${k} contains "${v.match(LEAK)[0]}"`);
  }

  if (!p.indexable) continue;

  if (title.length > 60) warn(at, `title is ${title.length} characters; search results cut it at about 60`);
  if (seenTitle.has(title)) err(at, `title is the same as ${seenTitle.get(title)}`);
  seenTitle.set(title, at);

  if (!p.description) err(at, "no meta description");
  else {
    if (p.description.length > 160) warn(at, `description is ${p.description.length} characters; search results cut it at about 160`);
    if (p.description.length < 50) warn(at, `description is only ${p.description.length} characters`);
    if (seenDesc.has(p.description)) err(at, `description is the same as ${seenDesc.get(p.description)}`);
    seenDesc.set(p.description, at);
  }

  const expected = publicUrl(at);
  if (p.canonical !== expected) err(at, `canonical is ${p.canonical || "missing"}, expected ${expected}`);
  if (p.meta("property", "og:url") !== expected) err(at, `og:url is ${p.meta("property", "og:url") || "missing"}, expected ${expected}`);
  for (const k of ["og:title", "og:description", "og:image", "og:image:alt"]) if (!p.meta("property", k)) err(at, `no ${k}`);
  if (!p.meta("name", "twitter:card")) err(at, "no twitter:card");
  const ogImg = p.meta("property", "og:image");
  if (ogImg && !ogImg.startsWith(ORIGIN + "/")) err(at, `og:image must be an absolute address on ${ORIGIN}`);

  const md = p.all((n) => n.name === "link" && n.attribs.rel === "alternate" && n.attribs.type === "text/markdown")[0];
  if (!md) warn(at, "no Markdown copy linked (rel=alternate type=text/markdown)");

  // Structured data: parses, describes this page, and every @id it points at exists
  const blocks = p.all((n) => n.name === "script" && n.attribs.type === "application/ld+json");
  if (!blocks.length) err(at, "no structured data (JSON-LD)");
  for (const b of blocks) {
    let data;
    try {
      data = JSON.parse(DomUtils.textContent(b));
    } catch (e) {
      err(at, `structured data does not parse: ${e.message}`);
      continue;
    }
    const nodes = data["@graph"] || [data];
    const defined = new Set();
    const used = [];
    const visit = (o, trail) => {
      if (typeof o === "string") {
        if (ENTITY.test(o)) err(at, `structured data ${trail} shows a raw entity "${o.match(ENTITY)[0]}"`);
        if (TAG.test(o)) err(at, `structured data ${trail} contains HTML: ${JSON.stringify(o.slice(0, 50))}`);
        if (LEAK.test(o)) err(at, `structured data ${trail} contains "${o.match(LEAK)[0]}"`);
        return;
      }
      if (Array.isArray(o)) return o.forEach((v, i) => visit(v, `${trail}[${i}]`));
      if (o && typeof o === "object") {
        const keys = Object.keys(o);
        if (o["@id"] && keys.length === 1) used.push(o["@id"]);
        else if (o["@id"]) defined.add(o["@id"]);
        for (const k of keys) visit(o[k], `${trail}.${k}`);
      }
    };
    visit(nodes, "");
    for (const id of used) if (!defined.has(id)) err(at, `structured data points at ${id}, which is not defined on the page`);
    const types = (n) => [].concat(n["@type"] || []);
    const pageNode = nodes.find((n) => types(n).some((t) => /Page$/.test(t)) && n.url === expected);
    if (!pageNode) err(at, `structured data has no page node with url ${expected}`);
    // a guide to the law says when it was last read against its sources; after six months, read it again
    if (pageNode && pageNode.lastReviewed) {
      const age = (Date.now() - Date.parse(pageNode.lastReviewed)) / 864e5;
      if (Number.isNaN(age)) err(at, `lastReviewed is not a date: ${pageNode.lastReviewed}`);
      else if (age > 183) warn(at, `last checked against its sources on ${pageNode.lastReviewed}: read it against them again and move "checked" in its data file`);
    }
    if (!nodes.some((n) => types(n).some((t) => /Business|Organization/.test(t)))) err(at, "structured data names no business or organisation");
  }
}

// ---------------------------------------------------------------- sitemap, robots, AI files

const indexable = [...pages.values()].filter((p) => p.indexable);
if (!fileSet.has("/sitemap.xml")) err("/sitemap.xml", "missing");
else {
  const xml = read("/sitemap.xml");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  const listed = new Set(locs);
  for (const loc of locs) {
    const l = local(loc, "/");
    const target = l && resolve(l.path === "/" ? "/index.html" : l.path);
    const page = target && pages.get(target);
    if (!page) err("/sitemap.xml", `${loc} is not a page on the site`);
    else if (!page.indexable) err("/sitemap.xml", `${loc} is listed but the page says noindex`);
  }
  for (const p of indexable) if (!listed.has(publicUrl(p.file))) err("/sitemap.xml", `${publicUrl(p.file)} is missing`);
  const today = new Date().toISOString().slice(0, 10);
  for (const m of xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
    if (!/^\d{4}-\d{2}-\d{2}/.test(m[1])) err("/sitemap.xml", `lastmod "${m[1]}" is not a date`);
    else if (m[1].slice(0, 10) > today) err("/sitemap.xml", `lastmod ${m[1]} is in the future`);
  }
}

if (!fileSet.has("/robots.txt")) err("/robots.txt", "missing");
else {
  const robots = read("/robots.txt");
  if (!robots.includes(`Sitemap: ${ORIGIN}/sitemap.xml`)) err("/robots.txt", "does not point at the sitemap");
  if (/^Disallow:\s*\/\s*$/m.test(robots)) err("/robots.txt", "disallows the whole site");
}

for (const f of ["/llms.txt", "/llms-full.txt"]) {
  if (!fileSet.has(f)) {
    err(f, "missing");
    continue;
  }
  for (const m of read(f).matchAll(new RegExp(ORIGIN.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&") + "(/[^\\s)\\]>\"'`]*)?", "g"))) {
    const l = local(m[0].replace(/[.,;:]+$/, ""), "/");
    if (l && !resolve(l.path === "" ? "/" : l.path)) err(f, `${m[0]} leads to a missing page or file`);
  }
}

// Markdown copies are for reading, so no HTML or entities should be left in them
for (const f of files.filter((f) => f.endsWith(".md") && !f.startsWith("/resources/"))) {
  const lines = read(f).split("\n");
  lines.forEach((line, i) => {
    if (ENTITY.test(line)) err(`${f}:${i + 1}`, `raw entity "${line.match(ENTITY)[0]}"`);
    if (TAG.test(line.replace(/`[^`]*`/g, ""))) err(`${f}:${i + 1}`, `HTML left in: ${JSON.stringify(line.trim().slice(0, 60))}`);
    if (LEAK.test(line)) err(`${f}:${i + 1}`, `contains "${line.match(LEAK)[0]}"`);
  });
}
for (const p of indexable) {
  const md = p.all((n) => n.name === "link" && n.attribs.rel === "alternate" && n.attribs.type === "text/markdown")[0];
  if (md && !resolve(md.attribs.href)) err(p.file, `Markdown copy ${md.attribs.href} is missing`);
}

if (fileSet.has("/site.webmanifest")) {
  try {
    const m = JSON.parse(read("/site.webmanifest"));
    for (const icon of m.icons || []) if (!resolve(new URL(icon.src, ORIGIN + "/").pathname)) err("/site.webmanifest", `icon ${icon.src} is missing`);
    if (!m.name) err("/site.webmanifest", "no name");
  } catch (e) {
    err("/site.webmanifest", `does not parse: ${e.message}`);
  }
} else err("/site.webmanifest", "missing");

if (fileSet.has("/.well-known/security.txt")) {
  const exp = read("/.well-known/security.txt").match(/^Expires:\s*(.+)$/m);
  const days = exp ? (new Date(exp[1]) - Date.now()) / 864e5 : NaN;
  if (!exp || Number.isNaN(days)) err("/.well-known/security.txt", "no valid Expires line");
  else if (days < 0) err("/.well-known/security.txt", `expired on ${exp[1]}; set a new date in src/security-txt.njk`);
  else if (days < 60) warn("/.well-known/security.txt", `expires in ${Math.floor(days)} days; set a new date in src/security-txt.njk`);
} else err("/.well-known/security.txt", "missing");

// ---------------------------------------------------------------- budgets

const budgetRows = [];
for (const p of [...pages.values()].filter((p) => !p.redirect)) {
  const assets = new Set();
  for (const n of p.all((n) => DomUtils.isTag(n))) {
    const a = n.attribs;
    const ref =
      (n.name === "link" && /stylesheet|preload/.test(a.rel || "") && a.href) ||
      (n.name === "script" && a.src) ||
      (n.name === "img" && a.loading !== "lazy" && a.src);
    const l = ref && local(ref, p.file);
    const target = l && !l.bad && resolve(l.path);
    if (target) assets.add(target);
  }
  const by = { html: gz(p.file), css: 0, js: 0, fonts: 0, other: 0 };
  for (const a of assets) {
    if (a.endsWith(".css")) by.css += gz(a);
    else if (a.endsWith(".js")) by.js += gz(a);
    else if (/\.(woff2?|ttf|otf)$/.test(a)) by.fonts += size(a);
    else by.other += /\.(svg|json|txt)$/.test(a) ? gz(a) : size(a);
  }
  const total = by.html + by.css + by.js + by.fonts + by.other;
  for (const k of ["html", "css", "js", "fonts"]) if (by[k] > BUDGET[k]) err(p.file, `${k} is ${(by[k] / KB).toFixed(1)} KB, over the ${BUDGET[k] / KB} KB budget`);
  if (total > BUDGET.firstLoad) err(p.file, `first load is ${(total / KB).toFixed(1)} KB, over the ${BUDGET.firstLoad / KB} KB budget`);
  budgetRows.push([p.file, by, total]);
}

// ---------------------------------------------------------------- report

const kb = (n) => (n / KB).toFixed(1).padStart(6);
const heaviest = budgetRows.sort((a, b) => b[2] - a[2])[0];
console.log(`Checked ${pages.size} pages (${indexable.length} in search), ${files.length} files in _site/.`);
if (heaviest) {
  const [f, by, total] = heaviest;
  console.log(`Heaviest first load: ${f} ${kb(total)} KB (HTML ${kb(by.html)}, CSS ${kb(by.css)}, JS ${kb(by.js)}, fonts ${kb(by.fonts)}, other ${kb(by.other)}; compressed)`);
}
if (warnings.length) {
  console.log(`\n${warnings.length} warning${warnings.length === 1 ? "" : "s"}:`);
  for (const w of warnings) console.log("  ! " + w);
}
if (errors.length) {
  console.log(`\n${errors.length} error${errors.length === 1 ? "" : "s"}:`);
  for (const e of errors) console.log("  x " + e);
  process.exit(1);
}
console.log("\nNo errors.");
