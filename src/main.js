// Interactions, modelled on tms.zip: loader, decoding text + sheen, entry and scroll reveals,
// frosted header on scroll, depth gallery of work, mint ASCII field, ASCII portrait that follows the pointer.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const GLYPHS = '01+/X:#*';

/* ---------- Decoding text ---------- */
// Titles type in from the left behind a short edge of light cipher glyphs (about 0.4s). Each
// character's width is locked while it runs, so swapping glyphs never re-wraps the line, and
// the plain text is restored at the end. A sheen sweeps once it has settled.
const TITLE_GLYPHS = '\u00b7:-/+=';
const EDGE = 5;   // how many characters scramble ahead of the settled text
function decode(el, duration) {
  if (reduced || !el) return;
  const out = el.querySelector('.ascii-text-output');
  const final = el.querySelector('.ascii-text-source').textContent;
  duration ??= Math.min(480, 240 + final.length * 12);
  cancelAnimationFrame(el._raf); clearTimeout(el._sweep);
  el.classList.remove('is-sweeping');
  // Copy the finished text's line breaks exactly: find where each character of the (hidden)
  // source lands, break the animated copy at the same points and let it wrap nowhere else.
  // Per-letter boxes would otherwise wrap differently (mid-word, or a pixel early on phones).
  const src = el.querySelector('.ascii-text-source').firstChild, rg = document.createRange();
  const tops = [...final].map((c, i) => { if (c === ' ' || !src) return null; rg.setStart(src, i); rg.setEnd(src, i + 1); const r = rg.getClientRects()[0]; return r ? r.top : null; });
  out.textContent = '';
  out.style.whiteSpace = 'nowrap';
  let lastTop = null;
  const cells = [...final].map((c, i) => {
    if (c === ' ') { out.append(' '); return null; }
    if (lastTop !== null && tops[i] !== null && tops[i] > lastTop + 4) out.append(document.createElement('br'));
    if (tops[i] !== null) lastTop = tops[i];
    const span = document.createElement('span');
    span.textContent = c; out.append(span); return span;
  });
  const widths = cells.map(c => c && c.getBoundingClientRect().width);
  cells.forEach((c, i) => { if (c) { c.className = 'ch'; c.style.width = `${widths[i]}px`; c.dataset.s = 'wait'; } });
  const t0 = performance.now();
  const tick = now => {
    const p = Math.min(1, (now - t0) / duration);
    const front = p * (final.length + EDGE);    // the settled text ends here
    cells.forEach((c, i) => {
      if (!c) return;
      if (i < front - EDGE) { if (c.dataset.s !== 'done') { c.dataset.s = 'done'; c.textContent = final[i]; } }
      else if (i < front) { c.dataset.s = 'edge'; c.textContent = TITLE_GLYPHS[(Math.random() * TITLE_GLYPHS.length) | 0]; }
      else if (c.dataset.s !== 'wait') { c.dataset.s = 'wait'; c.textContent = final[i]; }
    });
    if (p < 1) { el._raf = requestAnimationFrame(tick); return; }
    out.textContent = final;
    out.style.whiteSpace = '';
    el.classList.add('is-sweeping');
    el._sweep = setTimeout(() => el.classList.remove('is-sweeping'), 700);
  };
  el._raf = requestAnimationFrame(tick);
}
// Only headings animate; eyebrows, labels and buttons simply show their text.
const decodeAll = (root, stagger = 90) =>
  root.querySelectorAll(':is(h1, h2) [data-ascii]').forEach((el, i) => setTimeout(() => decode(el), i * stagger));

/* ---------- Loader → entry ---------- */
function runLoader() {
  const loader = document.querySelector('.loader');
  const enter = () => {
    loader.classList.add('is-done');
    document.body.classList.add('is-entering');
    decodeAll(document.querySelector('.hero__copy'), 110);
    document.dispatchEvent(new Event('loaded'));
  };
  if (reduced || sessionStorage.getItem('seen')) { loader.classList.add('is-done'); queueMicrotask(enter); return; }
  sessionStorage.setItem('seen', '1');
  const bar = loader.querySelector('.loader__bar span');
  const status = loader.querySelector('.loader__status');
  const steps = ['ALIGNING THE GRID', 'KERNING THE HEADLINES', 'CHECKING CONTRAST', 'READY'];
  const t0 = performance.now(), len = 1400;
  let done = false;
  const finish = () => { if (!done) { done = true; setTimeout(enter, 250); } };
  const tick = now => {
    const p = Math.min(1, (now - t0) / len);
    bar.style.width = `${p * 100}%`;
    status.textContent = steps[Math.min(steps.length - 1, Math.floor(p * steps.length))];
    p < 1 ? requestAnimationFrame(tick) : finish();
  };
  requestAnimationFrame(tick);
  loader.addEventListener('click', finish, { once: true });
}

/* ---------- Scroll reveals ---------- */
function setupReveals() {
  const targets = document.querySelectorAll('.section > *, .habitat, .depth-heading, .orchestrator__inner');
  targets.forEach(el => el.setAttribute('data-reveal', ''));
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      el.classList.add('is-in');
      decodeAll(el);
      el.querySelectorAll('[data-count]').forEach(countUp);
      el.querySelectorAll('.work-artwork').forEach(a => a.closest('[hidden]') || revealArt(a));
      io.unobserve(el);
    }
  }, { threshold: 0.15 });
  document.addEventListener('loaded', () => targets.forEach(t => io.observe(t)), { once: true });
}
function countUp(el) {
  const to = +el.dataset.count;
  if (reduced) { el.textContent = to; return; }
  const t0 = performance.now();
  const tick = now => {
    const p = Math.min(1, (now - t0) / 1200);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- Header + hovers ---------- */
function setupChrome() {
  const onScroll = () => document.body.classList.toggle('has-scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- ASCII image decode for work artwork ---------- */
// Builds an ASCII rendering of the image, lays it over the picture, then plays the
// tms "work-image-decode" wipe (left to right). Hovering later shows a drifting scan band.
const RAMP_IMG = ' .:-=+*#%@';
async function revealArt(art) {
  if (reduced || art.dataset.revealed) return true;
  const img = art.querySelector('img'), layer = art.querySelector('.work-ascii-layer');
  // Sample from a fresh copy of the picture, not the page's <img>: that one is lazy and, in
  // Safari, a lazy image far off-screen never loads, so decode() on it waited forever and most
  // cards never got their ASCII layer on iPhone. Gives up after 8s so the caller can retry.
  const src = await new Promise(res => {
    const im = new Image(), t = setTimeout(() => res(null), 8000);
    im.onload = () => { clearTimeout(t); res(im); };
    im.onerror = () => { clearTimeout(t); res(null); };
    im.src = img.currentSrc || img.src;
  });
  if (!src) return false;
  const w = art.clientWidth, h = art.clientHeight;
  if (!w || !h || art.dataset.revealed) return !!art.dataset.revealed;
  const cw = 7, ch = 12, cols = Math.ceil(w / cw), rows = Math.ceil(h / ch);
  const sample = document.createElement('canvas');
  sample.width = cols; sample.height = rows;
  const sctx = sample.getContext('2d', { willReadFrequently: true });
  // match object-fit: cover
  const r = Math.max(cols / src.naturalWidth, rows / src.naturalHeight);
  const dw = src.naturalWidth * r, dh = src.naturalHeight * r;
  sctx.drawImage(src, (cols - dw) / 2, art.matches('.concept__img') ? 0 : (rows - dh) / 2, dw, dh);
  const px = sctx.getImageData(0, 0, cols, rows).data;
  const c = document.createElement('canvas');
  const dpr = Math.min(2, devicePixelRatio || 1);
  c.width = w * dpr; c.height = h * dpr;
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.font = `500 ${ch - 1}px "IBM Plex Mono", monospace`;
  ctx.textBaseline = 'top';
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = (y * cols + x) * 4, l = (px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114) / 255;
    if (l < 0.06) continue;
    ctx.fillStyle = `rgba(181,255,209,${0.25 + l * 0.75})`;
    ctx.fillText(RAMP_IMG[Math.min(RAMP_IMG.length - 1, (l * RAMP_IMG.length) | 0)], x * cw, y * ch);
  }
  layer.replaceChildren(c);
  art.dataset.revealed = 'true';
  setTimeout(() => { art.dataset.settled = 'true'; }, 1000);
  return true;
}

/* ---------- Work: depth gallery ---------- */
// Scroll drives a camera through a corridor of project planes (tms.zip "public record"):
// the current plane sits near the front, later ones recede (smaller, darker, softer) and
// alternate left and right; a passed plane grows, swings outward and fades.
function setupDepth() {
  const sec = document.querySelector('.work-depth');
  if (!sec) return;
  const planes = [...sec.querySelectorAll('.depth-plane')], N = planes.length;
  const tabs = [...sec.querySelectorAll('[data-go]')];
  const index = sec.querySelector('.depth-index');
  // Fade the list's edges only when it overflows, and only on the side with more to see.
  const edges = () => {
    const over = index.scrollWidth > index.clientWidth + 1;
    index.classList.toggle('is-overflow', over);
    index.classList.toggle('at-start', over && index.scrollLeft < 4);
    index.classList.toggle('at-end', over && index.scrollLeft + index.clientWidth > index.scrollWidth - 4);
  };
  index.addEventListener('scroll', edges, { passive: true });
  addEventListener('resize', edges);
  requestAnimationFrame(edges);
  const arts = planes.map(p => p.querySelector('.work-artwork'));
  const layers = arts.map(a => a.querySelector('.work-ascii-layer'));
  if (reduced) { sec.dataset.static = ''; arts.forEach(a => setTimeout(() => revealArt(a), 0)); return; }

  // Use the sticky frame's height, not innerHeight: on iPhone innerHeight changes as the
  // toolbar hides and shows mid-scroll, which made the gallery jump.
  const sticky = sec.querySelector('.depth-sticky');
  const span = () => sec.offsetHeight - sticky.offsetHeight;
  const target = () => Math.max(0, Math.min(1, -sec.getBoundingClientRect().top / span())) * (N - 1);
  const goTo = i => scrollTo({ top: sec.getBoundingClientRect().top + scrollY + (Math.max(0, Math.min(N - 1, i)) / (N - 1)) * span(), behavior: 'smooth' });
  let cur = target(), current = -1, running = false, revealed = new Set();

  const place = () => {
    const wide = innerWidth > 900, spreadX = innerWidth * (wide ? 0.17 : 0.05);
    for (let i = 0; i < N; i++) {
      const d = i - cur, el = planes[i];
      let o = d < 0 ? Math.max(0, 1 + d / 0.6) : Math.max(0, Math.min(1, 5 - d));
      if (o <= 0) { el.style.visibility = 'hidden'; continue; }
      const s = 1 / (1 + 0.75 * d);
      const side = i % 2 ? 1 : -1;
      const x = side * spreadX * s, y = (((i * 37) % 3) - 1) * 14 * s - (d > 0 ? d * 6 : 0);
      const rot = side * (d < 0 ? 1.4 - d * 4 : 1.4);
      const blur = d < 0 ? -d * 10 : Math.max(0, d - 0.55) * 1.8;
      const dim = d > 0 ? 1 - Math.min(0.6, d * 0.22) : 1;
      el.style.visibility = 'visible';
      el.style.opacity = o.toFixed(3);
      el.style.zIndex = 1000 - Math.round(d * 100);
      el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
      el.style.filter = blur > 0.15 || dim < 0.99 ? `brightness(${dim.toFixed(3)}) blur(${Math.min(8, blur).toFixed(2)}px)` : 'none';
      if (d > -0.6 && d < 6 && !revealed.has(i)) { revealed.add(i); revealArt(arts[i]).then(ok => ok || revealed.delete(i), () => revealed.delete(i)); }
      // Scroll reveals the real screenshot: as a card arrives at the front, a window opens from
      // its centre through the ASCII; as it moves on, the ASCII closes back over it.
      const open = Math.max(0, Math.min(1, (1 - Math.abs(d) / 0.42)));
      const e = open * open * (3 - 2 * open);
      // Set the mask itself, not a CSS variable inside it: Safari/WebKit (every iPhone browser)
      // doesn't repaint a mask when only the variable changes, so cards stuck open or closed.
      const r = Math.round(e * Math.hypot(arts[i].clientWidth, arts[i].clientHeight) * 0.56);
      if (layers[i] && layers[i]._r !== r) {
        layers[i]._r = r;
        // No mask at all while closed: iPhone Safari draws a 0px radial gradient as fully
        // transparent, which hid the cover and showed the screenshot early.
        const m = r < 2 ? 'none' : `radial-gradient(circle ${r}px at 50% 50%, transparent 78%, #000 100%)`;
        layers[i].style.webkitMaskImage = m;
        layers[i].style.maskImage = m;
      }
    }
    const k = Math.round(cur);
    if (k !== current) {
      current = k;
      planes.forEach((p, i) => {
        p.classList.toggle('is-current', i === k);
        p.querySelector('a').tabIndex = i === k ? 0 : -1;
      });
      tabs.forEach((t, i) => {
        const on = i === k;
        if (on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
        t.querySelector('.depth-box').textContent = on ? '[x]' : '[ ]';
      });
      // Keep the current project visible when the one-line list is wider than the screen.
      const li = tabs[k].parentElement, x = li.offsetLeft - index.offsetLeft;
      if (x < index.scrollLeft + 24 || x + li.offsetWidth > index.scrollLeft + index.clientWidth - 24)
        index.scrollLeft = x - (index.clientWidth - li.offsetWidth) / 2;
    }
  };
  // Scrolling starts the loop; it stops once the gallery settles or leaves the screen. (It used
  // to start from an IntersectionObserver, which Safari never fired for this tall, clipped
  // section, so on iPhone the cards neither moved nor revealed.)
  const inView = () => { const r = sec.getBoundingClientRect(); return r.bottom > -200 && r.top < innerHeight + 200; };
  const loop = () => {
    const t = target();
    cur += (t - cur) * 0.14;
    if (Math.abs(t - cur) < 0.0005) cur = t;
    place();
    if (cur !== t && inView()) requestAnimationFrame(loop); else running = false;
  };
  const kick = () => { if (!running && inView()) { running = true; requestAnimationFrame(loop); } };
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', () => { place(); kick(); });
  place();
  kick();

  // A plane that isn't current comes forward instead of opening its link.
  planes.forEach((p, i) => p.querySelector('a').addEventListener('click', e => {
    if (i !== current) { e.preventDefault(); goTo(i); }
  }));
  tabs.forEach((t, i) => t.addEventListener('click', () => goTo(i)));
  sec.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => goTo(current + +b.dataset.step)));
}

/* ---------- Mint section: ASCII field ---------- */
// Flowing diagonal ribbons of glyphs; the pointer warps and stirs them nearby.
// SEO/AEO/AIO switcher: tabs (arrow keys work), auto-advance every 6s while on screen until the
// visitor picks one, and the AI answer types itself out when its tab opens.
// Easter egg: the faint heart in the footer. Everything on the page dissolves and a message for
// Unsi fades in letter by letter, emoji hearts drift up and the song plays from "Wise men say". Click, tap or press any key to return.
// The words are added only when the heart is clicked, so they never show up in search results.
function setupEgg() {
  const btn = document.querySelector('.egg');
  if (!btn) return;
  let overlay = null, raf = 0;
  // Each letter fades up out of a soft blur, one after another: gentler than the title scramble.
  let n = 0;
  const line = text => `<span class="love__line">${[...text].map(c => c === ' ' ? ' ' : `<span class="love__ch" style="--d:${(n++ * 0.07).toFixed(2)}s">${c}</span>`).join('')}</span>`;
  // The song: Elvis, "Can't Help Falling in Love" (official audio on YouTube), from "Wise men say" at 0:08.
  // A hidden YouTube player is prepared once the footer comes near, so the heart's click can start it
  // straight away. If the browser still blocks sound (iPhones can), a small card asks her to tap play.
  const SONG = { id: 'vGJTaP6anOU', start: 8 };
  let yt = null, ytReady = false, wantPlay = false, fade = 0, askT = 0;
  const box = document.createElement('div');
  box.className = 'love__song';
  box.innerHTML = '<p>\u266a tap to play our song</p><div></div>';
  const fadeTo = (to, ms, done) => { clearInterval(fade); if (!ytReady) return done && done(); const from = yt.getVolume(), t0 = performance.now();
    fade = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); yt.setVolume(Math.round(from + (to - from) * k)); if (k === 1) { clearInterval(fade); done && done(); } }, 50); };
  const prepSong = () => {
    if (yt) return;
    yt = true;
    document.body.appendChild(box);
    window.onYouTubeIframeAPIReady = () => {
      yt = new YT.Player(box.lastChild, { host: 'https://www.youtube-nocookie.com', videoId: SONG.id, width: 240, height: 135,
        playerVars: { start: SONG.start, playsinline: 1, controls: 1, rel: 0, disablekb: 1 },
        events: { onReady: () => { ytReady = true; if (wantPlay && overlay) startSong(); }, onStateChange: e => { if (e.data === 1) { box.classList.remove('is-ask'); if (overlay && yt.getVolume() < 5) fadeTo(80, 2500); } } } });
    };
    const tag = document.createElement('script'); tag.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(tag);
  };
  const near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { near.disconnect(); prepSong(); } }, { rootMargin: '800px' });
  near.observe(btn);
  ['pointerenter', 'touchstart', 'focus'].forEach(ev => btn.addEventListener(ev, prepSong, { passive: true }));
  const startSong = () => { wantPlay = false; yt.setVolume(0); yt.unMute(); yt.seekTo(SONG.start, true); yt.playVideo(); fadeTo(80, 2500); };
  const playSong = () => {
    prepSong();
    clearTimeout(askT);
    askT = setTimeout(() => { if (overlay && box.querySelector('iframe') && (!ytReady || yt.getPlayerState() !== 1)) box.classList.add('is-ask'); }, 2200);
    if (ytReady) startSong(); else wantPlay = true;
  };
  const stopSong = () => {
    wantPlay = false; clearTimeout(askT); box.classList.remove('is-ask');
    fadeTo(0, 700, () => ytReady && yt.pauseVideo());
  };
  const hearts = canvas => {
    const ctx = canvas.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
    const size = () => { canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    const EMOJI = ['❤️'];
    const bits = Array.from({ length: 60 }, () => ({ x: Math.random() * innerWidth, y: innerHeight + Math.random() * innerHeight, v: 18 + Math.random() * 40, s: 16 + Math.random() * 20, g: EMOJI[(Math.random() * EMOJI.length) | 0], a: 0.35 + Math.random() * 0.5, w: Math.random() * 6.28 }));
    let last = performance.now();
    const tick = now => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const b of bits) {
        b.y -= b.v * dt; b.w += dt;
        if (b.y < -30) { b.y = innerHeight + 20; b.x = Math.random() * innerWidth; }
        ctx.font = `${b.s}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
        ctx.globalAlpha = b.a;
        ctx.fillText(b.g, b.x + Math.sin(b.w) * 12, b.y);
      }
      raf = requestAnimationFrame(tick);
    };
    if (!reduced) raf = requestAnimationFrame(tick);
    addEventListener('resize', size);
  };
  const open = () => {
    if (overlay) return;
    playSong();
    const parts = document.querySelectorAll('.nav, .footer, .scroll-cue, .hero .ascii, main section > *, main section > .wrap > *, .orchestrator');
    parts.forEach(el => { el.classList.add('vanish'); el.style.setProperty('--vd', `${(Math.random() * 0.6).toFixed(2)}s`); });
    document.body.classList.add('is-vanishing');
    overlay = document.createElement('div');
    overlay.className = 'love';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', 'I love you, Unsi Zahid');
    overlay.tabIndex = -1;
    overlay.innerHTML = `<canvas aria-hidden="true"></canvas><p class="love__text">${(n = 0, line('I LOVE YOU'))}${(n += 4, line('UNSI ZAHID'))}</p><p class="love__hint" aria-hidden="true">CLICK ANYWHERE TO GO BACK</p>`;
    document.body.appendChild(overlay);
    setTimeout(() => {
      overlay.classList.add('is-on');
      overlay.focus();
      hearts(overlay.querySelector('canvas'));
    }, reduced ? 0 : 1100);
    overlay.addEventListener('click', close);
    addEventListener('keydown', close);
  };
  const close = () => {
    if (!overlay || !overlay.classList.contains('is-on')) return;
    removeEventListener('keydown', close);
    overlay.classList.remove('is-on');
    stopSong();
    const o = overlay; overlay = null;
    setTimeout(() => { cancelAnimationFrame(raf); o.remove(); }, 800);
    document.body.classList.remove('is-vanishing');
    btn.focus({ preventScroll: true });
  };
  btn.addEventListener('click', open);
}

function setupSurface() {
  const root = document.querySelector('[data-surface]');
  if (!root) return;
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panes = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
  const typer = root.querySelector('[data-type]');
  const points = [...document.querySelectorAll('[data-points]')];
  const full = typer.innerHTML;
  let cur = 0, auto = !reduced, visible = false, t0 = 0, typing = 0;
  const type = () => {
    cancelAnimationFrame(typing);
    const chat = typer.closest('.mock__chat');
    chat.classList.remove('is-done');
    if (reduced) { typer.innerHTML = full; chat.classList.add('is-done'); return; }
    const tmp = document.createElement('div'); tmp.innerHTML = full;
    const text = tmp.textContent, start = performance.now();
    typer.classList.add('is-typing');
    const step = now => {
      const n = Math.min(text.length, Math.floor((now - start) / 22));
      // Re-insert the citation numbers as they are reached.
      let out = '', count = 0;
      for (const node of tmp.childNodes) {
        const t = node.textContent;
        if (count >= n) break;
        const take = t.slice(0, n - count);
        out += node.nodeType === 3 ? take.replace(/&/g, '&amp;').replace(/</g, '&lt;') : `<sup>${take}</sup>`;
        count += t.length;
      }
      typer.innerHTML = out;
      if (n < text.length) typing = requestAnimationFrame(step);
      else { typer.innerHTML = full; typer.classList.remove('is-typing'); chat.classList.add('is-done'); }
    };
    typing = requestAnimationFrame(step);
  };
  const show = (i, focus) => {
    cur = (i + tabs.length) % tabs.length;
    tabs.forEach((t, j) => { const on = j === cur; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; panes[j].hidden = !on; if (points[j]) points[j].hidden = !on; });
    if (focus) tabs[cur].focus();
    if (panes[cur].contains(typer)) type();
    t0 = performance.now();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { auto = false; root.style.removeProperty('--t'); tabs.forEach(b => b.style.removeProperty('--t')); show(i); });
    t.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); auto = false; tabs.forEach(b => b.style.removeProperty('--t')); show(cur + d, true); }
    });
  });
  root.addEventListener('pointerenter', () => { t0 = performance.now() - 0; root.dataset.hold = '1'; });
  root.addEventListener('pointerleave', () => { delete root.dataset.hold; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) t0 = performance.now(); }, { threshold: 0.4 }).observe(root);
  const DUR = 6000;
  const tick = now => {
    if (auto && visible && !root.dataset.hold) {
      const p = (now - t0) / DUR;
      tabs[cur].style.setProperty('--t', Math.min(1, p).toFixed(3));
      if (p >= 1) { tabs[cur].style.removeProperty('--t'); show(cur + 1); }
    } else if (root.dataset.hold) t0 = now - (parseFloat(tabs[cur].style.getPropertyValue('--t')) || 0) * DUR;
    if (auto) requestAnimationFrame(tick);
  };
  if (auto) requestAnimationFrame(tick);
}

// Client process rail: fill follows the list's progress through the viewport; steps light as it passes.
function setupProcess() {
  const list = document.querySelector('[data-process]');
  if (!list) return;
  const steps = [...list.children];
  if (reduced) { list.style.setProperty('--fill', 1); steps.forEach(s => s.classList.add('is-lit')); return; }
  let raf = 0;
  const update = () => {
    raf = 0;
    const r = list.getBoundingClientRect();
    // 0 when the list's top reaches 80% down the screen, 1 when its bottom reaches 55%.
    const start = innerHeight * 0.8, end = innerHeight * 0.55;
    const p = Math.max(0, Math.min(1, (start - r.top) / (r.height + start - end)));
    list.style.setProperty('--fill', p.toFixed(3));
    const vertical = getComputedStyle(list).gridTemplateColumns.split(' ').length === 1;
    steps.forEach((s, i) => {
      const at = vertical ? (s.offsetTop + 8) / list.offsetHeight : i / steps.length + 0.02;
      s.classList.toggle('is-lit', p >= at);
    });
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  update();
}

// UGC reels: play muted while mostly on screen, pause when not; one reel has sound at a time.
function setupUgc() {
  const reels = [...document.querySelectorAll('[data-reel]')];
  if (!reels.length) return;
  const vids = reels.map(r => r.querySelector('video'));
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      const v = e.target;
      if (e.isIntersecting && !reduced) v.play().catch(() => {});
      else v.pause();
    }
  }, { threshold: 0.5 });
  reels.forEach((r, i) => {
    const v = vids[i], btn = r.querySelector('.reel__sound'), bar = r.querySelector('.reel__bar');
    v.preload = 'metadata';
    io.observe(v);
    v.addEventListener('timeupdate', () => bar.style.setProperty('--p', v.duration ? v.currentTime / v.duration : 0));
    btn.addEventListener('click', () => {
      const on = v.muted;
      vids.forEach((o, j) => { o.muted = true; reels[j].querySelector('.reel__sound').setAttribute('aria-pressed', 'false'); });
      v.muted = !on;
      btn.setAttribute('aria-pressed', String(on));
      if (on) { v.currentTime = 0; v.play().catch(() => {}); }
    });
    // With reduced motion nothing autoplays; tapping the video plays or pauses it.
    v.addEventListener('click', () => (v.paused ? v.play() : v.pause()).catch?.(() => {}));
  });
}

function setupField() {
  const canvas = document.querySelector('.orchestrator .field');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const RAMP = ' .,:;+=xX#', CW = 14, CH = 20;
  let W, H, cols, rows, running = false, px = -1e4, py = -1e4, sx = -1e4, sy = -1e4, heat = 0;
  const resize = () => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `500 13px "IBM Plex Mono", monospace`;
    ctx.textBaseline = 'top';
    cols = Math.ceil(W / CW); rows = Math.ceil(H / CH);
  };
  resize();
  addEventListener('resize', resize);
  canvas.parentElement.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top;
    if (sx < -1e3) { sx = px; sy = py; }
    heat = 1;
  });
  canvas.parentElement.addEventListener('pointerleave', () => { heat = 0; });

  const draw = now => {
    const t = reduced ? 0 : now / 1000;
    sx += (px - sx) * 0.12; sy += (py - sy) * 0.12;
    const hot = heat; heat *= 0.995;
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    for (let r = 0; r < rows; r++) {
      const y = r * CH;
      for (let c = 0; c < cols; c++) {
        const x = c * CW;
        const dx = x - sx, dy = y - sy, dist2 = dx * dx + dy * dy;
        const near = hot * Math.exp(-dist2 / 26000);
        // ribbons: bands of constant phase, bent by slow waves and by the pointer
        const ph = y * 0.011 - x * 0.0042 + 1.3 * Math.sin(x * 0.0032 + t * 0.22) + 0.7 * Math.sin(y * 0.005 - t * 0.17) + near * 2.2;
        let v = Math.pow(Math.max(0, Math.cos(ph)), 5);
        v *= 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(x * 0.009 - y * 0.004 - t * 0.6)); // density runs along each ribbon
        v += near * (0.35 + 0.35 * Math.sin(Math.sqrt(dist2) * 0.07 - t * 5));
        // keep the copy readable: thin the field behind the text block
        const qx = (x - cx) / (W * 0.33), qy = (y - cy) / (H * 0.36);
        v *= 1 - 0.7 * Math.exp(-(qx * qx + qy * qy));
        if (v < 0.08) continue;
        const g = Math.min(RAMP.length - 1, 1 + ((v * (RAMP.length - 1)) | 0));
        ctx.fillStyle = `rgba(16,42,28,${Math.min(0.55, 0.1 + v * 0.4).toFixed(3)})`;
        ctx.fillText(near > 0.3 && Math.random() < 0.2 ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : RAMP[g], x, y);
      }
    }
    if (running && !reduced) requestAnimationFrame(draw);
  };
  new IntersectionObserver(([e]) => {
    const was = running; running = e.isIntersecting;
    if (running && !was) requestAnimationFrame(draw);
  }).observe(canvas);
  document.fonts.ready.then(() => { resize(); requestAnimationFrame(draw); });
}

/* ---------- ASCII portrait ---------- */

// Hero portrait: a head-movement video, cut out and packed into /portrait.webp, with each
// frame's head pose in /portrait.json (tools/portrait_build.py), drawn as mint ASCII. The
// head turns and tilts toward the pointer; it assembles out of scrambled glyphs once the loader is done.
function setupAscii() {
  const canvas = document.querySelector('.ascii');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const RAMP = ' .:-=+*#%@';
  const CW = 8, CH = 14;                       // character cell in CSS px
  const FW = 120, FH = 150, SCOLS = 8;          // sprite layout (tools/portrait_build.py)
  let poses = [[0, 0]];                          // per frame: [yaw, pitch], each -1..1 (portrait.json)
  const U0 = 0.08, U1 = 0.92, V0 = 0.03, V1 = 0.9; // crop: head and upper chest
  const ASPECT = (U1 - U0) * FW / ((V1 - V0) * FH);
  let dpr, W, H, cols, rows, x0, y0, fade, disp, su, sv, pix = null;
  // Speed: each frame's character brightnesses are sampled once (grid), and characters are
  // stamped from a pre-rendered sheet with the glow baked in (atlas) instead of fillText + a
  // CSS blur over the whole canvas every frame.
  let grid = null, atlas = null;
  const LEVELS = 24, AW = CW + 8, AH = CH + 8, PAD = 4;
  // Pose grid (the tms.zip approach, built from our scattered video frames): a regular GX x GY grid
  // over yaw x pitch. Each node shows the real frame(s) nearest its pose; in gaps the video never
  // filmed it uses the closest pose that exists, and only blends frames that are nearly equally close,
  // so a node never layers two different head angles. At runtime the head shows a bilinear mix of
  // the four nodes around the gaze.
  const GX = 13, GY = 7, RAD = 0.12;
  let nodeW = null, nodes = null;
  function buildNodeWeights() {
    const n = poses.length;
    nodeW = new Float32Array(GX * GY * n);
    for (let a = 0; a < GY; a++) for (let b = 0; b < GX; b++) {
      const k = a * GX + b, x = -1 + 2 * b / (GX - 1), y = -1 + 2 * a / (GY - 1);
      const near = poses.map((p, i) => [Math.hypot(p[0] - x, p[1] - y), i]).sort((p, q) => p[0] - q[0]).slice(0, 3);
      const d0 = near[0][0], s2 = 2 * Math.max(RAD / 2, d0 * 0.35) ** 2;
      let sum = 0;
      for (const [d, i] of near) if (d < d0 + 0.06) { const w = Math.exp(-(d * d - d0 * d0) / s2); nodeW[k * n + i] = w; sum += w; }
      for (const [, i] of near) nodeW[k * n + i] /= sum;
    }
  }
  function buildGrid() {
    const cells = rows * cols, n = poses.length; grid = new Float32Array(n * cells);
    for (let f = 0; f < n; f++) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
      grid[f * cells + r * cols + c] = sample(f, su[c], sv[r]);
    if (!nodeW) buildNodeWeights();
    nodes = new Float32Array(GX * GY * cells);
    for (let k = 0; k < GX * GY; k++) for (let i = 0; i < n; i++) {
      const w = nodeW[k * n + i]; if (w < 1e-4) continue;
      const src = i * cells, dst = k * cells;
      for (let j = 0; j < cells; j++) nodes[dst + j] += w * grid[src + j];
    }
  }
  function buildAtlas() {
    // rows 0..LEVELS-1: ramp glyphs at increasing brightness; last row: scramble glyphs
    atlas = document.createElement('canvas');
    atlas.width = Math.max(RAMP.length, GLYPHS.length) * AW * dpr; atlas.height = (LEVELS + 1) * AH * dpr;
    const a = atlas.getContext('2d');
    a.scale(dpr, dpr); a.font = ctx.font; a.textBaseline = 'top';
    for (let l = 0; l <= LEVELS; l++) {
      const scramble = l === LEVELS, alpha = scramble ? 0.9 : 0.05 + 0.95 * (l / (LEVELS - 1));
      a.fillStyle = `rgba(181,255,209,${alpha})`;
      a.shadowColor = `rgba(181,255,209,${(alpha * 0.5).toFixed(3)})`; a.shadowBlur = 6;
      const set = scramble ? GLYPHS : RAMP;
      for (let g = 0; g < set.length; g++) a.fillText(set[g], g * AW + PAD, l * AH + PAD);
    }
  }
  const stamp = (g, l, x, y) => ctx.drawImage(atlas, g * AW * dpr, l * AH * dpr, AW * dpr, AH * dpr, x - PAD, y - PAD, AW, AH);

  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `700 ${CH - 1}px "IBM Plex Mono", monospace`;
    ctx.textBaseline = 'top';
    const wide = innerWidth > 900;
    const ph = Math.min(H * (wide ? 0.98 : 0.44), (wide ? W * 0.88 : W * 1.2) / ASPECT); // portrait height
    rows = Math.round(ph / CH); cols = Math.round(ph * ASPECT / CW);
    // Keep the face clear of the headline: on narrower screens it slides right and the shoulder crops off.
    const titleRight = Math.max(0, ...[...document.querySelectorAll('.hero__title .ascii-text-source')].map(e => e.getBoundingClientRect().right));
    const cx = wide ? Math.max(innerWidth * 0.74, titleRight + 24 + cols * CW * 0.31) - canvas.offsetLeft : W * 0.5;
    // Soft oval around the face: shoulders and coat fade out instead of cluttering.
    fade = new Float32Array(rows * cols);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const d = Math.hypot((c / cols - 0.5) / 0.5, (r / rows - 0.36) / 0.66);
      fade[r * cols + c] = Math.max(0, Math.min(1, (1.08 - d) / 0.3));
    }
    x0 = Math.round(cx - cols * CW / 2);
    disp = new Float32Array(rows * cols);            // what each character shows now; eases toward the target
    su = Float32Array.from({ length: cols }, (_, c) => (U0 + (c + 0.5) / cols * (U1 - U0)) * FW - 0.5); // sample points
    sv = Float32Array.from({ length: rows }, (_, r) => (V0 + (r + 0.5) / rows * (V1 - V0)) * FH - 0.5);
    if (pix) buildGrid();
    buildAtlas();
    y0 = wide ? Math.round(H - rows * CH) : 56;   // desktop: shoulders sit on the fold; mobile: above the headline
  };
  resize();
  addEventListener('resize', resize);

  const img = new Image();
  img.src = `${import.meta.env.BASE_URL}portrait.webp`;
  Promise.all([img.decode(), fetch(`${import.meta.env.BASE_URL}portrait.json`).then(r => r.json()).then(j => { poses = j.poses; })]).then(() => {
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    pix = new Uint8Array(d.length / 4);
    for (let i = 0; i < pix.length; i++) pix[i] = d[i * 4];
    buildGrid();
    ready = performance.now();
    if (running) requestAnimationFrame(frame);
  }).catch(() => {});

  let tx = 0, ty = 0, gx = 0, gy = 0, px = -1e4, py = -1e4, touched = false;
  // Gaze eases toward the cursor at a steady rate in seconds (same feel at 60Hz or 120Hz), and the
  // picture is a bilinear mix of the four pose-grid nodes around it.
  const smooth = v => { const k = Math.max(0, Math.min(1, (v - 0.08) / 0.62)); return k * k * (3 - 2 * k); };
  const mixF = new Int32Array(4), mixW = new Float32Array(4);
  let used = 4, last = 0;
  const blend = (x, y) => {
    const u = (Math.max(-1, Math.min(1, x)) + 1) / 2 * (GX - 1), v = (Math.max(-1, Math.min(1, y)) + 1) / 2 * (GY - 1);
    const b = Math.min(GX - 2, u | 0), a = Math.min(GY - 2, v | 0), fu = u - b, fv = v - a;
    mixF[0] = a * GX + b; mixW[0] = (1 - fu) * (1 - fv);
    mixF[1] = a * GX + b + 1; mixW[1] = fu * (1 - fv);
    mixF[2] = (a + 1) * GX + b; mixW[2] = (1 - fu) * fv;
    mixF[3] = (a + 1) * GX + b + 1; mixW[3] = fu * fv;
  };
  // Bilinear sample of frame f at sprite-local (u, v).
  const sample = (f, u, v) => {
    const ox = (f % SCOLS) * FW, oy = ((f / SCOLS) | 0) * FH, stride = FW * SCOLS;
    const x = Math.max(0, Math.min(FW - 1.001, u)), y = Math.max(0, Math.min(FH - 1.001, v));
    const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, i = (oy + yi) * stride + ox + xi;
    const top = pix[i] + (pix[i + 1] - pix[i]) * fx, bot = pix[i + stride] + (pix[i + stride + 1] - pix[i + stride]) * fx;
    return (top + (bot - top) * fy) / 255;
  };
  let running = true, ready = 0, loaded = reduced, born = 0, drawn = false;
  const seeds = new Float32Array(200 * 200).map(() => Math.random());
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    touched = true;
    const r = canvas.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top;
    // Aim from the face: the head turns and tilts toward the pointer, wherever it is on screen.
    // Normalised by the room on each side, so the head reaches a full turn at either edge of the window.
    const fx = r.left + x0 + cols * CW / 2, fy = Math.max(60, Math.min(innerHeight - 60, r.top + y0 + rows * CH * 0.3));
    const dx = e.clientX - fx, dy = e.clientY - fy;
    let nx = Math.max(-1, Math.min(1, dx / Math.max(80, dx < 0 ? fx : innerWidth - fx)));
    let ny = Math.max(-1, Math.min(1, dy / Math.max(80, dy < 0 ? fy : innerHeight - fy)));
    // Small dead zone around the face so tiny pointer movements don't make the head twitch.
    const m = Math.hypot(nx, ny), z = Math.max(0, Math.min(1, (m - 0.045) / 0.135)), dz = z * z * (3 - 2 * z);
    tx = nx * dz; ty = ny * dz;
  });
  document.addEventListener('loaded', () => { loaded = true; }, { once: true });
  new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running && pix) requestAnimationFrame(frame); }).observe(canvas);

  function frame(now) {
    if (!running || !pix) return;
    if (loaded && !born) born = Math.max(now, ready);
    const t = now / 1000;
    // With no pointer (touch, or before the first move) the head looks slowly around in a circle.
    const ax = touched ? tx : Math.cos(t * 0.55) * 0.75, ay = touched ? ty : Math.sin(t * 0.55) * 0.7;
    // Gaze moves on a soft spring: eases out of rest and settles without snapping.
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
    if (reduced) { gx = 0; gy = 0; }
    else { const k = 1 - Math.exp(-dt / 0.09); gx += (ax - gx) * k; gy += (ay - gy) * k; } // ~0.09s time constant, never overshoots
    blend(gx, gy);
    const ease = reduced ? 1 : 0.85;                               // per-character catch-up (smooths frame swaps)
    const p = reduced ? 2 : born ? (now - born) / 1400 : 0;     // assemble progress
    const gl = (t * 12) | 0;

    // Skip the redraw when nothing on screen would change (head at rest, intro done, pointer away).
    const cells = rows * cols, pointerNear = px > x0 - 80 && px < x0 + cols * CW + 80 && py > y0 - 80 && py < y0 + rows * CH + 80;
    let change = 0;
    for (let k = 0; k < cells; k += 7) { let g = 0; for (let j = 0; j < used; j++) g += mixW[j] * nodes[mixF[j] * cells + k]; change = Math.max(change, Math.abs(g - disp[k])); }
    if (change < 0.002 && p > 1.6 && !pointerNear && drawn) { if (!reduced) requestAnimationFrame(frame); return; }
    drawn = true;

    ctx.clearRect(0, 0, W, H);
    for (let r = 0; r < rows; r++) {
      const y = y0 + r * CH;
      for (let c = 0; c < cols; c++) {
        const k = r * cols + c;
        let goal = 0; for (let j = 0; j < used; j++) goal += mixW[j] * nodes[mixF[j] * cells + k];
        const raw = disp[k] += (goal - disp[k]) * ease;
        const v = raw * fade[k];
        if (v < 0.03) continue;
        const x = x0 + c * CW, s = seeds[(r * 200 + c) % seeds.length];
        // Reveal sweeps bottom-up with jitter: hidden -> scrambling -> settled.
        const gate = p * 1.4 - (1 - r / rows) * 0.6 - s * 0.4;
        if (gate < 0) continue;
        if (gate < 0.25 || (pointerNear && seeds[(r * 200 + c + gl) % seeds.length] < 0.35 && Math.hypot(x - px, y - py) < 70)) {
          stamp((s * 97 + gl) % GLYPHS.length | 0, LEVELS, x, y);
          continue;
        }
        // faint shoulders and hair, bright face
        stamp(1 + Math.min(RAMP.length - 2, (v * (RAMP.length - 1)) | 0), Math.round(smooth(v) * (LEVELS - 1)), x, y);
      }
    }
    if (!reduced || p < 1) requestAnimationFrame(frame);
  }
  document.fonts.ready.then(() => { resize(); if (pix) requestAnimationFrame(frame); });
}

setupChrome();
setupReveals();
setupDepth();
setupField();
setupAscii();
setupUgc();
setupProcess();
setupSurface();
setupEgg();
runLoader();
