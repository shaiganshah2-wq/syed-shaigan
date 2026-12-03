// Renders the content from data.js into static HTML at build time (see vite.config.js),
// so crawlers and AI answer engines read real content without running JavaScript.
import { profile, habitat, thesis, orchestrator, work, concepts, search, ugc, process } from './data.js';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Decoding text, built like tms.zip: an invisible source keeps the layout and is what
// screen readers read; the output layer scrambles then settles; the sheen layer sweeps
// a highlight across once the text has settled. See decode() in main.js.
export const ascii = text =>
  `<span class="ascii-text" data-ascii><span class="ascii-text-source">${esc(text)}</span><span class="ascii-text-output" aria-hidden="true">${esc(text)}</span><span class="ascii-text-sheen" aria-hidden="true">${esc(text)}</span></span>`;

// Button: decoding label + a glyph that cycles on hover (+ : / * x).
const btn = (href, label, glyph, variant = 'solid', attrs = '') =>
  `<a class="btn btn--${variant}" href="${esc(href)}" aria-label="${esc(label)}" ${attrs}>${ascii(label)}<i class="control-character" aria-hidden="true">${glyph}</i></a>`;

export function renderHero() {
  const [a, b, c] = profile.headline;
  return `
  <p class="eyebrow"><span class="pulse" aria-hidden="true"></span>${ascii(`${profile.role.toUpperCase()} · UI/UX`)}</p>
  <h1 class="hero__title" id="hero-title" aria-label="${esc(`${a}. ${b} ${c}.`)}">
    <span class="line">${ascii(a)}</span>
    <span class="line">${ascii(b)} <span class="accent">${ascii(c)}</span></span>
  </h1>
  <p class="hero__intro">${profile.intro.map(esc).join(' <br>')}</p>
  <div class="hero__cta">
    ${btn('#work', 'See the work', '↓')}
    ${btn('#contact', 'Hire me', '↗', 'ghost')}
  </div>
  <p class="hint" aria-hidden="true">Move your cursor. I’m watching.</p>`;
}

export function renderHabitat() {
  return `
  <p class="eyebrow eyebrow--inline">${ascii('MY NATURAL HABITAT')}</p>
  <ul class="habitat__list" role="list">${habitat.map(h => `<li>${ascii(h)}</li>`).join('')}</ul>`;
}

export function renderThesis() {
  return `
  <p class="eyebrow">${ascii(thesis.eyebrow)}</p>
  <h2 class="display" id="thesis-title" aria-label="${esc(thesis.title.join('. '))}"><span class="line">${ascii(thesis.title[0])}</span><span class="line accent">${ascii(thesis.title[1])}</span></h2>
  <div class="thesis__grid">
    <p class="lead">${esc(thesis.body)}</p>
    <div class="stat"><span class="stat__num" data-count="${profile.years}">0</span><span class="stat__plus">+</span><span class="stat__label">${ascii('YEARS DESIGNING')}<br>${ascii('PRODUCTS THAT SHIP')}</span></div>
  </div>`;
}

// Work: a scroll-driven depth gallery (structure and motion follow tms.zip's "public record").
// Each plane is a real link to the live site; main.js moves the planes in 3D as you scroll.
const countWord = n => ['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'][n] ?? String(n);

export function renderWork() {
  const planes = work.map((w, i) => `
      <div class="depth-plane" data-i="${i}">
        <a class="depth-card" href="${esc(w.url)}" target="_blank" rel="noopener" aria-label="${esc(`${w.name}: ${w.kind}. Opens the live site`)}">
          <span class="work-artwork depth-art">
            <img src="/work/${w.id}-hero.webp" width="1600" height="1000" alt="${esc(w.name)} website on desktop and mobile" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async">
            <span class="work-ascii-layer" aria-hidden="true"></span>
            <span class="depth-corners" aria-hidden="true"><i>+</i><i>+</i><i>+</i><i>+</i></span>
            <span class="depth-label" aria-hidden="true">${esc(w.domain.toUpperCase())}</span>
          </span>
          <span class="depth-copy">
            <span class="depth-meta">${esc(w.tags.join(' & ').toUpperCase())}</span>
            <span class="depth-name-row"><span class="depth-name">${esc(w.name)}</span><span class="depth-open" aria-hidden="true">↗</span></span>
            <span class="depth-line">${esc(w.kind)}</span>
          </span>
        </a>
      </div>`).join('');
  const index = work.map((w, i) => `<li><button type="button" data-go="${i}"${i === 0 ? ' aria-current="true"' : ''}><span class="depth-box">${i === 0 ? '[x]' : '[ ]'}</span> ${esc(w.name)}</button></li>`).join('');

  return `
  <div class="depth-heading wrap">
    <div>
      <p class="eyebrow">${ascii('THE LIVE RECORD')}</p>
      <h2 class="depth-title" id="work-title" aria-label="Shipped. Not staged.">${ascii('Shipped. Not staged.')}</h2>
    </div>
    <p class="depth-note">${countWord(work.length)} live products. Scroll to step through them.</p>
  </div>
  <div class="work-depth" style="--n:${work.length}">
    <div class="depth-sticky">
      <div class="depth-topline wrap">
        <span aria-hidden="true">[ + ]</span><p>SCROLL THROUGH THE WORK</p>
        <a class="depth-skip" href="#concepts">Skip the gallery <i aria-hidden="true">↓</i></a>
      </div>
      <div class="depth-space">${planes}
      </div>
      <nav class="depth-nav wrap" aria-label="Projects">
        <button type="button" class="depth-step" data-step="-1" aria-label="Previous project">↑</button>
        <button type="button" class="depth-step" data-step="1" aria-label="Next project">↓</button>
        <ol class="depth-index">${index}</ol>
      </nav>
    </div>
  </div>`;
}

export function renderConcepts() {
  const cards = concepts.map(c => `
    <article class="concept">
      <a href="${esc(c.href)}" target="_blank" rel="noopener" class="concept__img work-artwork"><img src="/work/${c.id}-cover.webp" width="1600" height="1000" alt="${esc(c.name)} UX case study cover" loading="lazy" decoding="async"><span class="work-ascii-layer" aria-hidden="true"></span></a>
      <div class="concept__body">
        <p class="eyebrow eyebrow--sm">${ascii('UX CASE STUDY · CONCEPT')}</p>
        <h3>${ascii(c.name)}</h3>
        <p>${esc(c.line)}</p>
        <ul>${c.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
        <a class="link" href="${esc(c.href)}" target="_blank" rel="noopener">Read the case study <i class="control-character" aria-hidden="true">↗</i></a>
      </div>
    </article>`).join('');
  return `
  <h2 class="sub" id="concepts">${ascii('Research, out loud')}</h2>
  <p class="lead lead--sm">Self-initiated case studies: real users, real survey data, redesigned flows.</p>
  <div class="concepts">${cards}</div>`;
}

// Client process: a rail that fills as you scroll, lighting each step (main.js).
export function renderProcess() {
  const p = process;
  const steps = p.steps.map(([h, body, gets], i) => `
      <li class="step" style="--i:${i}">
        <span class="step__dot" aria-hidden="true"></span>
        <span class="step__num">${String(i + 1).padStart(2, '0')}</span>
        <h3>${esc(h)}</h3>
        <p>${esc(body)}</p>
        <p class="step__gets"><span>CLIENT GETS</span>${esc(gets)}</p>
      </li>`).join('');
  return `
  <p class="eyebrow">${ascii(p.eyebrow)}</p>
  <h2 class="display" id="process-title" aria-label="${esc(p.title.join('. '))}"><span class="line">${ascii(p.title[0])}</span><span class="line accent">${ascii(p.title[1])}</span></h2>
  <p class="lead">${esc(p.lead)}</p>
  <ol class="process" data-process>${steps}
  </ol>`;
}

// SEO, AEO, AIO: a switcher of three mock screens beside a short point list that follows the active tab.
export function renderSearch() {
  const s = search, d = esc(s.domain), q = esc(s.query);
  const bar = `<div class="mock__search"><span aria-hidden="true">⌕</span>${q}</div>`;
  const ghost = n => Array.from({ length: n }, () => `<div class="mock__ghost"><i></i><i></i><i></i></div>`).join('');
  const screens = {
    seo: `${bar}
      <div class="mock__result is-ours">
        <span class="mock__site"><b aria-hidden="true"></b>Your Site · ${d} › heic-to-jpg</span>
        <span class="mock__title">HEIC to JPG Converter: Free, No Sign-up</span>
        <span class="mock__snippet">Convert HEIC photos to JPG in your browser. No upload limits, no account, done in seconds.</span>
        <em class="mock__tag">RANKED #1</em>
      </div>${ghost(3)}`,
    aeo: `${bar}
      <div class="mock__answer is-ours">
        <span class="mock__label">Convert HEIC to JPG in three steps</span>
        <ol><li>Drop the HEIC file in</li><li>Choose JPG as the format</li><li>Download the converted photo</li></ol>
        <span class="mock__site"><b aria-hidden="true"></b>${d}</span>
        <em class="mock__tag">THE ANSWER</em>
      </div>
      <div class="mock__paa"><span class="mock__label">People also ask</span>
        <span>Is HEIC better quality than JPG? <i aria-hidden="true">⌄</i></span>
        <span>Can I convert HEIC on Windows? <i aria-hidden="true">⌄</i></span>
        <span class="mock__narrow">Does converting lose quality? <i aria-hidden="true">⌄</i></span>
      </div>`,
    aio: `<div class="mock__chat">
        <p class="mock__user">How do I convert HEIC to JPG?</p>
        <p class="mock__ai" data-type>Use a free browser converter: drop the HEIC file in, choose JPG and download. No account needed.<sup>1</sup> On a Mac, Preview can also export a copy as JPG.<sup>2</sup></p>
        <div class="mock__sources"><span class="is-ours"><sup>1</sup> ${d}</span><span><sup>2</sup> another-site.com</span></div>
        <p class="mock__user mock__later">Is it free?</p>
        <p class="mock__ai mock__later">Yes. It converts in the browser with no account or watermark.<sup>1</sup></p>
        <span class="mock__composer">Ask anything <i>↑</i></span>
        <em class="mock__tag">CITED AS A SOURCE</em>
      </div>`,
  };
  const tabs = s.surfaces.map((x, i) => `<button type="button" role="tab" id="tab-${x.id}" aria-controls="pane-${x.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><b>${esc(x.tab)}</b><span>${esc(x.where)}</span></button>`).join('');
  const panes = s.surfaces.map((x, i) => `
      <div class="surface__pane" role="tabpanel" id="pane-${x.id}" aria-labelledby="tab-${x.id}"${i ? ' hidden' : ''}>
        <div class="mock mock--${x.id}" aria-hidden="true">${screens[x.id]}</div>
        <p class="surface__goal"><b>${esc(x.name)}.</b> ${esc(x.goal)}</p>
      </div>`).join('');
  const lists = s.surfaces.map((x, i) => `
      <ol class="search-list" data-points="${x.id}"${i ? ' hidden' : ''}>${s.points[x.id].map(([h, p], j) => `<li><span class="search-num" aria-hidden="true">${String(j + 1).padStart(2, '0')}</span><div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></li>`).join('')}</ol>`).join('');
  const sites = work.filter(w => w.tags.includes('SEO'));
  return `
  <p class="eyebrow">${ascii(s.eyebrow)}</p>
  <h2 class="display" id="search-title" aria-label="${esc(s.title.join('. '))}"><span class="line">${ascii(s.title[0])}</span><span class="line accent">${ascii(s.title[1])}</span></h2>
  <div class="search-top">
    <div class="surface" data-surface>
      <div class="surface__tabs" role="tablist" aria-label="Where people find answers">${tabs}</div>${panes}
      <p class="surface__note">Example screens. ${d} stands in for the site.</p>
    </div>
    <div class="search-side">
      <p class="lead">${esc(s.lead)}</p>${lists}
      <p class="search-sites"><span>APPLIED ON</span>${sites.map(w => `<a href="${esc(w.url)}" target="_blank" rel="noopener">${esc(w.domain)} <i aria-hidden="true">↗</i></a>`).join('')}</p>
    </div>
  </div>`;
}

// UGC: vertical videos that play muted while on screen; tap for sound (main.js).
export function renderUgc() {
  const u = ugc;
  const reels = u.videos.map(v => `
    <figure class="reel" data-reel>
      <div class="reel__frame">
        <video src="/ugc/${v.id}.mp4" poster="/ugc/${v.id}.webp" muted loop playsinline preload="none" width="540" height="960" aria-label="${esc(`UGC ad: ${v.hook}`)}"></video>
        <button type="button" class="reel__sound" aria-pressed="false"><span class="reel__sound-off">TAP FOR SOUND</span><span class="reel__sound-on">SOUND ON</span></button>
        <span class="reel__bar" aria-hidden="true"><i></i></span>
      </div>
      <figcaption>
        <span class="reel__hook">“${esc(v.hook)}”</span>
        <span class="reel__meta"><b>${esc(v.views)}</b> views · ${esc(v.length)} · <a href="${esc(v.url)}" target="_blank" rel="noopener">Instagram <i aria-hidden="true">↗</i></a></span>
      </figcaption>
    </figure>`).join('');
  return `
  <p class="eyebrow">${ascii(u.eyebrow)}</p>
  <h2 class="display" id="ugc-title" aria-label="${esc(u.title.join(' '))}"><span class="line">${ascii(u.title[0])}</span><span class="line accent">${ascii(u.title[1])}</span></h2>
  <div class="ugc-grid">
    <div class="ugc-reels">${reels}
    </div>
    <div class="ugc-side">
      <p class="lead">${esc(u.lead)}</p>
      <ol class="search-list">${u.method.map(([h, p], i) => `<li><span class="search-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></li>`).join('')}</ol>
      <a class="link ugc-more" href="${esc(u.profile)}" target="_blank" rel="noopener">More on @flowlyos <i class="control-character" aria-hidden="true">↗</i></a>
    </div>
  </div>`;
}

// Mint statement section; the ASCII field behind it reacts to the pointer (main.js).
export function renderOrchestrator() {
  const o = orchestrator;
  return `
  <h2 id="orch-title" aria-label="${esc(o.title)}">${ascii(o.title)}</h2>
  <p class="orch-sub"><strong>${esc(o.sub)}</strong></p>
  <p class="orch-body">${esc(o.body)}</p>
  <p class="orch-invite" aria-hidden="true"><span>[ + ]</span> ${esc(o.invite)}</p>`;
}

export function renderContact() {
  return `
  <p class="eyebrow">${ascii('YOUR MOVE')}</p>
  <h2 class="display" id="contact-title" aria-label="Bring me the hard problem"><span class="line">${ascii('Bring me the')}</span><span class="line accent">${ascii('hard problem')}</span></h2>
  <p class="lead">Hiring a senior product designer for a remote team? I reply within a day.</p>
  <div class="hero__cta">
    ${btn(`mailto:${profile.email}`, profile.email, '→')}
    ${btn(profile.linkedin, 'LinkedIn', '↗', 'ghost', 'target="_blank" rel="noopener"')}
    ${btn(profile.dribbble, 'Dribbble', '↗', 'ghost', 'target="_blank" rel="noopener"')}
  </div>`;
}

// Structured data so search and answer engines know who this is and what he does.
export function renderJsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.role,
    url: 'https://shaiganshah2-wq.github.io/syed-shaigan/',
    image: 'https://shaiganshah2-wq.github.io/syed-shaigan/og.jpg',
    description: 'Senior Product Designer specialising in UI/UX, conversion-focused sales funnels, landing pages, A/B testing, SEO and AEO.',
    address: { '@type': 'PostalAddress', addressLocality: 'Islamabad', addressCountry: 'PK' },
    sameAs: [profile.linkedin, profile.dribbble],
    knowsAbout: habitat,
    alumniOf: [{ '@type': 'CollegeOrUniversity', name: 'Bahria University' }, { '@type': 'CollegeOrUniversity', name: 'University of Wah' }],
  };
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
}
