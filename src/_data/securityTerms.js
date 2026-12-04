// The security terms glossary (/security-terms): the words buyers meet, each checked against the source it
// links to, shared with the page's structured data (a DefinedTermSet) so the two never disagree.
// When a source changes, update the term, re-read the page against its sources, and move `checked` to that
// day; the release check warns once six months pass without a re-check.
// `also`: other names, shown with the term. `keys`: extra words the page's search box matches but never shows.
// `html`: the definition (links to other terms use #id). `src`: where it was checked.
import ml from "./martynsLaw.js";

const s = (name, by, url) => ({ name, by, url });
const SIA_NEED = s("Find out if you need an SIA licence", "SIA", "https://www.gov.uk/guidance/find-out-if-you-need-an-sia-licence");
const SIA_RULES = s("The SIA licence conditions", "SIA", "https://www.gov.uk/guidance/learn-about-the-sia-licence-conditions-you-must-follow");
const SIA_TRAINING = s("Check what training you need for an SIA licence", "SIA", "https://www.gov.uk/guidance/check-what-training-you-need-to-get-an-sia-licence");
const SIA_APPLY = s("Apply for an SIA licence", "SIA", "https://www.gov.uk/guidance/apply-for-an-sia-licence");
const SIA_CHECK = s("Check security staff have a licence to work", "GOV.UK", "https://www.gov.uk/check-a-private-security-licence");
const SIA_ORG = s("Security Industry Authority", "GOV.UK", "https://www.gov.uk/government/organisations/security-industry-authority");
const SIA_ACS = s("Learn about the Approved Contractor Scheme", "SIA", "https://www.gov.uk/guidance/learn-about-our-approved-contractor-scheme");
const SIA_ACS_PICK = s("Choosing an SIA approved contractor", "SIA", "https://www.gov.uk/guidance/choosing-an-sia-approved-contractor");
const SIA_EVENTS = s("Events guidance for suppliers of security", "SIA", "https://www.gov.uk/government/publications/security-at-events/events-guidance-for-suppliers-of-security-web-version");
const SIA_SEARCH = s("Door supervisors and bag searches", "SIA", "https://www.gov.uk/government/publications/the-rules-around-sia-door-supervisors-conducting-bag-searches/the-rules-around-sia-door-supervisors-conducting-bag-searches");
const SIA_CT = s("Training and advice on counter-terrorism", "SIA", "https://www.gov.uk/guidance/getting-training-and-advice-on-counter-terrorism");
const HO_CCTV = s("Licensing contractors and in-house CCTV operators", "Home Office", "https://www.gov.uk/government/consultations/licensing-of-contractors-who-carry-out-security-services-and-in-house-cctv-operators");
const HO_RTW = s("Checking a job applicant’s right to work", "GOV.UK", "https://www.gov.uk/check-job-applicant-right-to-work");
const HO_ALCOHOL = s("Guidance on mandatory licensing conditions", "Home Office", "https://www.gov.uk/government/publications/guidance-on-mandatory-licensing-conditions");
const LA_21 = s("Licensing Act 2003, section 21", "legislation.gov.uk", "https://www.legislation.gov.uk/ukpga/2003/17/section/21");
const BSI = s("BS 7858:2019", "BSI", "https://knowledge.bsigroup.com/products/screening-of-individuals-working-in-a-secure-environment-code-of-practice");
const ACT_2025 = s(ml.act.name, "legislation.gov.uk", ml.act.url);
const ML_GUIDE = s("Martyn’s Law statutory guidance", "Home Office", ml.sources.find((x) => x.name === "Statutory guidance").url);
const GSR = s("Guide Shelter Report", "ProtectUK", "https://www.protectuk.police.uk/gsr");
const RHT = s("Run Hide Tell", "Counter Terrorism Policing", "https://www.counterterrorism.police.uk/runhidetell/");

const groups = [
  {
    id: "licences",
    title: "Licences and the SIA.",
    nav: "Licences and the SIA",
    lede: "Who needs a licence, which one, and how to check it.",
    terms: [
      {
        id: "sia", name: "SIA", also: ["Security Industry Authority"], keys: ["regulator"],
        html: "<p>The Security Industry Authority, the regulator of the UK’s private security industry. It licenses the people who do security work, runs the voluntary <a class=\"link\" href=\"#approved-contractor-scheme\">Approved Contractor Scheme</a> for companies, and will regulate <a class=\"link\" href=\"#martyns-law\">Martyn’s Law</a> once its duties start.</p>",
        src: [SIA_ORG],
      },
      {
        id: "sia-licence", name: "SIA licence", also: ["Front line licence"], keys: ["badge"],
        html: "<p>The licence a person needs to do security work that is supplied under a contract, such as guarding, door supervision or CCTV monitoring. Each licence belongs to one person and lasts three years. To get one, they pass identity and criminal record checks and, for most licences, a <a class=\"link\" href=\"#licence-linked-qualification\">training qualification</a>.</p><p>Most licences are a photocard the officer must wear where it can be seen while working. Paying someone to work in security without the right licence can lead to a fine or prison.</p>",
        src: [SIA_NEED, SIA_APPLY, SIA_CHECK],
      },
      {
        id: "licence-register", name: "Licence register", also: ["Register of licence holders"], keys: ["check a licence", "licence number"],
        html: "<p>The SIA’s public list of licence holders. Search it with an officer’s 16-digit licence number, or their surname and other details, to see the type of licence they hold and when it expires. We send you the name and licence number of every officer before each shift, so you can check them yourself.</p>",
        src: [SIA_CHECK],
        link: { text: "Search the SIA register", site: "siaRegister" },
      },
      {
        id: "door-supervisor", name: "Door supervisor", also: ["Door staff"], keys: ["bouncer", "doorman", "door security"],
        html: "<p>An officer licensed to guard licensed premises (venues licensed to sell alcohol to drink there, or to put on regulated entertainment such as live music) while they are open. They decide who comes in, keep order and deal with trouble.</p><p>Unlike most security roles, door supervision needs an SIA licence even when the venue employs its own door staff. The licence also covers security guarding. See our <a class=\"link\" href=\"/door-supervisors\">door supervisors</a>.</p>",
        src: [SIA_NEED],
      },
      {
        id: "security-officer", name: "Security officer", also: ["Security guard"], keys: ["guard", "guarding"],
        html: "<p>An officer licensed to guard premises or property against damage, theft, unauthorised access or disorderly behaviour: on a reception desk, at a gate, or on patrol around a building or site. The SIA calls this licence a security guard licence.</p><p>Staff a business employs to guard its own premises do not usually need a licence. Officers supplied by a security company do.</p>",
        src: [SIA_NEED],
      },
      {
        id: "cctv-operator", name: "CCTV operator", also: ["Public space surveillance"], keys: ["camera", "cameras", "pss", "control room"],
        html: "<p>Someone who uses cameras to identify people or watch what they do, to guard a site against disorder or damage, or people against harm. Doing it for a client needs a public space surveillance (CCTV) licence.</p><p>Operators employed directly by the site do not need one at present. After the Manchester Arena Inquiry, the Home Office consulted on licensing them, and security businesses, too. When we last checked, no decision had been published.</p>",
        src: [SIA_NEED, HO_CCTV],
      },
      {
        id: "keyholding", name: "Keyholding", also: ["Key holding"], keys: ["key holder", "keyholder", "keys"],
        html: "<p>Holding a client’s keys under contract, so an officer, not the owner, can get in to open up, lock up or answer an alarm. It needs an SIA licence: a key holding licence, or any front line licence, such as a door supervisor or security guard licence.</p><p>If the key holder also checks and secures the site when they attend, that is guarding, which needs a guarding licence. See our <a class=\"link\" href=\"/mobile-patrols\">mobile patrols and keyholding</a>.</p>",
        src: [SIA_NEED, SIA_TRAINING],
      },
      {
        id: "close-protection", name: "Close protection", keys: ["bodyguard", "cp"],
        html: "<p>Guarding a person against assault or injury, often called bodyguarding. It needs a close protection licence, which also covers door supervision and security guarding.</p>",
        src: [SIA_NEED],
      },
      {
        id: "manned-guarding", name: "Manned guarding", keys: ["guarding", "cash in transit"],
        html: "<p>The SIA’s umbrella term for licensed guarding work: cash and valuables in transit, close protection, door supervision, public space surveillance (CCTV) and security guarding. In everyday use it often just means an officer stationed at a site, also called <a class=\"link\" href=\"#static-guarding\">static guarding</a>.</p>",
        src: [SIA_NEED],
      },
      {
        id: "approved-contractor-scheme", name: "Approved Contractor Scheme", also: ["ACS"], keys: ["approved contractor", "accreditation"],
        html: "<p>The SIA’s voluntary quality scheme for security companies, separate from the licences it gives people. Approved companies are assessed every year against a standard covering 78 areas of the business, from staff training to finances and health and safety.</p><p>Approval is given for particular activities, such as door supervision, not for a company as a whole. Anyone can check a company on the SIA’s register of approved contractors.</p>",
        src: [SIA_ACS, SIA_ACS_PICK],
        link: { text: "Search the register of approved contractors", url: "https://www.services.sia.homeoffice.gov.uk/Pages/acs-roac.aspx" },
      },
    ],
  },
  {
    id: "vetting",
    title: "Vetting and training.",
    nav: "Vetting and training",
    lede: "What an officer goes through before their first shift.",
    terms: [
      {
        id: "bs-7858", name: "BS 7858", also: ["Vetting", "Security screening"], keys: ["background check", "screening", "bs7858"],
        html: "<p>The British Standard code of practice for screening people before they work in a secure environment, security included. It sets out checks on a person’s identity, right to work, career history, criminal record and finances, so an employer can be confident they can be trusted. The current edition is BS 7858:2019.</p><p>Companies in the SIA’s <a class=\"link\" href=\"#approved-contractor-scheme\">Approved Contractor Scheme</a> must show they follow it. <a class=\"link\" href=\"/how-we-work\">How we work</a> lists what we check.</p>",
        src: [BSI],
      },
      {
        id: "right-to-work", name: "Right to work check", keys: ["share code", "visa", "passport"],
        html: "<p>An employer’s legal duty to check that someone is allowed to work in the UK before employing them, from their original documents, an online share code or an identity service provider. The SIA also checks right to work before it grants a licence.</p>",
        src: [HO_RTW, SIA_APPLY],
      },
      {
        id: "licence-linked-qualification", name: "Licence-linked qualification", keys: ["training", "course", "first aid", "refresher", "conflict"],
        html: "<p>The training course a person must pass before applying for a front line SIA licence, other than key holding. Door supervisor, security guard and close protection candidates must hold a first aid qualification before the course starts, and the courses include a section on terror threats.</p><p>To renew one of those three licences, an officer also needs a refresher qualification.</p>",
        src: [SIA_TRAINING, SIA_CT],
      },
      {
        id: "act", name: "ACT e-learning", also: ["Action Counters Terrorism"], keys: ["act awareness", "act security", "counter-terrorism", "counter terrorism", "e-learning"],
        html: "<p>Free counter-terrorism courses from the National Counter Terrorism Security Office, taken online through ProtectUK. ACT Awareness takes about 45 minutes; ACT Security, written for front line security officers, about 75. Together they cover the terror threat section of SIA licence training.</p>",
        src: [SIA_CT],
      },
    ],
  },
  {
    id: "roles",
    title: "Who does what.",
    nav: "Who does what",
    lede: "The services you can buy, and the people who do them.",
    terms: [
      {
        id: "static-guarding", name: "Static guarding", also: ["Static officer"], keys: ["guard", "on site"],
        html: "<p>An officer based at one site for set hours, on a reception, at a gate or on a shop floor, rather than a <a class=\"link\" href=\"#mobile-patrol\">mobile patrol</a> that visits. It suits sites that need someone there all the time.</p>",
      },
      {
        id: "mobile-patrol", name: "Mobile patrol", keys: ["patrol", "patrols", "visits", "van"],
        html: "<p>An officer in a vehicle who visits one site or several, at set or unannounced times, to check doors, windows, gates and fences, and logs each visit. It usually costs less than an officer on site, and suits sites that need checking rather than someone there all the time. See our <a class=\"link\" href=\"/mobile-patrols\">mobile patrols</a>.</p>",
      },
      {
        id: "alarm-response", name: "Alarm response", keys: ["alarm", "intruder alarm", "call-out", "callout"],
        html: "<p>Sending an officer when an intruder alarm goes off, to check the site, secure it and report what they found. It usually goes with <a class=\"link\" href=\"#keyholding\">keyholding</a>, so the officer can get in.</p>",
      },
      {
        id: "remote-monitoring", name: "Remote CCTV monitoring", also: ["Remote monitoring"], keys: ["cctv", "camera", "cameras"],
        html: "<p>Watching a site’s cameras live from somewhere else, during the hours the client chooses, and sending help, such as a patrol officer or the police, when something happens. The people watching need the right licence: see <a class=\"link\" href=\"#cctv-operator\">CCTV operator</a>, and our <a class=\"link\" href=\"/cctv-monitoring\">CCTV monitoring</a>.</p>",
      },
      {
        id: "store-detective", name: "Store detective", also: ["Plain-clothes officer"], keys: ["shoplifting", "retail", "covert", "theft"],
        html: "<p>A plain-clothes officer who watches for theft in a shop. Because the work is covert, store detectives do not have to wear their SIA licence where it can be seen, but they must carry it and show it when asked. See our <a class=\"link\" href=\"/retail-security\">retail security</a>.</p>",
        src: [SIA_RULES],
      },
      {
        id: "steward", name: "Steward", also: ["Event steward"], keys: ["events", "festival", "marshal"],
        html: "<p>Event staff who direct people to seats, toilets and first aid, check tickets, keep exits clear and help with evacuation. Stewarding does not need an SIA licence.</p><p>Searching people, deciding who is fit to come in, refusing entry or dealing with trouble in a crowd does, whatever the job is called. See our <a class=\"link\" href=\"/event-security\">event security</a>.</p>",
        src: [SIA_EVENTS, SIA_NEED],
      },
    ],
  },
  {
    id: "site",
    title: "On site.",
    nav: "On site",
    lede: "The rules and paperwork that shape a shift.",
    terms: [
      {
        id: "assignment-instructions", name: "Assignment instructions", also: ["Site instructions"], keys: ["ais", "post orders", "procedures"],
        html: "<p>The written instructions for a site: the duties, patrol times, how to search, who to call and what to do in an emergency. We brief every officer on them before their first shift.</p>",
        src: [SIA_SEARCH],
      },
      {
        id: "search-on-entry", name: "Search on entry", also: ["Conditions of entry"], keys: ["bag search", "searching", "wand", "screening", "pat down"],
        html: "<p>Checking people and their bags as they arrive, by hand or with a wand or arch. A search needs the person’s permission; venues make it a condition of entry, so someone who refuses can be turned away.</p><p>At events and licensed venues, searching to keep out banned items is work that needs an SIA licence.</p>",
        src: [SIA_SEARCH, SIA_EVENTS],
      },
      {
        id: "incident-report", name: "Incident report", keys: ["report", "accident", "record", "insurer"],
        html: "<p>A written account of something that happened on site: what, when and where, who was involved, what the officer did and who was told. It is the record the police or your insurer may ask for.</p>",
      },
      {
        id: "shift-report", name: "Shift report", keys: ["report", "end of shift", "daily report"],
        html: "<p>A written summary of a shift: who worked, the hours, the patrols and checks made, and every incident, logged with the time. We send ours the next morning; <a class=\"link\" href=\"/how-we-work\">How we work</a> shows a sample.</p>",
      },
      {
        id: "licence-condition", name: "Door supervisor condition", also: ["Premises licence condition"], keys: ["licensing", "premises licence", "pub", "club", "bar"],
        html: "<p>A condition on a venue’s premises licence that requires door supervisors at set times, such as two on the door from 9pm on Fridays and Saturdays. In England and Wales, the law then requires each of them to hold an SIA licence. The conditions are written on the licence itself, so check yours before you book.</p>",
        src: [LA_21],
      },
      {
        id: "challenge-25", name: "Challenge 25", also: ["Age verification policy"], keys: ["challenge 21", "id", "proof of age", "age check", "alcohol"],
        html: "<p>A policy of asking anyone who looks under 25 for photo ID before they are served alcohol. In England and Wales, every venue that sells alcohol must have an age verification policy that at least covers anyone who looks under 18; Challenge 25 is a common way of going further. Many venues check ID at the door too.</p>",
        src: [HO_ALCOHOL],
      },
    ],
  },
  {
    id: "attacks",
    title: "Preparing for an attack.",
    nav: "Preparing for an attack",
    lede: "Martyn’s Law, and what staff do if the worst happens.",
    terms: [
      {
        id: "martyns-law", name: "Martyn’s Law", also: [ml.act.name], keys: ["protect duty", "terrorism", "martyns law"],
        html: "<p>The common name for the Terrorism (Protection of Premises) Act 2025, after Martyn Hett, one of the 22 people killed at Manchester Arena in 2017. It requires venues and events where 200 or more people can be expected at once to prepare for a terrorist attack. Its duties had not started when we last checked. Read our <a class=\"link\" href=\"/martyns-law\">plain guide to Martyn’s Law</a>.</p>",
        src: [ACT_2025, ML_GUIDE],
      },
      {
        id: "standard-tier", name: "Standard tier", keys: ["200", "martyns law"],
        html: "<p>Under Martyn’s Law, premises where 200 to 799 people can be expected at once. They must tell the SIA who is responsible, and have procedures that staff know how to follow in an attack: <a class=\"link\" href=\"#evacuation\">evacuation</a>, <a class=\"link\" href=\"#invacuation\">invacuation</a>, <a class=\"link\" href=\"#lockdown\">lockdown</a> and communication. Places of worship, childcare settings, schools and further education colleges stay in the standard tier at any size.</p>",
        src: [ML_GUIDE],
      },
      {
        id: "enhanced-tier", name: "Enhanced tier", keys: ["800", "martyns law"],
        html: "<p>Under Martyn’s Law, premises where 800 or more people can be expected at once, and <a class=\"link\" href=\"#qualifying-event\">qualifying events</a>. On top of the standard tier duties, they must put in place protective measures, so far as reasonably practicable, send the SIA a written compliance document and, for organisations, name a senior individual.</p>",
        src: [ML_GUIDE],
      },
      {
        id: "qualifying-event", name: "Qualifying event", keys: ["event", "events", "martyns law"],
        html: "<p>Under Martyn’s Law, an event that is open to the public, checks people on entry (by ticket, pass, payment or membership) and can expect 800 or more people at once. It has the enhanced tier duties, unless it is held at an enhanced tier venue, whose duty covers it. Events at places of worship, schools, colleges and childcare settings do not qualify.</p>",
        src: [ML_GUIDE],
      },
      {
        id: "responsible-person", name: "Responsible person", keys: ["duty holder", "martyns law"],
        html: "<p>Under Martyn’s Law, whoever controls the premises for its listed use, or the premises for an event. The Act decides who it is. They can hand tasks to others, such as a security company, but not the legal responsibility.</p>",
        src: [ML_GUIDE],
      },
      {
        id: "evacuation", name: "Evacuation", keys: ["evacuate", "exit"],
        html: "<p>Guiding people out of a building or site, through the exits, to a place of safety.</p>",
        src: [GSR],
      },
      {
        id: "invacuation", name: "Invacuation", keys: ["shelter", "shelter in place"],
        html: "<p>Moving people to a safer place inside a building, such as a protected space away from windows and outside walls, when going outside would be more dangerous.</p>",
        src: [GSR],
      },
      {
        id: "lockdown", name: "Lockdown", keys: ["lock down", "lock"],
        html: "<p>Locking doors and other barriers to stop a threat getting into part or all of a building or site, with people kept safely inside.</p>",
        src: [GSR],
      },
      {
        id: "guide-shelter-report", name: "Guide Shelter Report", also: ["GSR"], keys: ["staff", "business", "attack"],
        html: "<p>Counter-terrorism police advice for businesses and their staff if an attack happens: guide people away from danger, shelter them to keep them safe, and report to the police by calling 999. <a class=\"link\" href=\"#run-hide-tell\">Run Hide Tell</a> is the matching advice for the public.</p>",
        src: [GSR],
      },
      {
        id: "run-hide-tell", name: "Run Hide Tell", keys: ["attack", "weapons", "firearms"],
        html: "<p>The UK’s advice to the public in a weapons or terrorist attack: run to a place of safety if you can, hide if you cannot, and tell the police by calling 999 when it is safe to do so.</p>",
        src: [RHT],
      },
    ],
  },
];

// every source, once, in the order first used, for the page's source list and its structured data
const sources = [];
for (const g of groups) for (const t of g.terms) for (const x of t.src || []) if (!sources.some((y) => y.url === x.url)) sources.push(x);

export default {
  // the day the page was last read against its sources (ISO), and when it first went up
  checked: "2026-12-04",
  published: "2026-12-04",
  groups,
  count: groups.reduce((n, g) => n + g.terms.length, 0),
  sources,
};
