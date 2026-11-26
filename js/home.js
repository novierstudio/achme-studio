/* Achme Studio — home page
 * Work tiles are generated SVG placeholders. To use real work, give a tile
 * `img: 'path/to/file.webp'` (or `video: 'clip.mp4'`) and it will be used instead of `art`.
 */
(() => {
  'use strict';

  // ---------- Generative placeholder art ----------
  const P = {
    plum: ['#2b1036', '#c026d3', '#f5d0fe'],
    sand: ['#f3ece2', '#d9c7ad', '#3d342b'],
    ocean: ['#0b1d33', '#2563eb', '#bfdbfe'],
    moss: ['#1a2e1f', '#4d7c4f', '#d9f99d'],
    ember: ['#2a120a', '#ea580c', '#fed7aa'],
    paper: ['#fafaf9', '#e7e5e4', '#1c1917'],
    ink: ['#0a0a0a', '#262626', '#fafafa'],
    blush: ['#fdf2f8', '#f9a8d4', '#831843'],
  };
  let uid = 0;
  const id = (p) => `${p}${++uid}`;

  const art = {
    // Mock app window with sidebar + cards
    ui([bg, mid, fg], label = 'Dashboard') {
      const g = id('g');
      return `<svg class="art" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
        <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mid}"/><stop offset="1" stop-color="${bg}"/></linearGradient></defs>
        <rect width="800" height="600" fill="url(#${g})"/>
        <g transform="translate(90 80)">
          <rect width="620" height="440" rx="14" fill="${fg}" opacity=".96"/>
          <circle cx="22" cy="20" r="5" fill="${bg}" opacity=".25"/><circle cx="40" cy="20" r="5" fill="${bg}" opacity=".25"/><circle cx="58" cy="20" r="5" fill="${bg}" opacity=".25"/>
          <rect x="16" y="44" width="130" height="380" rx="8" fill="${bg}" opacity=".06"/>
          ${[0,1,2,3,4,5].map(i=>`<rect x="30" y="${62+i*28}" width="${70+((i*37)%40)}" height="9" rx="4.5" fill="${bg}" opacity="${i===1?.55:.18}"/>`).join('')}
          <text x="168" y="78" font-family="Inter" font-weight="600" font-size="20" fill="${bg}">${label}</text>
          ${[0,1,2].map(i=>`<rect x="${168+i*146}" y="98" width="134" height="84" rx="8" fill="${bg}" opacity=".07"/><rect x="${182+i*146}" y="116" width="50" height="8" rx="4" fill="${bg}" opacity=".3"/><text x="${182+i*146}" y="160" font-family="Inter" font-weight="600" font-size="24" fill="${bg}">${['2.4k','86%','$19k'][i]}</text>`).join('')}
          <rect x="168" y="198" width="426" height="210" rx="8" fill="${bg}" opacity=".05"/>
          <path d="M186 380 C230 360 250 300 300 310 S380 250 420 270 S500 220 576 228" fill="none" stroke="${mid}" stroke-width="3" stroke-linecap="round"><animate attributeName="stroke-dasharray" values="0 800;800 0" dur="2.4s" fill="freeze"/></path>
          <path d="M186 380 C230 360 250 300 300 310 S380 250 420 270 S500 220 576 228 V392 H186z" fill="${mid}" opacity=".12"/>
        </g></svg>`;
    },
    // Breathing gradient orb
    orb([bg, mid, fg]) {
      const r = id('r'), f = id('f');
      return `<svg class="art" viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice">
        <defs><radialGradient id="${r}" cx=".42" cy=".38" r=".6"><stop offset="0" stop-color="${fg}"/><stop offset=".45" stop-color="${mid}"/><stop offset="1" stop-color="${bg}" stop-opacity="0"/></radialGradient>
        <filter id="${f}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .06 0"/></filter></defs>
        <rect width="800" height="1000" fill="${bg}"/>
        <circle cx="400" cy="500" r="330" fill="url(#${r})"><animate attributeName="r" values="310;350;310" dur="6s" repeatCount="indefinite"/><animate attributeName="cx" values="380;430;380" dur="9s" repeatCount="indefinite"/></circle>
        <rect width="800" height="1000" filter="url(#${f})"/>
      </svg>`;
    },
    // Type specimen
    type([bg, mid, fg], word = 'Aa') {
      return `<svg class="art" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice">
        <rect width="800" height="800" fill="${bg}"/>
        <text x="60" y="560" font-family="Inter" font-weight="600" font-size="440" letter-spacing="-30" fill="${fg}">${word}</text>
        <text x="64" y="680" font-family="Geist Mono" font-size="22" fill="${mid}">ACHME SANS — 450 / 550 / 600</text>
        <line x1="60" y1="380" x2="740" y2="380" stroke="${mid}" stroke-dasharray="4 6"/>
        <line x1="60" y1="560" x2="740" y2="560" stroke="${mid}" stroke-dasharray="4 6"/>
        <text x="64" y="108" font-family="Geist Mono" font-size="18" fill="${mid}">01 / Identity</text>
      </svg>`;
    },
    // Motion-blur stripes
    stripes([bg, mid, fg]) {
      const rows = Array.from({ length: 14 }, (_, i) => {
        const y = 40 + i * 52, w = 120 + ((i * 97) % 380), d = 2 + (i % 5) * .6;
        return `<rect y="${y}" height="22" rx="11" width="${w}" fill="${i % 3 ? mid : fg}" opacity="${.35 + (i % 4) * .18}">
          <animate attributeName="x" values="-${w};800" dur="${d}s" begin="-${(i * .37).toFixed(2)}s" repeatCount="indefinite"/></rect>`;
      }).join('');
      return `<svg class="art" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice"><rect width="800" height="800" fill="${bg}"/>${rows}</svg>`;
    },
    // Phone mockup
    phone([bg, mid, fg], label = 'Order') {
      return `<svg class="art" viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice">
        <rect width="800" height="1000" fill="${bg}"/>
        <g transform="translate(250 130)">
          <rect width="300" height="620" rx="44" fill="${fg}"/>
          <rect x="112" y="16" width="76" height="22" rx="11" fill="${bg}" opacity=".9"/>
          <text x="28" y="96" font-family="Inter" font-weight="600" font-size="30" fill="${bg}">${label}</text>
          <rect x="28" y="120" width="244" height="170" rx="18" fill="${mid}"/>
          <circle cx="150" cy="205" r="46" fill="${fg}" opacity=".3"><animate attributeName="r" values="40;52;40" dur="3s" repeatCount="indefinite"/></circle>
          ${[0,1,2].map(i=>`<rect x="28" y="${312+i*62}" width="244" height="50" rx="12" fill="${bg}" opacity=".06"/><rect x="44" y="${330+i*62}" width="${90+i*24}" height="10" rx="5" fill="${bg}" opacity=".45"/>`).join('')}
          <rect x="28" y="520" width="244" height="56" rx="28" fill="${bg}"/><text x="150" y="555" text-anchor="middle" font-family="Inter" font-weight="550" font-size="18" fill="${fg}">Continue</text>
        </g></svg>`;
    },
    // Dot grid with rotating shape
    grid([bg, mid, fg]) {
      let dots = '';
      for (let x = 30; x < 800; x += 40) for (let y = 30; y < 600; y += 40) dots += `<circle cx="${x}" cy="${y}" r="1.6" fill="${mid}" opacity=".5"/>`;
      return `<svg class="art" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice"><rect width="800" height="600" fill="${bg}"/>${dots}
        <g transform="translate(400 300)"><g><animateTransform attributeName="transform" type="rotate" values="0;360" dur="24s" repeatCount="indefinite"/>
          <rect x="-120" y="-120" width="240" height="240" rx="56" fill="none" stroke="${fg}" stroke-width="2"/>
          <rect x="-80" y="-80" width="160" height="160" rx="36" fill="${mid}" opacity=".85"/></g>
          <circle r="22" fill="${fg}"/></g></svg>`;
    },
    // Packaging / label
    label([bg, mid, fg], word = 'Orbital') {
      return `<svg class="art" viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice">
        <rect width="800" height="1000" fill="${bg}"/>
        <ellipse cx="400" cy="860" rx="190" ry="26" fill="${fg}" opacity=".12"/>
        <path d="M250 260 Q250 220 290 220 H510 Q550 220 550 260 V820 Q550 860 510 860 H290 Q250 860 250 820z" fill="${mid}"/>
        <rect x="250" y="420" width="300" height="260" fill="${fg}"/>
        <text x="400" y="520" text-anchor="middle" font-family="Inter" font-weight="600" font-size="46" letter-spacing="-1" fill="${bg}">${word}</text>
        <text x="400" y="560" text-anchor="middle" font-family="Geist Mono" font-size="16" fill="${bg}" opacity=".6">SINGLE ORIGIN · 250G</text>
        <circle cx="400" cy="620" r="22" fill="none" stroke="${bg}" stroke-width="2"/>
        <rect x="300" y="170" width="200" height="56" rx="10" fill="${fg}" opacity=".85"/>
      </svg>`;
    },
  };

  // ---------- Content ----------
  const tiles = [
    { t: 'Northwind', s: 'Analytics dashboard', art: () => art.ui(P.ocean, 'Revenue'), ratio: 4 / 3 },
    { t: 'Halcyon', s: 'Brand identity', art: () => art.type(P.paper, 'Hc'), ratio: 1 },
    { t: 'Motion study', s: 'Speed lines', art: () => art.stripes(P.plum), ratio: 1 },
    { t: 'Orbital Coffee', s: 'Packaging', art: () => art.label(P.sand, 'Orbital'), ratio: 4 / 5 },
    { t: 'Light experiment', s: 'Gradient orb', art: () => art.orb(P.ember), ratio: 4 / 5 },
    { t: 'Mira Health', s: 'iOS app', art: () => art.phone(P.blush, 'Today'), ratio: 4 / 5 },
    { t: 'Larkspur', s: 'Logo system', art: () => art.grid(P.moss), ratio: 4 / 3 },
    { t: 'Fieldnote', s: 'Editorial type', art: () => art.type(P.ink, 'Fn'), ratio: 1 },
    { t: 'Orbital app', s: 'Ordering flow', art: () => art.phone(P.ember, 'Order'), ratio: 4 / 5 },
    { t: 'Northwind', s: 'Design system', art: () => art.grid(P.ocean), ratio: 4 / 3 },
    { t: 'Halcyon', s: 'Studio site', art: () => art.ui(P.plum, 'Projects'), ratio: 4 / 3 },
    { t: 'Ambient', s: 'Shader sketch', art: () => art.orb(P.moss), ratio: 4 / 5 },
  ];

  const projects = [
    { t: 'Northwind', d: 'Product design for a revenue analytics platform', y: '2026' },
    { t: 'Mira Health', d: 'iOS app & care-team tooling', y: '2025' },
    { t: 'Orbital Coffee', d: 'Identity, packaging & ordering app', y: '2025' },
    { t: 'Halcyon', d: 'Brand identity & studio website', y: '2024' },
    { t: 'Larkspur', d: 'Logo system & motion guidelines', y: '2024' },
    { t: 'Fieldnote', d: 'Editorial design & custom typeface', y: '2023' },
  ];
  const writing = [
    { t: 'The 80ms rule', d: 'Why the smallest delays decide how an interface feels', y: 'Oct 2026' },
    { t: 'Brands are verbs', d: 'Designing identities that move, not just sit there', y: 'Jul 2026' },
    { t: 'Prototype in the real material', d: 'Notes on building instead of drawing', y: 'Mar 2026' },
    { t: 'Building our 3D studio', d: 'How we made a little room you can walk around in', y: 'Jan 2026' },
  ];

  // ---------- Render grid ----------
  const grid = document.getElementById('grid');
  const media = (tile) => tile.img
    ? `<img src="${tile.img}" alt="${tile.t}" loading="lazy">`
    : tile.video ? `<video src="${tile.video}" autoplay muted loop playsinline></video>` : tile.art();

  const colCount = () => (window.innerWidth <= 380 ? 1 : 2);
  let currentCols = 0;
  function renderGrid() {
    const n = colCount();
    if (n === currentCols) return;
    currentCols = n;
    const cols = Array.from({ length: n }, () => { const c = document.createElement('div'); c.className = 'col'; return c; });
    const heights = new Array(n).fill(0);
    tiles.forEach((tile, i) => {
      const k = heights.indexOf(Math.min(...heights)); // masonry: shortest column
      heights[k] += 1 / tile.ratio;
      const el = document.createElement('div');
      el.className = 'tile';
      el.innerHTML = `<button class="m" style="aspect-ratio:${tile.ratio}" data-i="${i}" aria-label="Open ${tile.t} — ${tile.s}">${media(tile)}</button>
        <p class="line">${tile.t} <span>${tile.s}</span></p>`;
      cols[k].appendChild(el);
    });
    grid.replaceChildren(...cols);
    observeTiles();
  }

  let io;
  function observeTiles() {
    io?.disconnect();
    io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.dataset.in = ''; io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -40px 0px' });
    grid.querySelectorAll('.tile').forEach((t, i) => { t.style.transitionDelay = `${Math.min(i, 6) * 40}ms`; io.observe(t); });
  }

  const row = (it, href = '#') => `<li><a class="row" href="${href}"><span class="t">${it.t} <span class="arrow">→</span></span><span class="d">${it.d}</span><span class="y">${it.y}</span></a></li>`;
  document.getElementById('workList').innerHTML = projects.map((p) => row(p)).join('');
  document.getElementById('writingList').innerHTML = writing.map((p) => row(p)).join('');

  renderGrid();
  let rT; window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { renderGrid(); movePill(false); }, 120); });

  // ---------- Tabs with sliding pill ----------
  const tabs = document.getElementById('tabs');
  const pill = tabs.querySelector('.pill');
  const panels = document.querySelectorAll('.panel');
  function movePill(animate = true) {
    const active = tabs.querySelector('[data-active]');
    if (!active) return;
    if (animate) tabs.dataset.animate = ''; else delete tabs.dataset.animate;
    pill.style.width = `${active.offsetWidth}px`;
    pill.style.transform = `translateX(${active.offsetLeft}px)`;
  }
  function show(name, push = true) {
    tabs.querySelectorAll('.tab').forEach((t) => {
      const on = t.dataset.panel === name;
      t.toggleAttribute('data-active', on);
      t.setAttribute('aria-selected', on);
    });
    panels.forEach((p) => {
      const on = p.dataset.panel === name;
      p.hidden = !on;
      if (on) { delete p.dataset.in; void p.offsetWidth; p.dataset.in = ''; }
    });
    movePill(true);
    if (push) history.replaceState(null, '', name === 'index' ? location.pathname : `#${name}`);
  }
  tabs.addEventListener('click', (e) => { const t = e.target.closest('.tab'); if (t) show(t.dataset.panel); });
  document.fonts?.ready.then(() => movePill(false));
  const initial = location.hash.slice(1);
  show(['work', 'writing'].includes(initial) ? initial : 'index', false);
  movePill(false);

  // ---------- Theme ----------
  document.getElementById('themeBtn').addEventListener('click', () => {
    const root = document.documentElement;
    const isDark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = isDark ? 'light' : 'dark';
    try { localStorage.setItem('achme-theme', root.dataset.theme); } catch (e) {}
  });

  // ---------- Lightbox ----------
  const lb = document.getElementById('lightbox');
  const lbMedia = document.getElementById('lbMedia');
  const lbCap = document.getElementById('lbCap');
  let lbIndex = -1, lastFocus;
  function openLb(i) {
    lbIndex = (i + tiles.length) % tiles.length;
    const t = tiles[lbIndex];
    lbMedia.style.aspectRatio = t.ratio;
    lbMedia.innerHTML = media(t);
    lbCap.innerHTML = `${t.t} <span>${t.s} · ${lbIndex + 1}/${tiles.length}</span>`;
    if (lb.hidden) { lastFocus = document.activeElement; lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); }
  }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ''; lastFocus?.focus(); }
  grid.addEventListener('click', (e) => { const b = e.target.closest('.m'); if (b) openLb(+b.dataset.i); });
  lb.addEventListener('click', closeLb);
  document.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowRight') openLb(lbIndex + 1);
    if (e.key === 'ArrowLeft') openLb(lbIndex - 1);
  });

  // ---------- Footer signature draws in when visible ----------
  const foot = document.querySelector('.foot');
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { foot.dataset.play = ''; o.disconnect(); } }).observe(foot);
})();
