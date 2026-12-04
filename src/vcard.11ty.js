// "Save our number": a contact card (vCard 3.0, the version every phone reads) built from site.json,
// so it never disagrees with the site. On an iPhone it opens as a contact ready to add; Android
// downloads it to open in Contacts. The photo is the shield icon.
import { readFileSync } from "node:fs";

// text values escape backslashes, commas, semicolons and line breaks (RFC 2426, 4)
const esc = (v) => String(v).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");

// lines over 75 octets fold onto the next, which starts with a space (RFC 2425, 5.8.1)
function fold(line) {
  const out = [];
  let cur = "";
  let size = 0;
  for (const ch of line) {
    const b = Buffer.byteLength(ch, "utf8");
    if (size + b > 75) { out.push(cur); cur = " "; size = 1; }
    cur += ch;
    size += b;
  }
  out.push(cur);
  return out.join("\r\n");
}

export default class {
  data() {
    return { permalink: "/spike-security.vcf", eleventyExcludeFromCollections: true, layout: false };
  }

  render({ site }) {
    const o = site.office;
    const photo = readFileSync(new URL("./assets/icons/apple-touch-icon.png", import.meta.url)).toString("base64");
    const lines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${esc(site.name)};;;;`,
      `FN:${esc(site.name)}`,
      `ORG:${esc(site.name)}`,
      "X-ABShowAs:COMPANY",
      `TEL;TYPE=WORK,VOICE,PREF:${site.phoneE164}`,
      `EMAIL;TYPE=INTERNET,WORK,PREF:${site.email}`,
      `item1.EMAIL;TYPE=INTERNET:${site.careersEmail}`,
      "item1.X-ABLabel:Jobs",
      `ADR;TYPE=WORK:;;${esc(o.street)};${esc(o.city)};Greater Manchester;${esc(o.postcode)};United Kingdom`,
      `URL;TYPE=WORK:${site.url}/`,
      `NOTE:${esc(`Phone answered ${site.operations}. ${site.descriptor}. ${site.legalName}, company number ${site.companyNumber}.`)}`,
      `PHOTO;ENCODING=b;TYPE=PNG:${photo}`,
      "END:VCARD",
    ];
    return lines.map(fold).join("\r\n") + "\r\n";
  }
}
