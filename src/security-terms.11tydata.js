// The glossary's structured data: a DefinedTermSet of every term (lib/jsonld.mjs), from the same data as
// the page (src/_data/securityTerms.js).
import gl from "./_data/securityTerms.js";

export default {
  glossary: {
    name: "Security terms, explained",
    checked: gl.checked,
    terms: gl.groups.flatMap((g) => g.terms.map((t) => ({ id: t.id, name: t.name, also: t.also || [], html: t.html }))),
    sources: gl.sources,
  },
};
