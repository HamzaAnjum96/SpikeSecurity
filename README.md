# Spike Security website

The website for Spike Security Limited, www.spikesecurity.co.uk.

- `src/` is the site: Eleventy templates (`.njk`), data (`src/_data/`), CSS, JavaScript, the fonts (Archivo for words, Martian Mono for numbers) and icons. Facts such as the phone number, addresses and reply times live once, in `src/_data/site.json`.
- `branding.html`, `css/branding.css`, `js/branding.js` and `resources/` are the brand guidelines page and its downloads, maintained by `scripts/brand-assets/`.
- `DESIGN.md` is the design system; `PRODUCT.md` describes the users and principles; `docs/site-improvement-plan.md` is the plan for the site.

## Build

```
npm ci
npm run build    # writes _site/
npm run check    # release check on _site/ (run after a build)
npm run serve    # local preview with live reload
```

Pushing to `main` builds the site, runs the release check, and publishes `_site/` to GitHub Pages (`.github/workflows/deploy.yml`).

The release check (`scripts/check.mjs`) reads the built site the way a browser, a search engine and an AI tool would, and stops the deploy if any page would go out broken: a link or `#anchor` that leads nowhere, a missing or garbled title, description or share card (an apostrophe escaped twice shows as `&#39;` in search results), structured data that does not parse or points at nothing, a page missing from the sitemap, HTML left in a Markdown copy, a dead link in `llms.txt`, an image with no `alt`, a repeated `id`, a page without the content security policy or loading something it would block, an expired `security.txt`, or a page over its size budget (compressed: HTML 40 KB, CSS 30 KB, JS 10 KB, fonts 120 KB, 400 KB in all). Warnings (a title over 60 characters, a heading that skips a level) are printed but do not stop it.

## Search engines and AI assistants

Everything here is built from the same data as the pages, so it never disagrees with them.

- **Structured data** (`lib/jsonld.mjs`): every page carries one schema.org graph: the business (company number, phone, hours, address, areas, services), the website, the page, its breadcrumbs, and on service pages the service and its questions and answers.
- **Markdown copies** (`lib/markdown.mjs`, run after each build): every page is also at its own address with `.md` on the end, linked from its `<head>`, and `/llms-full.txt` holds them all in reading order. `/llms.txt` is the short guide for AI tools, with the facts they can rely on.
- **robots.txt** welcomes search engines and AI crawlers by name. **sitemap.xml** lists every page with the date of its last change in git (the deploy fetches full history for this).
- **Contact card**: `/spike-security.vcf` (from `src/vcard.11ty.js`) puts the phone number, emails, office and shield into a phone's contacts in one tap. It is built from `site.json`, so it changes when the facts do. Linked from Contact.
- Also: `/site.webmanifest` (name and icons for a phone's home screen) and `/.well-known/security.txt` (who to tell about a security problem with the site; renew `Expires` before November 2027).

## Accessibility and speed

`/accessibility` is the accessibility statement: the standard (WCAG 2.2 AA), what works, how it was tested, what is not perfect yet and how to report a problem. It says it was last tested on the date in its front matter (`tested`): after a change that could affect it, test again (axe-core on every page at desktop and phone width, a keyboard walk through the main pages, 200% text and 320px width) and update that date.

Pages carry speculation rules: Chrome and Edge start loading a page when someone rests on its link, so it opens at once. Documents, downloads and the brand page are excluded. Other browsers ignore the rules.

## Martyn's Law guide

`/martyns-law` explains the Terrorism (Protection of Premises) Act 2025. Its facts (thresholds, duties, dates, questions, sources) live in `src/_data/martynsLaw.js`, which the page, its structured data and its tier checker (`src/assets/js/martyns-law.js`) all read. Each fact comes from the Act, the Home Office statutory guidance or the factsheets listed in `sources`. When the government sets a start date or updates its guidance, change the file, read the page against the sources again, and move `checked` to that day; the page shows that date, and the release check warns once it is six months old.

## Security terms glossary

`/security-terms` defines 36 terms a buyer meets (SIA licences, BS 7858 vetting, keyholding, the Approved Contractor Scheme, Martyn's Law, invacuation and more) in five groups. The terms live in `src/_data/securityTerms.js`, which the page, its structured data (a `DefinedTermSet`, each term with its own `#id`) and the Markdown copy all read. Each term lists the sources it was checked against, which must be official ones (the SIA and GOV.UK, legislation.gov.uk, BSI, the police). When a source changes, edit the term, read it against the source again and move `checked`; the release check warns once that date is six months old. `src/assets/js/security-terms.js` adds a find box that filters the list as you type and keeps the search in the address (`?q=`); without JavaScript the box is hidden and every term shows. Any page can link straight to a term, such as `/security-terms#keyholding`.

## Company profile

`src/assets/docs/spike-security-company-profile.pdf` is a two-page A4 profile for procurement teams: services, standards and vetting, how every booking works, areas and company details. It is drawn from the same data as the site, and linked from the About and Contact pages. After changing facts, services or areas, run `npm run profile` (needs Playwright, like the link previews).

## Link previews

Each main page has its own 1200 × 630 card for WhatsApp, iMessage, LinkedIn, Facebook, Slack and X, in `src/assets/og/`. Other pages use the home card. The cards are drawn from the built pages' headlines, so after changing a headline run:

```
npm run build && npm run og    # needs Playwright; set PLAYWRIGHT_PATH if Node cannot find it
```

It rewrites the cards, `src/_data/og.json` (alt text and a version that changes with each image, so apps fetch the new one) and the brand pack's link preview. WhatsApp caches previews: to check a change, share a link you have not shared before, such as `https://www.spikesecurity.co.uk/?v=2`.

## Forms

The quote and application forms open the visitor's email app with the message filled in. The forms themselves submit nowhere (`method="dialog"`): a `mailto:` form address makes Chrome treat the form as insecure, which can turn off autofill and costs the page its best-practices score. With JavaScript off, the send button is hidden and a note gives the email address instead.

To receive them without the email app, set `formEndpoint` in `src/_data/site.json` to a form service URL that accepts a POST. The forms then post to it (with or without JavaScript), show sent or failed states, and the service's address is added to the content security policy.

## Security

- **Turn on Enforce HTTPS.** In the repository's Settings, Pages, tick "Enforce HTTPS". Until it is ticked, GitHub also answers plain `http://` addresses, so a visitor following an old link sees "Not secure" in the address bar. `site.js` moves them to `https://` as soon as it runs, but only the setting redirects before the page loads.
- **Content security policy.** Every page carries one in a meta tag (GitHub Pages cannot send security headers): only the site's own files run or load, plus OpenStreetMap tiles once a visitor turns the street map on, and the form service once `formEndpoint` is set (its address is added automatically). To use a script, font, image or service from anywhere else, add its address to the policy in `src/_includes/base.njk` first, or browsers will block it.
- **`/.well-known/security.txt`** tells researchers how to report a problem. Its `Expires` date (in `src/security-txt.njk`) must be renewed before 1 November 2027; the release check warns 60 days ahead and fails once it has passed.
