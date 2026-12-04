// The Martyn's Law guide's structured data: its questions, and the article and the Act it explains
// (lib/jsonld.mjs), from the same facts as the page.
import ml from "./_data/martynsLaw.js";

export default {
  pageFaqs: ml.faqs,
  guide: {
    headline: "Martyn’s Law, in plain English",
    published: ml.published,
    checked: ml.checked,
    about: { name: ml.act.name, alternateName: "Martyn’s Law", identifier: ml.act.chapter, date: ml.act.assent, url: ml.act.url },
    sources: ml.sources,
  },
};
