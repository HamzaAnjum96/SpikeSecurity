// The company profile: a two-page A4 PDF for procurement teams and anyone vetting a supplier.
// Drawn from the same data as the website (site.json, services.json, the coverage distances), so the
// two never disagree. Writes src/assets/docs/spike-security-company-profile.pdf.
//
//   node scripts/profile/build.mjs        (set PLAYWRIGHT_PATH if Node cannot find Playwright)
//
// Re-run it whenever the facts, services or areas change.
import { readFileSync, mkdirSync, writeFileSync, unlinkSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import reach from "../../src/_data/reach.js";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const ROOT = new URL("../../", import.meta.url).pathname;
const read = (f) => JSON.parse(readFileSync(join(ROOT, "src/_data", f), "utf8"));
const site = read("site.json");
const services = read("services.json");
const symbols = readFileSync(join(ROOT, "src/_includes/symbols.njk"), "utf8").replace(/\{#[\s\S]*?#\}/g, "");
const font = (f) => "file://" + join(ROOT, "src/assets/fonts", f);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const mono = (s) => esc(s).replace(/\b\d{1,2}:\d{2}\b|\b\d[\d.]*\b/g, (m) => `<span class="m">${m}</span>`);
// keep a UK postcode on one line
const pc = (s) => esc(s).replace(/\b([A-Z]{1,2}\d[A-Z\d]?) (\d[A-Z]{2})\b/g, "$1&nbsp;$2");
const month = new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" });
const list = (a) => a.slice(0, -1).join(", ") + " and " + a.at(-1);

const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>${esc(site.name)}: company profile</title><style>
@font-face { font-family: Archivo; src: url("${font("archivo-latin.woff2")}") format("woff2"); font-weight: 100 900; font-stretch: 62% 125%; }
@font-face { font-family: "Martian Mono"; src: url("${font("martian-mono-latin.woff2")}") format("woff2"); font-weight: 100 800; }
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: Archivo, Arial, sans-serif; color: #0B0C0E; font-size: 9.6pt; line-height: 1.45; -webkit-font-smoothing: antialiased; }
.page { width: 210mm; height: 297mm; position: relative; overflow: hidden; page-break-after: always; padding: 0 16mm; }
.page:last-child { page-break-after: auto; }
.band { margin: 0 -16mm; padding: 11mm 16mm 9mm; background: #0B0C0E; color: #EEEAE0; display: grid; grid-template-columns: 1fr auto; align-items: end; row-gap: 7mm; }
.band svg.lockup { height: 10mm; width: auto; grid-column: 1; }
.band .doc { grid-column: 2; grid-row: 1; justify-self: end; text-align: right; font-size: 8.5pt; color: #A39E94; line-height: 1.5; }
.band .doc b { display: block; color: #EEEAE0; font-size: 10pt; font-weight: 700; }
.line { grid-column: 1 / -1; font-weight: 800; font-stretch: 62%; text-transform: uppercase; font-size: 34pt; line-height: 0.86; letter-spacing: 0.005em; }
.line span { color: #FF5B1A; }
.m { font-family: "Martian Mono", Consolas, monospace; font-size: 0.9em; letter-spacing: 0; }
h2 { font-weight: 800; font-stretch: 62%; text-transform: uppercase; font-size: 17pt; line-height: 0.95; letter-spacing: 0.005em; margin: 0 0 3.5mm; }
h3 { font-weight: 700; font-stretch: 87%; font-size: 10.5pt; line-height: 1.25; }
.lede { font-size: 11pt; line-height: 1.45; max-width: 160mm; margin: 7mm 0 6mm; }
.facts { display: grid; grid-template-columns: repeat(3, 1fr); border-top: 1.5pt solid #0B0C0E; margin-bottom: 7mm; }
.facts div { padding: 2.3mm 4mm 2.3mm 0; border-bottom: 0.5pt solid #CECBC3; }
.facts dt { font-size: 7.5pt; font-weight: 600; color: #5E5A52; }
.facts dd { font-weight: 600; }
.svc { border-top: 1.5pt solid #0B0C0E; }
.svc li { list-style: none; display: grid; grid-template-columns: 50mm 1fr; column-gap: 6mm; padding: 2mm 0; font-size: 9pt; border-bottom: 0.5pt solid #CECBC3; }
.svc .n { font-weight: 800; font-stretch: 62%; text-transform: uppercase; font-size: 12.5pt; line-height: 1.05; }
.svc .for { display: block; color: #5E5A52; font-size: 8pt; margin-top: 0.4mm; }
.cols { display: grid; grid-template-columns: 1fr 1fr; column-gap: 9mm; }
.block { margin-top: 9mm; }
.rows { border-top: 1.5pt solid #0B0C0E; }
.rows li { list-style: none; padding: 2.4mm 0; border-bottom: 0.5pt solid #CECBC3; }
.rows li b { display: block; font-weight: 700; font-stretch: 87%; font-size: 10pt; }
.checks { margin-top: 1.5mm; padding-left: 4mm; }
.rows .checks li { list-style: none; position: relative; padding: 0.4mm 0; border: 0; }
.rows .checks li::before { content: ""; position: absolute; left: -4mm; top: 2.1mm; width: 2.2mm; height: 0.5mm; background: #5E5A52; }
.areas li { display: flex; justify-content: space-between; }
.call { margin-top: 9mm; background: #FF5B1A; color: #0B0C0E; margin-left: -16mm; margin-right: -16mm; padding: 8mm 16mm; display: grid; grid-template-columns: 1fr auto; column-gap: 8mm; align-items: end; }
.call .tel { font-family: "Martian Mono", Consolas, monospace; font-weight: 700; font-size: 26pt; line-height: 1; white-space: nowrap; }
.call p { font-size: 10pt; max-width: 95mm; }
.call svg { height: 16mm; width: auto; --shield: #0B0C0E; --word: #0B0C0E; }
.foot { position: absolute; left: 16mm; right: 16mm; bottom: 9mm; display: flex; justify-content: space-between; gap: 6mm; font-size: 7.5pt; color: #5E5A52; border-top: 0.5pt solid #CECBC3; padding-top: 2.5mm; }
.foot span:last-child { white-space: nowrap; }
</style></head><body>${symbols}
<section class="page">
  <header class="band">
    <svg class="lockup" viewBox="0 0 2080.8 453.19" role="img" aria-label="${esc(site.name)}"><use href="#ss-horizontal"/></svg>
    <p class="doc"><b>Company profile</b>${esc(month)}</p>
    <p class="line">On site. On time.<br><span>On record.</span></p>
  </header>
  <p class="lede">${esc(site.legalName)} supplies SIA-licensed security officers, vetted to BS 7858, to venues, events, shops and offices in ${esc(list(site.areas))}, and across the North West. Every booking comes with a named supervisor, the licence number of every officer before the shift, and a written report the next morning.</p>
  <dl class="facts">
    <div><dt>Registered name</dt><dd>${esc(site.legalName)}</dd></div>
    <div><dt>Company number</dt><dd>${mono(site.companyNumber)}, England and Wales</dd></div>
    <div><dt>Founded</dt><dd>${mono(site.founded)}, in Manchester</dd></div>
    <div><dt>Phone, answered 24 hours</dt><dd>${mono(site.phone)}</dd></div>
    <div><dt>Email</dt><dd>${esc(site.email)}</dd></div>
    <div><dt>Web</dt><dd>${esc(site.url.replace("https://", ""))}</dd></div>
    <div><dt>Office</dt><dd>${esc(site.office.street)}, ${esc(site.office.city)} ${pc(site.office.postcode)}</dd></div>
    <div><dt>Registered office</dt><dd>${pc(site.registeredOffice)}</dd></div>
    <div><dt>Office hours</dt><dd>${esc(site.office.hours)}</dd></div>
  </dl>
  <h2>Services</h2>
  <ul class="svc">
    ${services.map((s) => `<li><span class="n">${esc(s.name)}</span><span>${esc(s.short)}<span class="for">Good for: ${esc(s.goodFor.join(", ").toLowerCase())}</span></span></li>`).join("\n    ")}
  </ul>
  <footer class="foot"><span>${esc(site.legalName)} · Company profile · ${esc(month)}</span><span>${mono("1")} of ${mono("2")}</span></footer>
</section>
<section class="page">
  <div class="cols block" style="margin-top: 14mm">
    <div>
      <h2>Standards</h2>
      <ul class="rows">
        <li><b>SIA licensed</b>Every officer holds a Security Industry Authority licence for their role. Every badge can be checked on the SIA's public register.</li>
        <li><b>Vetted to BS 7858:2019</b>The British Standard for screening security staff. Before anyone works a shift, we check:
          <ul class="checks"><li>their identity and their right to work in the UK</li><li>five years of employment and education history, with any gaps explained</li><li>their criminal record</li><li>their credit history</li></ul></li>
        <li><b>Insured</b>Insurance certificates are sent with every quote.</li>
        <li><b>In writing</b>Every booking is covered by a written agreement: the service, the price, the insurance and the cancellation terms.</li>
      </ul>
    </div>
    <div>
      <h2>Every booking</h2>
      <ul class="rows">
        <li><b>Before the shift</b>The name and SIA licence number of every officer, by email, and a named supervisor to call.</li>
        <li><b>During the shift</b>One supervisor you can reach, on site or by phone, all night.</li>
        <li><b>After the shift</b>A written report the next morning, every incident logged with the time.</li>
        <li><b>If something goes wrong</b>Tell us straight away, any hour. A manager reads the report, talks to the officers and comes back to you.</li>
      </ul>
      <div class="block">
        <h2>Where we work</h2>
        <ul class="rows areas">
          ${reach.points.map((p) => `<li><span>${esc(p.name)}</span><span>${mono(p.miles)} miles</span></li>`).join("\n          ")}
        </ul>
        <p style="margin-top: 2mm; color: #5E5A52; font-size: 8.5pt">Straight-line distance from our office on Cheetham Hill Road. Further afield, call and we will tell you straight away if we can cover it.</p>
      </div>
    </div>
  </div>
  <div class="block">
    <h2>Booking</h2>
    <p style="max-width: 160mm">${esc(site.notice)} ${esc(site.replyPromise)} Contracts can be short-notice cover, rolling monthly agreements or long-term, all set out in writing.</p>
  </div>
  <div class="call">
    <div><p class="tel">${esc(site.phone)}</p><p style="margin-top: 3mm"><b>Answered 24 hours, every day.</b> For a quote, send the site, the dates and the hours to ${esc(site.email)}.</p></div>
    <svg viewBox="0 0 860.23 627.06" aria-hidden="true"><use href="#ss-stacked"/></svg>
  </div>
  <footer class="foot"><span>${esc(site.legalName)}. Registered in England and Wales, company number ${mono(site.companyNumber)}. Registered office: ${pc(site.registeredOffice)}.</span><span>${mono("2")} of ${mono("2")}</span></footer>
</section>
</body></html>`;

const outDir = join(ROOT, "src/assets/docs");
mkdirSync(outDir, { recursive: true });
const tmp = join(tmpdir(), "spike-profile.html");
writeFileSync(tmp, html);
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto("file://" + tmp, { waitUntil: "load" });
await page.evaluate(async () => { await document.fonts.load('800 20px Archivo'); await document.fonts.load('700 20px "Martian Mono"'); await document.fonts.ready; });
const out = join(outDir, "spike-security-company-profile.pdf");
// tagged, so screen readers can follow it, with the headings as bookmarks
await page.pdf({ path: out, format: "A4", printBackground: true, preferCSSPageSize: true, tagged: true, outline: true });
await browser.close();
unlinkSync(tmp);
console.log("Wrote", out.replace(ROOT, ""));
