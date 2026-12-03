// =====================================================================
//  RELIC BRAWL — CARD PAINTINGS
//  Every card's artwork is a small hand-built SVG scene, run through a
//  "brush" filter + grain + vignette so it reads like a painting.
//
//  To give a new card custom art: add an entry to the `S` table below, keyed by
//  the card's id. Cards without an entry get an automatic painting from
//  their type + element, so new cards never look empty.
//  (A card's `art` emoji in cards.js is only used if you set
//   `artStyle: "emoji"` on that card.)
// =====================================================================
(() => {
  // ---------- shared filters (injected once into the page) ----------
  const DEFS = `
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <filter id="rb-paint" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="7" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="rb-grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0.05  0 0 0 0 0  0 0 0 0.26 0"/>
    </filter>
    <filter id="rb-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5"/></filter>
    <filter id="rb-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.2"/></filter>
    <filter id="rb-glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <radialGradient id="rb-vignette" cx=".5" cy=".48" r=".72">
      <stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/>
    </radialGradient>
  </defs></svg>`;
  const inject = () => { if (!document.getElementById("rb-paint")) document.body.insertAdjacentHTML("afterbegin", DEFS); };
  if (document.body) inject(); else document.addEventListener("DOMContentLoaded", inject);

  // ---------- tiny drawing kit (canvas is 100 x 80) ----------
  let uidN = 0;
  const id = () => `rb${++uidN}`;
  const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
  const rng = (seed) => () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822507) + 0x6d2b79f5) >>> 0) / 4294967296;
  const ink = 'stroke="#140a05" stroke-width=".7" stroke-linejoin="round"';

  const sky = (a, b, c) => { const g = id(); return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${a}"/><stop offset=".62" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
    <rect width="100" height="80" fill="url(#${g})"/>`; };
  const glow = (x, y, r, c, o = 0.7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}" filter="url(#rb-blur)"/>`;
  const disc = (x, y, r, c, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`;
  const stars = (seed, n, c = "#fff", yMax = 60) => {
    const R = rng(seed); let s = "";
    for (let i = 0; i < n; i++) s += `<circle cx="${(R() * 100).toFixed(1)}" cy="${(R() * yMax).toFixed(1)}" r="${(0.25 + R() * 0.6).toFixed(2)}" fill="${c}" opacity="${(0.4 + R() * 0.6).toFixed(2)}"/>`;
    return s;
  };
  const rays = (x, y, n, len, c, o = 0.25) => {
    let s = `<g opacity="${o}" fill="${c}">`;
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const a2 = a + Math.PI / n / 1.6;
      s += `<path d="M${x} ${y}L${(x + Math.cos(a) * len).toFixed(1)} ${(y + Math.sin(a) * len).toFixed(1)}L${(x + Math.cos(a2) * len).toFixed(1)} ${(y + Math.sin(a2) * len).toFixed(1)}Z"/>`; }
    return s + "</g>";
  };
  const T = (x, y, r = 0, s = 1, inner = "") => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${inner}</g>`;
  const MOUNTAINS = "M0 80V58L14 46L24 56L38 37L52 55L64 47L78 60L90 49L100 57V80Z";
  const HILLS = "M0 80V64Q20 52 40 62T80 58T100 62V80Z";
  const WAVES = "M0 63Q6 59 12 63T25 63T37 63T50 63T62 63T75 63T87 63T100 63V80H0Z";
  const DUNES = "M0 80V61Q28 49 58 62Q80 71 100 55V80Z";
  const TREES = "M0 80V60L4 50L8 60L11 46L15 60L20 52L24 62L30 48L35 62L72 62L76 49L80 60L85 44L90 60L94 51L100 60V80Z";

  // ---------- backgrounds ----------
  const BG = {
    ember: (s) => sky("#1c0303", "#b8360b", "#f6b13a") + glow(72, 44, 16, "#ffe9a0", 0.8) + disc(72, 44, 9, "#fff1c4", 0.9) + `<path d="${MOUNTAINS}" fill="#170404"/>`,
    abyss: (s) => sky("#020b24", "#0b3a6b", "#0e7490") + rays(50, -10, 9, 95, "#a5f3fc", 0.12) + stars(s, 14, "#bae6fd", 80),
    storm: (s) => sky("#0f0a1e", "#3b3b5c", "#6b7280") + glow(25, 15, 22, "#1f1b33", 0.9) + glow(78, 20, 26, "#2a2540", 0.9) + `<path d="${HILLS}" fill="#15121f"/>`,
    void: (s) => sky("#05010d", "#2a0a46", "#120324") + glow(65, 30, 24, "#7e22ce", 0.35) + glow(25, 50, 18, "#be185d", 0.25) + stars(s, 40),
    dawn: (s) => sky("#3b1f5c", "#f472b6", "#fde68a") + glow(50, 58, 26, "#fff7d6", 0.9) + rays(50, 58, 14, 90, "#fff3c4", 0.2) + `<path d="${HILLS}" fill="#7c2d55" opacity=".85"/>`,
    grove: (s) => sky("#06220f", "#1f5130", "#9fc28a") + glow(60, 40, 20, "#e8ffd0", 0.45) + `<path d="${TREES}" fill="#06180b"/>`,
    dune: (s) => sky("#1b1035", "#a8552a", "#f3c27a") + disc(30, 26, 15, "#fff1d6", 0.95) + disc(34, 22, 13, "#a8552a", 0.25) + `<path d="${DUNES}" fill="#5a2a10"/>`,
    crypt: (s) => sky("#060807", "#1c2a24", "#3c4a3e") + `<path d="M10 80V30Q22 14 34 30V80M66 80V30Q78 14 90 30V80" fill="none" stroke="#0a0f0c" stroke-width="7"/>` + glow(50, 45, 18, "#6ee7b7", 0.18),
    market: (s) => sky("#1a0d05", "#5c3415", "#a8672a") + glow(18, 22, 10, "#ffcf70", 0.8) + glow(84, 18, 9, "#ffcf70", 0.7) + `<rect y="62" width="100" height="18" fill="#2a160a"/>`,
    ice: (s) => sky("#0a1a2f", "#5aa0c8", "#e0f7ff") + `<path d="M0 80V62L10 54L18 63L30 50L42 62L56 52L70 64L84 50L100 60V80Z" fill="#d9f3ff" opacity=".9"/>` + stars(s, 10, "#fff", 50),
    forge: (s) => sky("#0d0503", "#3a1408", "#7a2e0d") + glow(50, 70, 30, "#ff7a1a", 0.6) + `<rect y="66" width="100" height="14" fill="#140804"/>`,
  };
  const ELEMENT_BG = { fire: "ember", water: "abyss", earth: "dune", wind: "storm", light: "dawn", dark: "void" };

  // ---------- objects ----------
  const O = {
    sword: (blade = "#e5e7eb", guard = "#c08a2e") => `
      <path d="M-2.6 0L-2.6-31L0-38L2.6-31L2.6 0Z" fill="${blade}" ${ink}/>
      <path d="M0-35V-2" stroke="#fff" stroke-width=".7" opacity=".75"/>
      <rect x="-9.5" y="0" width="19" height="3.2" rx="1.4" fill="${guard}" ${ink}/>
      <rect x="-1.7" y="3.2" width="3.4" height="9" fill="#3b1a0a" ${ink}/>
      <circle cy="13.6" r="2.5" fill="${guard}" ${ink}/>`,
    axe: () => `
      <rect x="-1.6" y="-30" width="3.2" height="46" rx="1" fill="#5b3a1e" ${ink}/>
      <path d="M1-29Q18-36 21-18Q18-3 1-9Z" fill="#a8b0bb" ${ink}/>
      <path d="M18.5-31Q23-18 18.5-5" stroke="#f8fafc" stroke-width="1.1" fill="none"/>`,
    spear: (tip = "#bfe9ff") => `
      <rect x="-1.1" y="-14" width="2.2" height="56" fill="#6b4423" ${ink}/>
      <path d="M0-34L5-18L0-12L-5-18Z" fill="${tip}" ${ink}/>
      <path d="M-3-12H3" stroke="#c08a2e" stroke-width="2"/>`,
    maul: () => `
      <rect x="-1.6" y="-10" width="3.2" height="44" fill="#4a2f17" ${ink}/>
      <rect x="-14" y="-26" width="28" height="17" rx="2" fill="#78716c" ${ink}/>
      <path d="M-14-21H14M-14-14H14" stroke="#44403c" stroke-width="1"/>
      <path d="M-9-26V-9M9-26V-9" stroke="#a8a29e" stroke-width="1"/>`,
    bow: () => `
      <path d="M-4-30Q16 0-4 30" fill="none" stroke="#7c4a1f" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M-4-30V30" stroke="#f5f5f4" stroke-width=".6"/>
      <path d="M-10 0H26" stroke="#d6d3d1" stroke-width="1.2"/><path d="M26 0L21-3L21 3Z" fill="#fde047" filter="url(#rb-glow)"/>`,
    fang: () => `
      <path d="M-12-26Q4-28 10-18Q4 4-4 28Q-6 4-12-26Z" fill="#f5efe0" ${ink}/>
      <path d="M-6-20Q0-8-3 18" stroke="#d6cdb4" stroke-width="1.4" fill="none"/>
      <path d="M-4 28q-1.5 4 0 6q1.5-2 0-6M3 12q-1.5 4 0 6q1.5-2 0-6" fill="#84cc16" filter="url(#rb-glow)"/>`,
    chakram: (c = "#e2e8f0") => `
      <circle r="11" fill="none" stroke="${c}" stroke-width="3" ${ink}/>
      ${[0, 60, 120, 180, 240, 300].map((a) => `<path transform="rotate(${a})" d="M-2.5-12L0-17L2.5-12Z" fill="${c}" ${ink}/>`).join("")}`,
    roundShield: (face = "#8b5a2b", rim = "#4a2c10") => `
      <circle r="17" fill="${face}" stroke="${rim}" stroke-width="3"/>
      <path d="M-16-6H16M-17 0H17M-16 6H16" stroke="#5c3a1a" stroke-width=".8" opacity=".7"/>
      <circle r="4.5" fill="#c9ccd1" ${ink}/>`,
    kite: (face = "#1e3a8a", trim = "#e5e7eb", emblem = "") => `
      <path d="M0-19L15-14Q15 6 0 20Q-15 6-15-14Z" fill="${face}" stroke="${trim}" stroke-width="2.2"/>
      <path d="M0-19L15-14Q15 6 0 20Q-15 6-15-14Z" fill="none" ${ink}/>${emblem}`,
    flask: (liquid = "#dc2626", glass = "#e0f2fe") => `
      <path d="M-3.5-18H3.5V-9Q13-5 13 5Q13 16 0 16Q-13 16-13 5Q-13-5-3.5-9Z" fill="${glass}" opacity=".35" ${ink}/>
      <path d="M-12 3Q0 7 12 3Q13 15 0 15Q-13 15-12 3Z" fill="${liquid}" opacity=".95"/>
      <rect x="-4.5" y="-22" width="9" height="5" rx="1" fill="#8b5a2b" ${ink}/>
      <path d="M-7-3Q-9 3-7 8" stroke="#fff" stroke-width="1.2" opacity=".7" fill="none"/>`,
    gem: (c = "#22d3ee") => `
      <path d="M0-18L12-4L0 18L-12-4Z" fill="${c}" ${ink}/>
      <path d="M0-18L5-4L0 18L-5-4Z" fill="#fff" opacity=".25"/>
      <path d="M-12-4H12" stroke="#fff" stroke-width=".6" opacity=".6"/>`,
    heart: (c = "#ef4444") => `<path d="M0 14C-18 2-14-14-4-12Q-1-11 0-7Q1-11 4-12C14-14 18 2 0 14Z" fill="${c}" ${ink}/>
      <path d="M-8-8Q-11-4-8 0" stroke="#fff" stroke-width="1.3" opacity=".6" fill="none"/>`,
    eye: (iris = "#a855f7") => `
      <path d="M-20 0Q0-16 20 0Q0 16-20 0Z" fill="#f8f4e8" ${ink}/>
      <circle r="7.5" fill="${iris}" ${ink}/><circle r="3.4" fill="#0b0412"/><circle cx="-2.2" cy="-2.4" r="1.4" fill="#fff"/>`,
    flame: (s = 1) => `<g transform="scale(${s})">
      <path d="M0 16Q-14 8-9-6Q-6-14 0-22Q2-12 8-10Q14 0 10 8Q6 16 0 16Z" fill="#dc2626"/>
      <path d="M0 15Q-8 9-5 0Q-3-6 0-12Q3-4 6-2Q8 6 5 10Q3 15 0 15Z" fill="#f97316"/>
      <path d="M0 14Q-4 10-2 4Q0 0 1-4Q4 2 4 6Q4 12 0 14Z" fill="#fde047"/></g>`,
    bolt: (c = "#fde047") => `<path d="M2-30L-10 2H-1L-6 30L12-6H3L10-30Z" fill="${c}" stroke="#fff" stroke-width=".8" filter="url(#rb-glow)"/>`,
    skull: (c = "#e7e5d8") => `
      <path d="M-11 2Q-14-14 0-15Q14-14 11 2Q10 7 6 8V13H-6V8Q-10 7-11 2Z" fill="${c}" ${ink}/>
      <ellipse cx="-5" cy="-2" rx="3.5" ry="4" fill="#111"/><ellipse cx="5" cy="-2" rx="3.5" ry="4" fill="#111"/>
      <path d="M0 3L-2 7H2Z" fill="#111"/><path d="M-4 10V13M0 10V13M4 10V13" stroke="#111" stroke-width=".8"/>`,
    moon: (r = 14, c = "#f8f1d8") => `<circle r="${r}" fill="${c}"/><circle cx="-${r * 0.3}" cy="-${r * 0.2}" r="${r * 0.22}" fill="#000" opacity=".08"/>
      <circle cx="${r * 0.35}" cy="${r * 0.3}" r="${r * 0.15}" fill="#000" opacity=".08"/><circle cx="${r * 0.1}" cy="-${r * 0.5}" r="${r * 0.1}" fill="#000" opacity=".08"/>`,
    hand: (c = "#6b6f76") => `
      <path d="M-9 24V2Q-12-2-10-6Q-8-8-6-5V-14Q-6-17-3.5-17Q-1-17-1-14V-17Q-1-20 1.5-20Q4-20 4-17V-14Q4-17 6.5-17Q9-17 9-14V-9Q9-11 11-11Q13.5-11 13-8L11 6Q10 12 6 16V24Z" fill="${c}" ${ink}/>`,
    coin: (x, y, r = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#facc15" stroke="#854d0e" stroke-width=".6"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.3}" fill="#fff8" />`,
    swirl: (c = "#e5e7eb", o = 0.5) => `<path d="M-20 0Q-20-14-4-14Q12-14 12-2Q12 8 2 8Q-6 8-6 0Q-6-6 0-6" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" opacity="${o}"/>`,
    hood: (c = "#0b0612", eyes = "#f43f5e") => `
      <path d="M0-24Q-16-22-18 2Q-20 20-26 28H26Q20 20 18 2Q16-22 0-24Z" fill="${c}" ${ink}/>
      <path d="M0-14Q-9-12-9 0Q-9 8 0 10Q9 8 9 0Q9-12 0-14Z" fill="#000"/>
      <circle cx="-3.5" cy="-1" r="1.4" fill="${eyes}" filter="url(#rb-glow)"/><circle cx="3.5" cy="-1" r="1.4" fill="${eyes}" filter="url(#rb-glow)"/>`,
    scroll: () => `
      <path d="M-18-10H14V10H-18Z" fill="#f3e3b5" ${ink}/>
      <rect x="-22" y="-12" width="5" height="24" rx="2.5" fill="#c89a55" ${ink}/>
      <path d="M-13-5H8M-13 0H10M-13 5H4" stroke="#7c5a2a" stroke-width=".8"/>`,
    pouch: () => `
      <path d="M-12-4Q-16 16 0 17Q16 16 12-4Q8-8 6-9L8-14H-8L-6-9Q-8-8-12-4Z" fill="#7c4a1f" ${ink}/>
      <path d="M-7-9H7" stroke="#e7c46a" stroke-width="1.6"/>`,
    hook: () => `
      <rect x="-1" y="-30" width="2" height="20" fill="#9ca3af"/>
      <path d="M0-12V4M0 4Q-10 4-10-6M0 4Q10 4 10-6M0 4Q0 12-7 12" fill="none" stroke="#cbd5e1" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M0-12V4M0 4Q-10 4-10-6M0 4Q10 4 10-6M0 4Q0 12-7 12" fill="none" stroke="#1e293b" stroke-width=".6"/>`,
    vest: (c = "#8b5a2b") => `
      <path d="M-14-16L-6-20Q0-14 6-20L14-16L16 18H-16Z" fill="${c}" ${ink}/>
      <path d="M0-14V18" stroke="#3b2210" stroke-width="1"/>
      ${[-8, -2, 4, 10].map((y) => `<circle cx="2.5" cy="${y}" r=".9" fill="#d6b36a"/>`).join("")}
      <path d="M-14-6H-4M4-6H14" stroke="#5c3a1a" stroke-width=".8" stroke-dasharray="1.5 1.2"/>`,
    plate: () => `
      <path d="M-16-14Q-8-20 0-16Q8-20 16-14L13 12Q0 20-13 12Z" fill="#9aa3ad" ${ink}/>
      <path d="M0-16V16" stroke="#e5e7eb" stroke-width="1.2"/><path d="M-12-2Q0 4 12-2M-11 6Q0 12 11 6" stroke="#4b5563" stroke-width="1" fill="none"/>
      <path d="M-16-14L-22-8L-18-2M16-14L22-8L18-2" fill="#7b8590" ${ink}/>`,
    tower: () => `
      <path d="M-15-22H-10V-18H-5V-22H0V-18H5V-22H10V-18H15V-22H18V22Q0 28-18 22V-22Z" fill="#57534e" ${ink}/>
      ${[-12, -4, 4, 12].map((y) => `<path d="M-18 ${y}H18" stroke="#3a3632" stroke-width=".8"/>`).join("")}
      <path d="M-6 22V10Q0 4 6 10V22" fill="#1c1917"/>
      <path d="M-12-22V-34L-4-31L-12-28" fill="#dc2626" stroke="#111" stroke-width=".5"/>`,
    jar: (c) => `
      <path d="M-7-12H7L9-7Q14 0 12 10Q10 16 0 16Q-10 16-12 10Q-14 0-9-7Z" fill="#9a6b3f" ${ink}/>
      <rect x="-8" y="-15" width="16" height="4" rx="1" fill="#5c3a1a" ${ink}/>
      <path d="M-10 2H10" stroke="${c}" stroke-width="3"/>`,
    rune: (c = "#a78bfa") => `<g fill="none" stroke="${c}" filter="url(#rb-glow)">
      <circle r="20" stroke-width="1.4"/><circle r="15" stroke-width=".8"/>
      <path d="M0-15L13 7.5L-13 7.5Z" stroke-width="1"/><path d="M0 15L-13-7.5L13-7.5Z" stroke-width="1"/>
      ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path transform="rotate(${a}) translate(0 -17.5)" d="M-1.2-1.5L0 1.5L1.2-1.5M0-1.5V1.5" stroke-width=".7"/>`).join("")}
      <circle r="3" fill="${c}"/></g>`,
    mirror: (inner) => { const c = id(); return `
      <defs><clipPath id="${c}"><ellipse rx="12" ry="17"/></clipPath></defs>
      <ellipse rx="15" ry="20" fill="#c9a227" ${ink}/>
      <g clip-path="url(#${c})">${inner}</g>
      <ellipse rx="12" ry="17" fill="none" stroke="#7a5d10" stroke-width="1"/>
      <path d="M-6-12Q-9-4-6 4" stroke="#fff" stroke-width="1.4" opacity=".55" fill="none"/>`; },
    sprout: () => `
      <path d="M0 18Q-2 4 0-6Q2-14 0-20" stroke="#4d7c0f" stroke-width="2" fill="none"/>
      <path d="M0-6Q-14-10-14-20Q-2-18 0-6Z" fill="#84cc16" ${ink}/><path d="M0-12Q12-14 13-24Q2-24 0-12Z" fill="#a3e635" ${ink}/>
      <path d="M0 4Q10 2 14-6Q4-8 0 4Z" fill="#65a30d" ${ink}/>`,
    drop: (c = "#7dd3fc") => `<path d="M0-18Q12-2 10 6Q8 16 0 16Q-8 16-10 6Q-12-2 0-18Z" fill="${c}" ${ink}/>
      <path d="M-5 2Q-6 8-2 11" stroke="#fff" stroke-width="1.5" opacity=".7" fill="none"/>`,
    snake: (c = "#16a34a") => `<path d="M-14 14Q-20 4-8 2Q6 0 2-8Q-2-14 8-16" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="9" cy="-16" r="2.6" fill="${c}"/><circle cx="10" cy="-16.6" r=".6" fill="#fde047"/>`,
  };

  // ---------- the paintings, one per card ----------
  const S = {
    // Weapons
    dagger: (s) => BG.void(s) + glow(55, 34, 26, "#fff2c0", 0.35) + T(55, 34, 0, 1, O.moon(22)) + T(50, 32, -35, 0.95, O.sword("#b9a38a", "#7a4a1a"))
      + `<path d="M44 26L41 22M47 24L46 19" stroke="#fff" stroke-width=".7" opacity=".6"/>`,
    whetstone: (s) => BG.forge(s) + T(50, 58, 0, 1, `<path d="M-22 6L-18-6H18L22 6Z" fill="#6b6b73" ${ink}/><path d="M-18-6H18" stroke="#9ca3af"/>`)
      + T(44, 44, -60, 0.9, O.sword()) + stars(s, 12, "#ffb347", 50) + glow(52, 48, 8, "#ffd27a", 0.9),
    emberoil: (s) => BG.ember(s) + T(50, 46, 0, 1.2, O.jar("#f97316")) + T(50, 26, 0, 0.8, O.flame()) + glow(50, 30, 10, "#ff9a3c", 0.6),
    frostoil: (s) => BG.ice(s) + T(50, 46, 0, 1.2, O.jar("#38bdf8")) + T(50, 24, 0, 0.9, `<path d="M0-8V8M-7-4L7 4M-7 4L7-4" stroke="#e0f7ff" stroke-width="2" stroke-linecap="round" filter="url(#rb-glow)"/>`),
    sword: (s) => BG.abyss(s) + `<path d="${WAVES}" fill="#062c4a"/>` + T(50, 66, 0, 1.1, O.hand()) + T(50, 46, 0, 1.15, O.sword()) + glow(50, 10, 8, "#e0f2fe", 0.6),
    axe: (s) => sky("#1a1030", "#6d3b2b", "#d08a4a") + `<path d="M0 80V40L30 20L50 46L70 18L100 40V80Z" fill="#2b1a14"/>`
      + `<path d="M50 46L47 58L52 66L48 80" stroke="#f59e0b" stroke-width="1.6" fill="none" filter="url(#rb-glow)"/>` + T(56, 40, 20, 1.15, O.axe()),
    flame: (s) => BG.ember(s) + `<path d="M30 80L44 52H56L70 80Z" fill="#2a0707"/>` + glow(50, 50, 12, "#ff6a00", 0.9)
      + T(50, 46, 0, 1.15, O.sword("#ffb347", "#7f1d1d")) + T(50, 16, 0, 0.7, O.flame()),
    frost: (s) => BG.ice(s) + T(54, 50, 0, 1, `<path d="M-14 14L-8-16L2-6L8-20L16 14Z" fill="#a5f3fc" opacity=".9" ${ink}/><path d="M-8-16L0 14M8-20L4 14" stroke="#fff" stroke-width=".7" opacity=".8"/>`)
      + T(44, 44, 35, 1, O.spear("#e0f2fe")) + stars(s, 14, "#fff", 80),
    maul: (s) => BG.dune(s) + `<path d="M30 80L40 64L52 70L62 62L72 80Z" fill="#3a1a08"/><path d="M44 66L50 74L46 80M58 66L54 74" stroke="#f3c27a" stroke-width="1" fill="none"/>`
      + T(54, 44, -25, 1.1, O.maul()),
    bow: (s) => BG.storm(s) + T(70, 10, 10, 0.6, O.bolt()) + T(42, 42, -10, 1.05, O.bow()) + glow(66, 40, 6, "#fde047", 0.7),
    fang: (s) => sky("#020804", "#0f2a14", "#2d4a1c") + T(70, 24, 0, 0.9, O.eye("#84cc16")) + T(42, 44, -15, 1.05, O.fang())
      + `<path d="M0 80V70Q25 64 50 72T100 68V80Z" fill="#081a08"/>`,
    ghost: (s) => BG.crypt(s) + glow(50, 40, 18, "#a7f3d0", 0.35) + `<g opacity=".55">${T(50, 46, 15, 1.2, O.sword("#d1fae5", "#6ee7b7"))}</g>`
      + T(36, 30, 0, 1, `<path d="M-6 10Q-8-8 0-10Q8-8 6 10L3 7L0 10L-3 7Z" fill="#ecfdf5" opacity=".7"/><circle cx="-2" cy="-3" r="1" fill="#064e3b"/><circle cx="2" cy="-3" r="1" fill="#064e3b"/>`),
    chakram: (s) => BG.void(s) + T(50, 42, 0, 1, `<circle r="13" fill="#3b82f6"/><path d="M-13 0Q0 6 13 0" stroke="#1e3a8a" stroke-width="3" fill="none"/><circle cx="-4" cy="-5" r="3" fill="#93c5fd" opacity=".6"/>`)
      + `<ellipse cx="50" cy="42" rx="30" ry="9" fill="none" stroke="#e2e8f0" stroke-width=".6" opacity=".5"/>` + T(22, 44, 20, 0.6, O.chakram()) + T(78, 38, -10, 0.6, O.chakram("#cbd5e1")),
    sunlance: (s) => BG.dawn(s) + T(50, 16, 0, 0.55, O.eye("#f59e0b")) + rays(50, 16, 12, 22, "#fff7c2", 0.5)
      + `<path d="M47 24L53 24L58 80H42Z" fill="#fff7c2" opacity=".75" filter="url(#rb-soft)"/>` + T(50, 52, 0, 0.9, O.spear("#fde047")),

    // Armor
    buckler: (s) => BG.grove(s) + T(50, 46, 0, 1.15, O.roundShield()) + T(50, 26, 0, 0.6, O.sprout()),
    vest: (s) => BG.market(s) + T(50, 42, 0, 1.2, O.vest()) + T(50, 18, 0, 1, `<path d="M-8 0H8" stroke="#3b2210" stroke-width="1.6"/><path d="M0 0V6" stroke="#3b2210"/>`),
    plate: (s) => sky("#111827", "#374151", "#9ca3af") + glow(50, 30, 22, "#f3f4f6", 0.35) + T(50, 44, 0, 1.25, O.plate()),
    tower: (s) => BG.storm(s) + T(76, 10, -15, 0.5, O.bolt()) + T(48, 48, 0, 1.25, O.tower()),
    cloak_f: (s) => BG.ember(s) + T(50, 46, 0, 1, O.hood("#7f1d1d", "#fde047")) + T(50, 70, 0, 1.1, O.flame()) + glow(50, 60, 14, "#ff7a1a", 0.5),
    cloak_w: (s) => BG.abyss(s) + T(50, 42, 0, 1.2, O.kite("#0e7490", "#a5f3fc", `<path d="M-10 0Q-5-4 0 0T10 0M-10 6Q-5 2 0 6T10 6" stroke="#e0f7ff" stroke-width="1.4" fill="none"/>`)),
    cloak_e: (s) => BG.grove(s) + `<path d="M30 80Q36 62 44 64M70 80Q64 62 56 64M50 80V66" stroke="#3f2a14" stroke-width="3" fill="none"/>`
      + T(50, 42, 0, 1.15, O.kite("#5b3a1a", "#a3e635", `<path d="M0-10V12M0 0L-7-6M0 4L7-3" stroke="#a3e635" stroke-width="1.6" fill="none"/>`)),
    cloak_a: (s) => BG.storm(s) + T(28, 30, 0, 0.8, O.swirl("#e5e7eb", 0.5)) + T(74, 22, 0, 0.6, O.swirl("#e5e7eb", 0.4))
      + T(50, 46, 0, 1.15, `<path d="M-14-18Q0-24 14-18Q22 4 30 18Q10 10 0 22Q-10 10-30 18Q-22 4-14-18Z" fill="#6366f1" ${ink}/><path d="M-6-18Q0-8 6-18" stroke="#c7d2fe" stroke-width="1.4" fill="none"/>`),
    rune: (s) => BG.void(s) + T(50, 40, 0, 1.25, O.rune("#c4b5fd")) + glow(50, 40, 12, "#8b5cf6", 0.5),
    mirror: (s) => BG.dawn(s) + T(50, 40, 0, 1.3, O.mirror(`<rect x="-15" y="-20" width="30" height="40" fill="#0b0423"/>${stars(s, 14, "#fff", 80).replace(/cx="([\d.]+)"/g, (m, x) => `cx="${(x * 0.3 - 15).toFixed(1)}"`).replace(/cy="([\d.]+)"/g, (m, y) => `cy="${(y * 0.5 - 20).toFixed(1)}"`)}<circle cx="3" cy="-6" r="5" fill="#f8f1d8"/>`)),
    veil: (s) => BG.void(s) + T(50, 46, 0, 1.25, O.hood("#120821", "#c084fc")) + glow(50, 40, 20, "#581c87", 0.3),

    // Spells
    firebolt: (s) => sky("#0b0414", "#3b0a0a", "#7c2d12") + stars(s, 20) + `<path d="M8 10Q40 30 62 50" stroke="#fb923c" stroke-width="6" opacity=".35" filter="url(#rb-soft)" fill="none"/>`
      + glow(64, 50, 14, "#ff7a1a", 0.9) + T(64, 50, 135, 1, O.flame()),
    iceshard: (s) => BG.ice(s) + T(50, 46, 0, 1, `<path d="M0-26L7-4L0 22L-7-4Z" fill="#bae6fd" ${ink}/><path d="M-16-14L-6-2L-14 14L-20 0Z" fill="#7dd3fc" ${ink}/><path d="M16-16L22 0L14 14L8-2Z" fill="#e0f2fe" ${ink}/>`) + glow(50, 40, 10, "#fff", 0.5),
    thunder: (s) => BG.storm(s) + T(36, 36, 8, 1.1, O.bolt()) + T(70, 30, -12, 0.7, O.bolt("#e0e7ff")) + glow(40, 70, 14, "#fde047", 0.5),
    leech: (s) => BG.void(s) + T(70, 18, 0, 0.6, O.moon(16, "#fca5a5")) + T(46, 44, 0, 1.25, O.heart("#991b1b"))
      + `<path d="M40 50l1.6 6 1.6-6M50 50l1.6 6 1.6-6" fill="#f8fafc" ${ink}/><path d="M41.5 58q-1 4 0 5q1-1 0-5" fill="#dc2626"/>`,
    plague: (s) => BG.crypt(s) + glow(50, 34, 24, "#65a30d", 0.55) + T(50, 36, 0, 1.15, O.skull("#d9f99d"))
      + `<path d="M0 80V66H10V60H18V68H30V58L36 54L42 58V70H60V62H70V80Z" fill="#050806"/>`,
    hex: (s) => BG.void(s) + T(50, 54, 0, 1.4, O.hand("#3b1d5a")) + T(50, 38, 0, 0.6, O.eye("#e879f9")) + glow(50, 38, 9, "#e879f9", 0.6),
    nova: (s) => BG.dawn(s) + rays(50, 38, 18, 70, "#fff", 0.35) + glow(50, 38, 22, "#fff7c2", 1) + disc(50, 38, 14, "#fde68a") + T(50, 38, 0, 0.6, O.eye("#f59e0b")),
    mist: (s) => BG.grove(s) + T(30, 50, 0, 1, O.swirl("#f1f5f9", 0.55)) + T(66, 40, 180, 0.9, O.swirl("#f1f5f9", 0.5))
      + `<rect y="44" width="100" height="36" fill="#e2e8f0" opacity=".35" filter="url(#rb-blur)"/>` + disc(46, 44, 1, "#fde047") + disc(50, 44, 1, "#fde047") + disc(74, 58, 0.8, "#fde047") + disc(77, 58, 0.8, "#fde047"),
    mend: (s) => BG.dawn(s) + glow(50, 40, 18, "#fecdd3", 0.9) + T(50, 42, 0, 1.3, O.heart("#f43f5e"))
      + T(50, 38, 0, 1, `<rect x="-2" y="-9" width="4" height="18" fill="#fff"/><rect x="-9" y="-2" width="18" height="4" fill="#fff"/>`),
    rejuv: (s) => BG.grove(s) + glow(50, 40, 16, "#bef264", 0.6) + T(50, 46, 0, 1.25, O.sprout()) + stars(s, 16, "#d9f99d", 70),
    purify: (s) => BG.abyss(s) + glow(50, 38, 16, "#e0f2fe", 0.8) + T(50, 40, 0, 1.3, O.drop("#bae6fd")) + rays(50, 40, 8, 30, "#fff", 0.3),

    // Items
    potion: (s) => BG.market(s) + T(50, 44, 0, 1.4, O.flask("#dc2626")) + glow(50, 52, 10, "#f87171", 0.5),
    elixir: (s) => BG.void(s) + T(50, 44, 0, 1.4, O.flask("#7c3aed")) + T(50, 50, 0, 1, stars(s, 10, "#fff", 10).replace(/cx="([\d.]+)"/g, (m, x) => `cx="${(x * 0.2 - 10).toFixed(1)}"`)) + glow(50, 50, 12, "#c084fc", 0.6),
    crystal: (s) => BG.abyss(s) + `<rect y="58" width="100" height="22" fill="#082f49"/>` + T(50, 34, 0, 1.1, O.gem("#22d3ee")) + `<g opacity=".35" transform="translate(50 82) scale(1 -.6)">${O.gem("#22d3ee")}</g>` + glow(50, 34, 12, "#67e8f9", 0.6),
    pouch: (s) => BG.market(s) + T(40, 34, -15, 1.1, O.pouch())
      + [[52, 40], [56, 47], [53, 54], [58, 60], [54, 66], [60, 70], [50, 72], [64, 74], [46, 75]].map(([x, y]) => O.coin(x, y, 2.6)).join("") + glow(56, 60, 10, "#facc15", 0.35),
    gloves: (s) => BG.crypt(s) + `<path d="M0 0H100V80H0Z" fill="#000" opacity=".35"/>` + T(56, 52, -30, 1.2, O.hand("#2a2f36")) + O.coin(30, 30, 3.5) + O.coin(36, 34, 3) + glow(32, 32, 8, "#facc15", 0.5),
    hook: (s) => BG.void(s) + T(66, 26, 0, 1, O.moon(13)) + `<path d="M0 80Q30 40 60 32" stroke="#a8a29e" stroke-width="1" fill="none"/>` + T(62, 34, -30, 0.9, O.hook()),
    scroll: (s) => BG.void(s) + T(42, 46, -10, 1.3, O.scroll()) + `<path d="M58 40Q80 20 96 30" stroke="#c4b5fd" stroke-width="10" opacity=".25" filter="url(#rb-soft)" fill="none"/>` + stars(s + 1, 18, "#fde68a", 40),
    antidote: (s) => BG.grove(s) + T(50, 44, 0, 1.3, O.flask("#22c55e")) + T(50, 44, 0, 1, O.snake("#15803d")),
  };

  // ---------- automatic paintings for cards without a scene ----------
  function autoScene(card, s) {
    const bgKey = ELEMENT_BG[card.element] || ({ weapon: "forge", armor: "crypt", spell: "void", item: "market" })[card.type] || "void";
    const tint = ({ fire: "#f97316", water: "#38bdf8", earth: "#a16207", wind: "#a5b4fc", light: "#fde047", dark: "#a855f7" })[card.element] || "#e5e7eb";
    const R = rng(s), tilt = Math.round(R() * 40 - 20);
    const obj = {
      weapon: () => T(50, 44, tilt, 1.1, [O.sword(), O.axe(), O.spear(tint), O.maul()][s % 4]),
      armor: () => T(50, 42, 0, 1.15, s % 2 ? O.kite("#334155", tint) : O.roundShield()),
      spell: () => glow(50, 40, 18, tint, 0.7) + T(50, 40, 0, 1.1, O.rune(tint)),
      item: () => T(50, 44, 0, 1.3, O.flask(tint)),
    }[card.type] || (() => T(50, 40, 0, 1, O.gem(tint)));
    return BG[bgKey](s) + obj();
  }

  window.renderCardArt = function (card) {
    const s = hash(card.id || card.name);
    const scene = (S[card.id] || ((sd) => autoScene(card, sd)))(s);
    return `<svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid slice" class="painting">
      <g filter="url(#rb-paint)">${scene}</g>
      <rect width="100" height="80" filter="url(#rb-grain)"/>
      <rect width="100" height="80" fill="url(#rb-vignette)"/>
      <rect x=".6" y=".6" width="98.8" height="78.8" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="1.2"/>
    </svg>`;
  };
})();
