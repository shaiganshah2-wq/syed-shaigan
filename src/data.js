// All site copy lives here, so text can change without touching layout code.
// Fields marked TODO are waiting on Syed's answers; nothing here is invented as fact.

export const profile = {
  name: 'Syed Shaigan',
  mark: 'ss_',
  role: 'Senior Product Designer',
  location: 'Islamabad, PK · Remote, any time zone',
  email: 'shaigan.shah2@gmail.com',
  linkedin: 'https://www.linkedin.com/in/syedshaigan-b07808182',
  dribbble: 'https://dribbble.com/shaigan',
  years: 6,
  headline: ['Useful beats pretty', 'I do', 'both'],
  intro: [
    'I’m Syed. I design web and mobile products',
    'that look good and work better.',
    '6+ years, end to end: research to handoff.',
  ],
};

export const habitat = ['UI / UX', 'PRODUCT DESIGN', 'SALES FUNNELS', 'LANDING PAGES', 'A/B TESTING', 'SEO', 'AEO', 'AIO', 'WCAG ACCESSIBILITY', 'DESIGN SYSTEMS'];

export const thesis = {
  eyebrow: 'THE THESIS',
  title: ['Less decoration', 'More decisions'],
  body: 'A beautiful page that nobody acts on is an expensive poster. Every screen I design has a job: make the next step obvious, remove the doubt, and earn the click. Then we test it, because opinions are free and conversion isn’t.',
};

// Mint statement section (layout follows tms.zip's; the words are Syed's own).
export const orchestrator = {
  title: 'I direct the machines',
  sub: 'Machine speed. Designer judgment.',
  body: 'I use Claude and other AI tools to research faster, explore more directions and prototype in hours instead of weeks. Then I decide what survives, sharpen it in Figma and hand developers specs they can build from. More output. The same person answers for every pixel.',
  invite: 'MOVE AROUND. STIR THE FIELD.',
};

// How client projects run, onboarding to delivery. Method only: no client names or numbers.
export const process = {
  eyebrow: 'HOW I RUN CLIENT PROJECTS',
  title: ['Kickoff to launch', 'No dropped balls'],
  lead: 'Design is half the job. The other half is keeping the client informed and the project on time: the right questions up front, one source of truth, and no surprises at launch.',
  steps: [
    ['Kickoff', 'A discovery call on goals, audience and what success looks like. I ask the awkward questions now, not in week three.', 'One-page brief, signed off'],
    ['Content & access', 'Copy, brand assets, logins and examples gathered on one checklist. I chase what’s missing so the timeline doesn’t slip.', 'Shared content checklist'],
    ['Concepts', 'AI tools like Claude help me research and explore fast. Then I narrow it to wireframes and two or three visual routes in Figma.', 'Clickable Figma concepts'],
    ['Feedback rounds', 'Feedback is gathered into one place, with a deadline for each round. Every change is logged, so nobody argues about what was agreed.', 'Revision log, one version of truth'],
    ['Dev handoff', 'Specs, components and states the developers can build from. I stay in the build channel to answer questions the same day.', 'Dev-ready Figma file'],
    ['Launch & after', 'QA on real phones and browsers, then launch. Afterwards we pick the next thing to test, so the work keeps earning.', 'QA checklist, next-test list'],
  ],
};

// SEO, AEO and AIO: method only. No metrics until Syed supplies real ones.
export const search = {
  eyebrow: 'SEO · AEO · AIO',
  title: ['Built to be found', 'and cited by AI'],
  lead: 'People find answers in three places now: search results, answer boxes and AI assistants. I design pages that show up in all three.',
  // The three surfaces, shown as small mock screens. Example domain on purpose: illustrative, not a client result.
  query: 'how to convert heic to jpg',
  domain: 'yoursite.com',
  surfaces: [
    { id: 'seo', tab: 'SEO', name: 'Search engine optimisation', where: 'Google & Bing results', goal: 'Rank on page one for what people search.' },
    { id: 'aeo', tab: 'AEO', name: 'Answer engine optimisation', where: 'Featured snippets, “People also ask”, voice', goal: 'Be the answer Google shows above the links.' },
    { id: 'aio', tab: 'AIO', name: 'AI optimisation', where: 'ChatGPT, Perplexity, Gemini, AI Overviews', goal: 'Be the source an AI assistant cites.' },
  ],
  // Four short points per surface; the list beside the switcher follows the active tab.
  points: {
    seo: [
      ['Intent before layout', 'Search intent mapped before the first wireframe.'],
      ['Structure crawlers trust', 'One H1, clean headings, internal links.'],
      ['Speed by design', 'Image sizes and layout shift decided in Figma.'],
      ['Templates that scale', 'One tested template, hundreds of ranking pages.'],
    ],
    aeo: [
      ['Answer first', 'A direct 40 to 60 word answer under every question.'],
      ['Real questions', 'Headings taken from what people actually search.'],
      ['Schema underneath', 'FAQPage, HowTo and Organization markup.'],
      ['Lists and tables', 'Formatted the way answer boxes lift them.'],
    ],
    aio: [
      ['Be the source', 'Original data and definitions models can’t find elsewhere.'],
      ['Readable by AI crawlers', 'Plain HTML, AI bots allowed where it makes sense.'],
      ['Entities, spelled out', 'Brand and product named the same way everywhere.'],
      ['Copy built to be quoted', 'Short, self-contained paragraphs with real numbers.'],
    ],
  },
};

// UGC: short-form ads made for FlowlyOS. Views are the public Instagram counts (Dec 2026).
export const ugc = {
  eyebrow: 'UGC CREATOR',
  title: ['Thumb-stopping', 'on purpose'],
  lead: 'Short-form UGC ads I made for FlowlyOS, a quiz-funnel tool for coaches. Native to the feed, built around one hook, one problem and one ask.',
  profile: 'https://www.instagram.com/flowlyos/',
  videos: [
    { id: 'coach', hook: 'Wanna be a coach?', views: '105K', length: '0:37', url: 'https://www.instagram.com/flowlyos/reel/DfO2OjPst0r/' },
    { id: 'busywork', hook: 'More clients. Less busywork.', views: '24.2K', length: '0:53', url: 'https://www.instagram.com/flowlyos/reel/DeQvoSQtuu1/' },
  ],
  method: [
    ['Hook in one second', 'The first line names the viewer’s problem before the thumb moves on.'],
    ['Native, not polished', 'Phone framing, real rooms, real voices. It should look like a post, not an ad.'],
    ['Captions burned in', 'Most people watch on mute, so every line works as text on screen.'],
    ['One clear ask', 'Each video ends on a single next step: the quiz, the waitlist or the link in bio.'],
  ],
};

// Live work. role/year/client: TODO from Syed. `kind` describes the product, not his role.
export const work = [
  { id: 'webphase', name: 'WebPhase', url: 'https://webphase.net/', domain: 'webphase.net', kind: 'Agency website', tags: ['Web', 'Brand'], role: null, year: null },
  { id: 'flowlyos', name: 'FlowlyOS', url: 'https://www.flowlyos.com/', domain: 'flowlyos.com', kind: 'SaaS · quiz-funnel builder', tags: ['SaaS', 'Funnels'], role: null, year: null },
  { id: 'marisapeer', name: 'Marisa Peer', url: 'https://marisapeer.com/', domain: 'marisapeer.com', kind: 'Therapy training & courses', tags: ['Funnels', 'Courses'], role: null, year: null },
  { id: 'sukoon', name: 'Sukoon', url: 'https://www.sukoon.com/', domain: 'sukoon.com', kind: 'Takaful insurance platform', tags: ['Fintech', 'Insurance'], role: null, year: null },
  { id: 'aila', name: 'AILA', url: 'https://www.aila.sa/', domain: 'aila.sa', kind: 'AI education platform', tags: ['EdTech', 'AI'], role: null, year: null },
  { id: 'agileloop', name: 'Agile Loop', url: 'https://agileloop.ai/', domain: 'agileloop.ai', kind: 'Enterprise software studio', tags: ['B2B', 'AI'], role: null, year: null },
  { id: 'motoark', name: 'MotoArk', url: 'https://www.motoark.com/en', domain: 'motoark.com', kind: 'Car-parts marketplace', tags: ['E-commerce', 'Marketplace'], role: null, year: null },
  { id: 'tripshaveclub', name: 'Trip Shave Club', url: 'https://tripshaveclub.com/', domain: 'tripshaveclub.com', kind: 'DTC subscription store', tags: ['E-commerce', 'DTC'], role: null, year: null },
  { id: 'snapcalculations', name: 'SnapCalculations', url: 'https://snapcalculations.com/', domain: 'snapcalculations.com', kind: 'Calculator tools site', tags: ['SEO', 'Tools'], role: null, year: null },
  { id: 'convertfreeimage', name: 'ConvertFreeImage', url: 'https://convertfreeimage.com/', domain: 'convertfreeimage.com', kind: 'Image converter tools', tags: ['SEO', 'Tools'], role: null, year: null },
  { id: 'getworldinfo', name: 'GetWorldInfo', url: 'https://getworldinfo.com/', domain: 'getworldinfo.com', kind: 'Editorial content site', tags: ['SEO', 'Content'], role: null, year: null },
];

// Self-initiated UX case studies (from Dribbble).
export const concepts = [
  {
    id: 'spotify', name: 'Spotify · Spotifinder', href: 'https://dribbble.com/shots/21929014-Spotify-Music-Identify-Feature',
    line: 'Song identification inside Spotify, so nobody has to open another app.',
    facts: ['49 survey responses', '5 interviews', '79% wanted lyric search', '2 weeks'],
  },
  {
    id: 'olx', name: 'OLX · Buyer journey', href: 'https://dribbble.com/shots/21907809-OLX-UX-Case-Study',
    line: 'A cleaner path from search to purchase, with more trust in sellers.',
    facts: ['Competitor audit: eBay, FB Marketplace', 'App Store review mining', 'New home + listing flows'],
  },
];
