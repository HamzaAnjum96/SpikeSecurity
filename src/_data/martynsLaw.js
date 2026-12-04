// Martyn's Law (the Terrorism (Protection of Premises) Act 2025): the facts behind /martyns-law, shared
// with its structured data and the tier checker so the three never disagree.
// Every fact here comes from the Act, the Home Office statutory guidance or the Home Office factsheets
// (see `sources`). When the government publishes a start date or changes the guidance, update this file,
// re-read the page against the sources, and move `checked` to that day.
import { readFileSync } from "node:fs";
const site = JSON.parse(readFileSync(new URL("./site.json", import.meta.url)));

const GUIDANCE = "https://www.gov.uk/government/publications/the-terrorism-protection-of-premises-act-2025/terrorism-protection-of-premises-act-2025-statutory-guidance";
const FACTSHEETS = "https://www.gov.uk/government/publications/terrorism-protection-of-premises-act-2025-factsheets";

export default {
  // the day the page was last read against the sources (ISO), and when it first went up
  checked: "2026-12-04",
  published: "2026-12-04",

  act: {
    name: "Terrorism (Protection of Premises) Act 2025",
    chapter: "2025 c. 10",
    assent: "2025-04-03",
    url: "https://www.legislation.gov.uk/ukpga/2025/10/contents",
  },

  // Schedule 1: the uses that can bring premises into scope. `standard`: always standard tier, however
  // many people attend (paras. 4.36 to 4.38). `note`: a caveat the checker shows for that use.
  uses: [
    { id: "shops", name: "Shops", eg: "shops, banks, post offices, showrooms, fuel stations and shopping centres" },
    { id: "food", name: "Food and drink", eg: "bars, pubs, restaurants, cafés and food halls" },
    { id: "leisure", name: "Entertainment and leisure", eg: "nightclubs, theatres, cinemas, concert halls, arenas, gyms and leisure centres" },
    { id: "sports", name: "Sports grounds", eg: "open-air stadiums and grounds with stands for spectators" },
    { id: "culture", name: "Libraries, museums and galleries", eg: "including archives and collections shown outdoors" },
    { id: "halls", name: "Halls", eg: "village halls, community centres, venues for hire and conference centres" },
    { id: "attractions", name: "Visitor attractions", eg: "places of cultural, historic, tourist or educational interest" },
    { id: "hotels", name: "Hotels", eg: "hotels, hostels and holiday parks" },
    { id: "worship", name: "Places of worship", eg: "churches, mosques, synagogues, temples, gurdwaras and cathedrals", standard: true },
    { id: "health", name: "Health care", eg: "hospitals, clinics, and doctors’ and dentists’ surgeries" },
    { id: "stations", name: "Bus and railway stations", eg: "bus, coach, rail and tram stations", note: "Transport premises already covered by other security law are excluded." },
    { id: "aerodromes", name: "Aerodromes", eg: "airports and airfields", note: "Many aerodromes are excluded, such as military ones and those with an aviation security plan in force." },
    { id: "childcare", name: "Childcare", eg: "nurseries, pre-schools and day care", standard: true },
    { id: "schools", name: "Primary and secondary education", eg: "schools for children under 16", standard: true },
    { id: "fe", name: "Further education", eg: "colleges and sixth-form colleges", standard: true },
    { id: "he", name: "Higher education", eg: "universities and the student halls they manage" },
    { id: "public", name: "Public authorities", eg: "council and other public services, such as recycling centres" },
  ],

  // what each tier must do (standard; enhanced tier premises and qualifying events)
  duties: [
    { duty: "Tell the SIA who is responsible", detail: "The notification, kept up to date.", standard: true, enhanced: true },
    { duty: "Procedures staff know how to follow in an attack", detail: "Evacuation, invacuation, lockdown and communication.", standard: true, enhanced: true },
    { duty: "Protective measures, so far as reasonably practicable", detail: "Monitoring; managing how people move in, out and around, including searches and screening; physical safety and security; protecting information.", standard: false, enhanced: true },
    { duty: "A named senior individual", detail: "When the responsible person is an organisation.", standard: false, enhanced: true },
    { duty: "A written compliance document, sent to the SIA", detail: "And each revision within 30 days.", standard: false, enhanced: true },
  ],

  timeline: [
    { date: "2025-04-03", when: "3 April 2025", what: "Royal Assent", text: "The Bill becomes the Terrorism (Protection of Premises) Act 2025. The duties are not in force yet." },
    { date: "2026-04-15", when: "15 April 2026", what: "The government’s guidance", text: "The Home Office publishes its statutory guidance, so venues and organisers can prepare. It was updated on 25 August 2026." },
    { date: "2026-07-14", when: "14 July 2026", what: "Rules for telling the SIA", text: "Regulations setting out how to notify the SIA are laid before Parliament." },
    { date: "2026-12-04", when: "4 December 2026", what: "When we last checked", text: "The government’s Martyn’s Law pages gave no start date. You do not have to comply until regulations bring the duties into force.", now: true },
    { date: "2027-04", when: "April 2027", note: "at the earliest", what: "The duties start", text: "The government expects at least 24 months from Royal Assent. Regulations will set the dates." },
    { date: "", when: "Then", what: "Tell the SIA", text: "Once the duty to notify starts: premises within 3 months, and after that within 28 days of becoming responsible. Events within 14 days of the start, or of first publicising the date if that is later." },
  ],

  faqs: [
    {
      q: "Is Martyn’s Law in force yet?",
      a: "Not yet. The Act became law on 3 April 2025, with at least 24 months for venues and organisers to prepare, and regulations will set the date its duties start. Until then there is no legal requirement to comply, but the government published its guidance early so you can get ready.",
    },
    {
      q: "Does it cover pubs, bars and nightclubs?",
      a: "Yes, if 200 or more people, staff included, can reasonably be expected there at the same time, from time to time. Food and drink, and entertainment and leisure, are both on the Act’s list of uses. Venues where 800 or more can be expected are in the enhanced tier.",
    },
    {
      q: "How do we count the number of people?",
      a: "Use a reasonable method to estimate the most people, staff included, you can expect at the same time, from time to time. Count the busy days, not the average: the government’s example is a shop that usually has under 200 people but passes 200 at the January sales, which puts it in scope. The guidance suggests methods in its supplementary document A.",
    },
    {
      q: "Do we have to hire security staff?",
      a: "No. Nothing in the Act requires you to hire anyone, and the government’s aim is that you can comply without buying specialist services. Standard tier venues need simple procedures and staff who know them. Bigger venues and events may decide that licensed officers are the practical way to search, screen and watch a crowd, but that is your choice.",
    },
    {
      q: "Who is the responsible person?",
      a: "Whoever controls the premises for its listed use, or the premises for the event. The Act decides who it is; it is not a matter of choice. They can hand tasks to others, such as a security company, but not the legal responsibility.",
    },
    {
      q: "What happens if we don’t comply?",
      a: "The Security Industry Authority will regulate the Act, and says it will seek to support, advise and guide. For serious or persistent failures it can issue compliance notices and penalties: up to £10,000 for standard tier premises, and up to £18 million or 5% of worldwide revenue, whichever is higher, for enhanced tier premises and qualifying events. In the most serious cases it can also restrict an enhanced tier venue or a qualifying event.",
    },
    {
      q: "Does it apply in Scotland, Wales and Northern Ireland?",
      a: "Yes. The Act applies across the United Kingdom: England, Wales, Scotland and Northern Ireland.",
    },
    {
      q: "Is a wedding or a staff party covered?",
      a: "Not as an event. Events only qualify when they are open to the public, check entry (a ticket, pass, payment or membership) and expect 800 or more people at once. A private wedding reception or a staff party is not open to the public. If the venue is itself in scope, its own duty still applies.",
    },
  ],

  sources: [
    { name: "Terrorism (Protection of Premises) Act 2025", by: "legislation.gov.uk", url: "https://www.legislation.gov.uk/ukpga/2025/10/contents", note: "The Act as passed." },
    { name: "Statutory guidance", by: "Home Office", url: GUIDANCE, note: "Published 15 April 2026, updated 25 August 2026. The fullest explanation of who is covered and what to do." },
    { name: "Factsheets", by: "Home Office", url: FACTSHEETS, note: "Short versions: scope, standard and enhanced duties, the responsible person, the regulator, and counting people." },
    { name: "All Martyn’s Law publications", by: "GOV.UK", url: "https://www.gov.uk/government/collections/terrorism-protection-of-premises-act-2025", note: "Where updates and the start date will appear." },
    { name: "ProtectUK", by: "National Counter Terrorism Security Office", url: "https://www.protectuk.police.uk/", note: "Free guidance on protective security, named in the government’s guidance." },
  ],

  // the checker links people here to check its answer
  scopePremises: `${FACTSHEETS}/terrorism-protection-of-premises-act-2025-scope-premises`,
  scopeEvents: `${FACTSHEETS}/terrorism-protection-of-premises-act-2025-scope-events`,
  phone: site.phone,
};
