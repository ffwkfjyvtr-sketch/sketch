// =====================================================================
//  SKETCH — CARD PAINTINGS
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
  const ELEMENT_BG = { fire: "ember", water: "abyss", wood: "grove", earth: "dune", light: "dawn", dark: "void" };

  // ---------- objects ----------
  // A studded club; `gem` gives the head diamond facets instead of studs.
  const club = (head, shine, gem = false) => `
    <path d="M-2.2 22L-2.2-2L2.2-2L2.2 22Z" fill="#6b3f1d" ${ink}/>
    <path d="M-2.4 14H2.4M-2.4 17H2.4M-2.4 20H2.4" stroke="#3b2210" stroke-width=".8"/>
    <path d="M-7-2Q-10-16 0-24Q10-16 7-2Q0 1-7-2Z" fill="${head}" ${ink}/>
    <path d="M-4-6Q-6-15 0-20" stroke="${shine}" stroke-width="1.4" opacity=".8" fill="none"/>
    ${gem
      ? `<path d="M0-24L-3-12L0-2M0-24L3-12L0-2M-8-8L-3-12L3-12L8-8" stroke="${shine}" stroke-width=".6" fill="none" opacity=".9"/>`
      : [[-5, -8], [5, -9], [0, -14], [-3, -18], [4, -17]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="${shine}" stroke="#140a05" stroke-width=".4"/>`).join("")}`;
  // A devil face, centred on 0,0. horn = how big the horns are, fangs = show fangs.
  const devil = (skin, hornC, eye, horn = 1, fangs = false) => `
    <path d="M-30-30Q${-50 * horn}${-80 * horn} ${-22 - 14 * horn}${-90 * horn}Q${-30 - 6 * horn}${-60 * horn}-14-44Z" fill="${hornC}" stroke="#000" stroke-width="3"/>
    <path d="M30-30Q${50 * horn}${-80 * horn} ${22 + 14 * horn}${-90 * horn}Q${30 + 6 * horn} ${-60 * horn} 14-44Z" fill="${hornC}" stroke="#000" stroke-width="3"/>
    <path d="M0-60C-60-60-70 0-54 40C-40 76 40 76 54 40C70 0 60-60 0-60Z" fill="${skin}" stroke="#000" stroke-width="4"/>
    <path d="M-42-8L-8 4M42-8L8 4" stroke="#000" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="-24" cy="12" rx="12" ry="8" fill="${eye}"/><ellipse cx="24" cy="12" rx="12" ry="8" fill="${eye}"/>
    <ellipse cx="-23" cy="13" rx="2.6" ry="6" fill="#000"/><ellipse cx="25" cy="13" rx="2.6" ry="6" fill="#000"/>
    <path d="M-36 38Q0 66 36 38Q0 52-36 38Z" fill="#1a0000" stroke="#000" stroke-width="3"/>
    ${fangs ? `<path d="M-22 42L-17 54L-12 44M12 44L17 54L22 42" fill="#fff8e1" stroke="#000" stroke-width="1.5"/>` : ""}`;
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
    maul: (s) => BG.dune(s) + `<path d="M30 80L40 64L52 70L62 62L72 80Z" fill="#3a1a08"/><path d="M44 66L50 74L46 80M58 66L54 74" stroke="#f3c27a" stroke-width="1" fill="none"/>`
      + T(54, 44, -25, 1.1, O.maul()),
    bow: (s) => BG.grove(s) + T(42, 42, -10, 1.05, O.bow()) + glow(66, 40, 6, "#fbbf24", 0.5),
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
    cloak_a: (s) => BG.grove(s) + T(28, 30, 0, 0.8, O.swirl("#fcd34d", 0.4)) + T(74, 22, 0, 0.6, O.swirl("#fcd34d", 0.3))
      + T(50, 46, 0, 1.15, `<path d="M-14-18Q0-24 14-18Q22 4 30 18Q10 10 0 22Q-10 10-30 18Q-22 4-14-18Z" fill="#6366f1" ${ink}/><path d="M-6-18Q0-8 6-18" stroke="#c7d2fe" stroke-width="1.4" fill="none"/>`),
    rune: (s) => BG.void(s) + T(50, 40, 0, 1.25, O.rune("#c4b5fd")) + glow(50, 40, 12, "#8b5cf6", 0.5),
    mirror: (s) => BG.dawn(s) + T(50, 40, 0, 1.3, O.mirror(`<rect x="-15" y="-20" width="30" height="40" fill="#0b0423"/>${stars(s, 14, "#fff", 80).replace(/cx="([\d.]+)"/g, (m, x) => `cx="${(x * 0.3 - 15).toFixed(1)}"`).replace(/cy="([\d.]+)"/g, (m, y) => `cy="${(y * 0.5 - 20).toFixed(1)}"`)}<circle cx="3" cy="-6" r="5" fill="#f8f1d8"/>`)),

    // Spells
    firebolt: (s) => sky("#0b0414", "#3b0a0a", "#7c2d12") + stars(s, 20) + `<path d="M8 10Q40 30 62 50" stroke="#fb923c" stroke-width="6" opacity=".35" filter="url(#rb-soft)" fill="none"/>`
      + glow(64, 50, 14, "#ff7a1a", 0.9) + T(64, 50, 135, 1, O.flame()),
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

    // Clubs: a studded club, the head in copper / silver / diamond.
    copperclub: (s) => BG.forge(s) + glow(52, 30, 12, "#f59e0b", 0.35)
      + T(52, 44, 24, 1.15, club("#b8682f", "#e8a36a")),
    silverclub: (s) => sky("#0a1020", "#2a3550", "#56627e") + stars(s, 16, "#e2e8f0", 45) + T(78, 16, 0, 0.6, O.moon(10, "#eef2f7"))
      + glow(46, 32, 13, "#e2e8f0", 0.3) + T(46, 44, -20, 1.15, club("#b9c2cf", "#f3f6fa")),
    diamondclub: (s) => BG.crypt(s) + `<path d="M0 0H100V80H0Z" fill="#000" opacity=".3"/>` + glow(50, 28, 18, "#67e8f9", 0.5)
      + T(50, 44, 12, 1.15, club("#7dd3fc", "#e0fbff", true))
      + `<g fill="#e0fbff">${[[30, 20], [70, 18], [74, 40], [26, 44], [62, 10]].map(([x, y]) => `<path d="M${x} ${y - 3}L${x + 0.8} ${y - 0.8}L${x + 3} ${y}L${x + 0.8} ${y + 0.8}L${x} ${y + 3}L${x - 0.8} ${y + 0.8}L${x - 3} ${y}L${x - 0.8} ${y - 0.8}Z"/>`).join("")}</g>`,

    // Keen Edge: a blade flashing as it's sharpened, sparks flying.
    keenedge: (s) => sky("#060b18", "#16213f", "#2e3b63") + stars(s, 10, "#cbd5e1", 50)
      + T(48, 46, 35, 1.15, O.sword("#e5e7eb", "#8b5cf6"))
      + `<path d="M30 70L66 18" stroke="#fff" stroke-width="1.6" opacity=".9" filter="url(#rb-glow)"/>`
      + glow(60, 26, 8, "#fde68a", 0.7)
      + `<g stroke="#fde68a" stroke-width=".9" stroke-linecap="round">${[[64, 22, 74, 14], [62, 26, 76, 24], [60, 22, 66, 10], [63, 28, 72, 34]].map(([x1, y1, x2, y2]) => `<path d="M${x1} ${y1}L${x2} ${y2}"/>`).join("")}</g>`,

    // Stillwall: a shimmering wall of light; an arrow snaps against it.
    stillwall: (s) => sky("#04121a", "#0b2a36", "#123f4d")
      + glow(56, 40, 24, "#67e8f9", 0.35)
      + `<g stroke="#a5f3fc" stroke-width=".7" fill="#67e8f9" fill-opacity=".18">
          ${[0, 1, 2, 3, 4].map((r) => [0, 1, 2].map((c) => `<rect x="${44 + c * 9 + (r % 2) * 4.5}" y="${10 + r * 12}" width="9" height="12"/>`).join("")).join("")}
        </g>
        <path d="M52 8V72" stroke="#e0fbff" stroke-width="1.2" opacity=".7" filter="url(#rb-glow)"/>
        <g transform="translate(36 42) rotate(-8)">
          <path d="M-26 0H-2" stroke="#8b6b45" stroke-width="1.6"/>
          <path d="M-2-3L4 0L-2 3Z" fill="#cbd5e1" ${ink}/>
          <path d="M-26 0L-30-3M-26 0L-30 3M-23 0L-27-3M-23 0L-27 3" stroke="#e2e8f0" stroke-width=".8"/>
        </g>
        <g stroke="#e0fbff" stroke-width=".8" stroke-linecap="round" opacity=".9">
          <path d="M42 36L38 30"/><path d="M42 46L37 50"/><path d="M43 41L36 41"/></g>`,

    // Turnabout: a glowing orb bounces back off a magic pane.
    turnabout: (s) => BG.void(s)
      + `<path d="M74 10L84 14V70L74 66Z" fill="#c4b5fd" fill-opacity=".25" stroke="#e9d5ff" stroke-width=".8"/>`
      + glow(78, 40, 10, "#e9d5ff", 0.5)
      + `<path d="M14 24Q60 18 74 38" fill="none" stroke="#f0abfc" stroke-width="1.4" stroke-dasharray="2 2" opacity=".7"/>
         <path d="M74 40Q58 66 22 60" fill="none" stroke="#f0abfc" stroke-width="2.2" opacity=".9" filter="url(#rb-glow)"/>
         <path d="M26 55L18 60L27 64" fill="none" stroke="#f0abfc" stroke-width="2.2" stroke-linejoin="round"/>`
      + glow(20, 60, 7, "#f0abfc", 0.8) + disc(20, 60, 3.2, "#fdf4ff"),

    // ---- filler weapons ----
    stick: (s) => BG.grove(s) + `<path d="M34 74L62 12" stroke="#7c4a1f" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M36 70L60 16" stroke="#a16a3a" stroke-width="1" opacity=".7"/><path d="M50 42L58 38" stroke="#7c4a1f" stroke-width="1.6"/>`
      + T(58, 38, 20, 0.5, O.sprout()),
    shortsword: (s) => BG.dune(s) + glow(70, 18, 10, "#fde68a", 0.6) + T(46, 46, -30, 0.95, O.sword("#e5e7eb", "#92400e")),
    spikedclub: (s) => BG.storm(s) + T(50, 46, 18, 1.15, club("#57534e", "#d6d3d1"))
      + `<g fill="#d6d3d1" ${ink}>${[[-9, -12], [9, -13], [-6, -22], [6, -21], [0, -28]].map(([x, y]) => `<path d="M${50 + x} ${46 + y}l2 -4l2 4z" transform="rotate(18 50 46)"/>`).join("")}</g>`,
    longsword: (s) => BG.dawn(s) + T(50, 50, 0, 1.4, O.sword("#f1f5f9", "#1d4ed8")) + glow(50, 14, 6, "#fff", 0.5),
    greatsword: (s) => BG.void(s) + stars(s, 12, "#cbd5e1", 60) + T(52, 50, 40, 1.65, O.sword("#cbd5e1", "#475569")),
    warhammer: (s) => BG.forge(s) + T(50, 44, -25, 1.3, O.maul())
      + `<g stroke="#fbbf24" stroke-width=".9" stroke-linecap="round"><path d="M30 60L22 56"/><path d="M32 64L24 68"/><path d="M34 58L30 50"/></g>`,
    cleaver: (s) => BG.ember(s) + T(48, 46, 15, 1.5, O.axe()) + glow(30, 30, 8, "#fca5a5", 0.4),
    coralknife: (s) => BG.ice(s) + T(50, 46, 25, 1, O.sword("#fb7185", "#0e7490"))
      + `<g fill="#fda4af" opacity=".7"><circle cx="26" cy="64" r="2"/><circle cx="74" cy="60" r="1.5"/><circle cx="68" cy="22" r="1.2"/></g>`,
    trident: (s) => BG.abyss(s) + T(50, 44, -12, 1.1, `
        <path d="M0 34V-16" stroke="#94a3b8" stroke-width="2.4"/>
        <path d="M-9-14V-26L-7-22M9-14V-26L7-22M0-16V-32" stroke="#e0f2fe" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M-9-14H9" stroke="#e0f2fe" stroke-width="2.2"/>`)
      + `<path d="M8 66Q24 58 40 66T72 66T100 64" stroke="#a5f3fc" stroke-width="1.2" fill="none" opacity=".6"/>`,
    thornspear: (s) => BG.grove(s) + T(48, 44, 28, 1.15, O.spear("#86efac"))
      + `<path d="M34 64Q42 52 40 44Q38 38 46 32" stroke="#166534" stroke-width="1.4" fill="none"/>
         <g fill="#166534"><path d="M38 50l-3 -2l1 3z"/><path d="M42 40l3 -2l-1 3z"/></g>`,
    dreamhammer: (s) => sky("#0b0a24", "#2b2766", "#5b4f9e") + stars(s, 20, "#e0e7ff", 60) + T(76, 16, 0, 0.55, O.moon(10, "#fef3c7"))
      + glow(46, 40, 16, "#c4b5fd", 0.45)
      + T(46, 44, -30, 1.2, `
          <path d="M-1.6 24V-4H1.6V24Z" fill="#a16207" ${ink}/>
          <rect x="-12" y="-16" width="24" height="12" rx="3" fill="#b7791f" ${ink}/>
          <rect x="-12" y="-16" width="5" height="12" rx="2" fill="#86efac" opacity=".75"/>
          <rect x="7" y="-16" width="5" height="12" rx="2" fill="#86efac" opacity=".75"/>
          <path d="M-6-13H5" stroke="#fde68a" stroke-width="1" opacity=".7"/>`)
      + `<g fill="#e9d5ff" font-family="Georgia, serif" font-weight="bold" opacity=".9">
           <text x="64" y="40" font-size="9">z</text><text x="71" y="32" font-size="7">z</text><text x="77" y="25" font-size="5">z</text></g>`,
    granitefist: (s) => BG.dune(s) + `<path d="M0 66H100V80H0Z" fill="#3a2a1a" opacity=".6"/>`
      + T(50, 44, -10, 1.15, O.hand("#78716c"))
      + `<g stroke="#44403c" stroke-width=".7" fill="none"><path d="M44 36L48 42L45 48"/><path d="M54 30L56 38"/></g>`,
    glowstaff: (s) => BG.dawn(s) + `<path d="M40 76L56 22" stroke="#a16207" stroke-width="2.6" stroke-linecap="round"/>`
      + glow(57, 18, 12, "#fde047", 0.9) + disc(57, 18, 5, "#fffbeb") + rays(57, 18, 12, 16, "#fef9c3", 0.35),
    lightningdagger: (s) => sky("#1e1b3a", "#4c4f8a", "#c7c2e8") + glow(62, 22, 22, "#fef08a", 0.6)
      + `<path d="M66 4L54 24H63L50 46L72 20H62L72 4Z" fill="#fef9c3" stroke="#facc15" stroke-width="1.2" filter="url(#rb-glow)"/>`
      + T(46, 50, -40, 0.9, O.sword("#e5e7eb", "#ca8a04")),

    // ---- filler armor ----
    cap: (s) => BG.market(s) + T(50, 46, 0, 1.2, `
        <path d="M-16 6Q-16-14 0-16Q16-14 16 6Z" fill="#a8763e" ${ink}/>
        <path d="M-16 6H20Q22 9 16 10H-16Z" fill="#7c5225" ${ink}/>
        <path d="M-8-8Q0-12 8-8M-12 0Q0-4 12 0" stroke="#5c3a17" stroke-width=".8" fill="none"/>`),
    chainshirt: (s) => BG.crypt(s) + T(50, 42, 0, 1.15, O.vest("#71717a"))
      + `<g fill="none" stroke="#d4d4d8" stroke-width=".5" opacity=".7">${[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => `<circle cx="${40 + c * 5 + (r % 2) * 2.5}" cy="${34 + r * 5}" r="1.6"/>`).join("")).join("")}</g>`,
    helm: (s) => BG.storm(s) + T(50, 44, 0, 1.25, `
        <path d="M-14 12V-2Q-14-18 0-19Q14-18 14-2V12L8 14V2H-8V14Z" fill="#94a3b8" ${ink}/>
        <path d="M-8 2H8V6H-8Z" fill="#1e293b"/>
        <path d="M0-19V-2" stroke="#e2e8f0" stroke-width="1.2" opacity=".7"/>`),
    knightshield: (s) => BG.dawn(s) + T(50, 42, 0, 1.2, O.kite("#7f1d1d", "#fde68a")),
    fortress: (s) => BG.forge(s) + glow(50, 40, 22, "#f59e0b", 0.3) + T(50, 42, 0, 1.4, O.plate()),
    coralshield: (s) => BG.abyss(s) + T(50, 42, 0, 1.2, O.roundShield("#0e7490", "#164e63"))
      + `<g fill="#fb7185" opacity=".85"><circle cx="46" cy="38" r="2"/><circle cx="54" cy="44" r="1.6"/><circle cx="50" cy="48" r="1.3"/></g>`,
    emberguard: (s) => BG.ember(s) + T(50, 42, 0, 1.2, O.kite("#9a3412", "#fdba74")) + T(50, 30, 0, 0.45, O.flame()),
    oakshield: (s) => BG.grove(s) + T(50, 42, 0, 1.2, O.roundShield("#78350f", "#365314"))
      + `<g fill="none" stroke="#a16207" stroke-width=".7" opacity=".8"><circle cx="50" cy="42" r="4"/><circle cx="50" cy="42" r="8"/></g>` + T(62, 30, 20, 0.5, O.sprout()),
    stonebulwark: (s) => BG.dune(s) + T(50, 42, 0, 1.2, O.kite("#57534e", "#d6d3d1"))
      + `<g stroke="#292524" stroke-width=".7" fill="none"><path d="M44 30L48 38L45 44"/><path d="M56 34L53 42"/></g>`,
    haloward: (s) => BG.void(s) + glow(50, 40, 22, "#fde047", 0.5)
      + `<ellipse cx="50" cy="40" rx="18" ry="18" fill="none" stroke="#fef08a" stroke-width="3" filter="url(#rb-glow)"/>
         <ellipse cx="50" cy="40" rx="12" ry="12" fill="#fef9c3" fill-opacity=".15" stroke="#fde047" stroke-width="1"/>` + rays(50, 40, 14, 30, "#fef9c3", 0.18),

    // Null Ward: a clear prism drinking in coloured streams and letting out plain white light.
    nullward: (s) => sky("#0d0d12", "#26262e", "#3f3f4a") + stars(s, 10, "#e4e4e7", 50)
      + `<g stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".85">
           <path d="M4 22L40 36" stroke="#ef4444"/><path d="M4 32L40 38" stroke="#3b82f6"/>
           <path d="M4 44L40 40" stroke="#f59e0b"/><path d="M4 56L40 42" stroke="#a855f7"/></g>
         <path d="M40 22L62 40L40 58Z" fill="#e4e4e7" fill-opacity=".25" stroke="#f4f4f5" stroke-width="1" ${ink}/>
         <path d="M44 30L56 40" stroke="#fff" stroke-width=".8" opacity=".7"/>
         <path d="M62 40L98 36M62 40L98 44" stroke="#fafafa" stroke-width="3" opacity=".9" filter="url(#rb-glow)"/>`
      + glow(62, 40, 8, "#ffffff", 0.6),

    // Smile Shell: a pink scallop shell with a little smile, on a sunny beach.
    smileshell: (s) => sky("#7dd3fc", "#bae6fd", "#fde68a") + glow(78, 16, 10, "#fff7c2", 0.9) + disc(78, 16, 5, "#fffbe6")
      + `<path d="M0 66Q25 60 50 64T100 62V80H0Z" fill="#f5d9a6"/><path d="M0 60Q25 54 50 58T100 56" stroke="#e0f2fe" stroke-width="2" fill="none" opacity=".8"/>`
      + T(48, 44, 0, 1.25, `
          <path d="M0 14L-16-4Q-14-16 0-18Q14-16 16-4Z" fill="#f9a8d4" ${ink}/>
          <path d="M0 14L-11-12M0 14L-5-17M0 14L5-17M0 14L11-12" stroke="#db2777" stroke-width=".8" opacity=".7"/>
          <path d="M-5 14H5L3 18H-3Z" fill="#f472b6" ${ink}/>
          <circle cx="-5" cy="-6" r="1.1" fill="#3b0a24"/><circle cx="5" cy="-6" r="1.1" fill="#3b0a24"/>
          <path d="M-5-1Q0 4 5-1" stroke="#3b0a24" stroke-width="1.1" fill="none" stroke-linecap="round"/>`)
      + `<g fill="#fff" opacity=".9"><path d="M28 30l1 -3l1 3l3 1l-3 1l-1 3l-1 -3l-3 -1z"/><path d="M68 40l.8 -2l.8 2l2 .8l-2 .8l-.8 2l-.8 -2l-2 -.8z"/></g>`,

    // Heart Shell: a glowing heart-shaped shell in a moonlit tide pool.
    heartshell: (s) => sky("#140a24", "#3b1d5c", "#7a3f8f") + stars(s, 16, "#fce7f3", 50)
      + `<path d="M0 64Q25 58 50 62T100 60V80H0Z" fill="#2a1240"/><path d="M8 66Q30 62 50 65T92 64" stroke="#f0abfc" stroke-width="1" fill="none" opacity=".5"/>`
      + glow(50, 40, 20, "#f9a8d4", 0.7) + rays(50, 40, 12, 28, "#fbcfe8", 0.2)
      + T(50, 42, 0, 1.25, `
          <path d="M0 14C-18 2-14-14-4-12Q-1-11 0-7Q1-11 4-12C14-14 18 2 0 14Z" fill="#fbcfe8" ${ink}/>
          <path d="M0 13L-9-9M0 13L-3-11M0 13L3-11M0 13L9-9" stroke="#ec4899" stroke-width=".8" opacity=".7"/>
          <path d="M-8-8Q-11-4-8 0" stroke="#fff" stroke-width="1.3" opacity=".7" fill="none"/>`),

    // ---- HP / MP restoratives ----
    bandage: (s) => BG.market(s) + T(48, 44, -15, 1.2, `
        <rect x="-14" y="-7" width="22" height="14" rx="7" fill="#f5f0e6" ${ink}/>
        <path d="M8-7H18V7H8" fill="#ece4d4" ${ink}/>
        <path d="M-8-7V7M-2-7V7M4-7V7" stroke="#d6cdb9" stroke-width=".7"/>
        <path d="M-3-3H1V-7H5V-3H9" fill="none"/>`)
      + T(70, 28, 0, 0.5, `<path d="M-4-10H4V-4H10V4H4V10H-4V4H-10V-4H-4Z" fill="#ef4444" ${ink}/>`),
    tonic: (s) => BG.grove(s) + T(50, 46, 0, 1.2, O.flask("#22c55e"))
      + T(30, 30, -20, 0.55, O.sprout()) + T(72, 32, 15, 0.45, O.sprout()) + glow(50, 54, 9, "#86efac", 0.45),
    draught: (s) => sky("#1c0508", "#5c1220", "#a8323e") + glow(50, 42, 20, "#fda4af", 0.45)
      + T(50, 46, 0, 1.55, O.flask("#e11d48")) + T(50, 18, 0, 0.35, O.heart("#fecdd3")),
    manadrop: (s) => BG.ice(s) + T(50, 42, 0, 1.15, O.drop("#38bdf8")) + glow(50, 44, 8, "#bae6fd", 0.5),
    manavial: (s) => BG.abyss(s) + T(50, 44, 12, 1.1, `
        <rect x="-5" y="-18" width="10" height="34" rx="4" fill="#e0f2fe" fill-opacity=".35" ${ink}/>
        <rect x="-4" y="-4" width="8" height="19" rx="3" fill="#2563eb"/>
        <rect x="-6" y="-22" width="12" height="5" rx="1" fill="#78350f" ${ink}/>
        <path d="M-2-14V10" stroke="#fff" stroke-width="1" opacity=".6"/>`) + glow(52, 48, 9, "#60a5fa", 0.5),
    manaflask: (s) => BG.void(s) + stars(s, 18, "#bfdbfe", 70) + glow(50, 44, 22, "#3b82f6", 0.5)
      + T(50, 46, 0, 1.55, O.flask("#1d4ed8")) + rays(50, 50, 10, 26, "#93c5fd", 0.18),

    // ---- Demons (shown on the battlefield during the Apocalypse): bigger = more powerful ----
    "demon-small": (s) => sky("#140404", "#3a0c06", "#6b1a0c") + stars(s, 10, "#fb923c", 70)
      + glow(50, 48, 12, "#f97316", 0.45) + T(50, 50, -6, 0.24, devil("#ef4444", "#4a0d0d", "#fde047", 0.6)),
    "demon-medium": (s) => BG.ember(s) + glow(50, 44, 20, "#ea580c", 0.6)
      + T(50, 46, 0, 0.38, devil("#c2410c", "#1c0a00", "#fde047", 1, true)),
    "demon-great": (s) => sky("#050000", "#250202", "#4a0606") + rays(50, 44, 14, 70, "#dc2626", 0.25)
      + `<path d="M0 80Q10 60 6 50Q16 62 20 48Q26 64 34 52Q40 66 50 54Q60 66 66 52Q74 64 80 48Q84 62 94 50Q90 60 100 80Z" fill="#b91c1c" opacity=".7"/>`
      + glow(50, 42, 30, "#7f1d1d", 0.8) + T(50, 46, 0, 0.6, devil("#7f1d1d", "#0a0000", "#ff2a00", 1.35, true))
      + glow(36, 50, 4, "#ff2a00", 0.9) + glow(64, 50, 4, "#ff2a00", 0.9),
    "demon-imp": (s) => BG.void(s) + glow(50, 44, 16, "#7c3aed", 0.4)
      + `<path d="M50 44Q30 26 14 34Q24 38 20 46Q30 42 32 50Q40 44 50 50Z" fill="#2e1065" stroke="#000" stroke-width=".8"/>
         <path d="M50 44Q70 26 86 34Q76 38 80 46Q70 42 68 50Q60 44 50 50Z" fill="#2e1065" stroke="#000" stroke-width=".8"/>`
      + T(50, 46, 0, 0.2, devil("#7c3aed", "#1e0b3a", "#a3e635", 0.7, true))
      + `<g transform="translate(66 60) rotate(18)"><path d="M-5-7H3L1-1L4 2L0 7H-5Z" fill="#f5f0e6" stroke="#000" stroke-width=".5"/></g>
         <g transform="translate(34 62) rotate(-22)"><path d="M-4-7H4V7H-1L2 2L-2-1Z" fill="#f5f0e6" stroke="#000" stroke-width=".5"/></g>`,
    "demon-sprite": (s) => BG.dawn(s) + glow(50, 40, 22, "#fde68a", 0.8) + rays(50, 40, 14, 34, "#fef9c3", 0.35)
      + `<g fill="#fef9c3" fill-opacity=".55" stroke="#fde68a" stroke-width=".6">
           <ellipse cx="40" cy="34" rx="10" ry="6" transform="rotate(-30 40 34)"/><ellipse cx="60" cy="34" rx="10" ry="6" transform="rotate(30 60 34)"/>
           <ellipse cx="42" cy="46" rx="7" ry="4" transform="rotate(25 42 46)"/><ellipse cx="58" cy="46" rx="7" ry="4" transform="rotate(-25 58 46)"/></g>
         <circle cx="50" cy="32" r="4" fill="#fde68a" stroke="#a16207" stroke-width=".5"/>
         <path d="M50 36L46 52H54Z" fill="#facc15" stroke="#a16207" stroke-width=".5"/>
         <path d="M54 40L62 30" stroke="#a16207" stroke-width=".8"/><path d="M62 30l1.5 -3l1.5 3l3 1.5l-3 1.5l-1.5 3l-1.5 -3l-3 -1.5z" fill="#fff"/>`
      + stars(s, 14, "#fffbe6", 70),

    // BOMBA: a round black bomb with a fizzing fuse.
    bomba: (s) => sky("#1a0b02", "#5a2a0a", "#c2581a") + glow(66, 16, 12, "#fde047", 0.6)
      + `<circle cx="46" cy="48" r="20" fill="#18181b" ${ink}/>
         <path d="M34 40Q36 32 44 30" stroke="#a1a1aa" stroke-width="2.4" fill="none" opacity=".7" stroke-linecap="round"/>
         <rect x="52" y="24" width="10" height="8" rx="1.5" transform="rotate(35 57 28)" fill="#3f3f46" ${ink}/>
         <path d="M60 25Q64 18 66 16" stroke="#d6b07a" stroke-width="1.6" fill="none"/>`
      + rays(66, 16, 10, 8, "#fff7c2", 0.9) + disc(66, 16, 2.4, "#fff")
      + `<text x="46" y="53" text-anchor="middle" font-size="9" font-weight="bold" font-family="Impact, Arial Black, sans-serif" fill="#ef4444" opacity=".9">BOMBA</text>`,

    // Godkiller: a black blade driven through a shattered golden halo, under a blood-red sky.
    godkiller: (s) => sky("#120203", "#4a0a0c", "#8a1c17") + stars(s, 8, "#fecaca", 40)
      + glow(50, 30, 20, "#fde68a", 0.3)
      + `<g fill="none" stroke="#f5d36a" stroke-width="3" stroke-linecap="round">
           <path d="M30 30A20 8 0 0 1 46 22.5"/><path d="M54 22.3A20 8 0 0 1 70 30"/><path d="M68 34A20 8 0 0 1 38 37.5"/></g>
         <g fill="#f5d36a"><path d="M47 21L49 17L50 22Z"/><path d="M33 37L29 41L35 38Z"/><path d="M71 31L76 30L70 33Z"/></g>`
      + T(52, 44, 18, 1.25, O.sword("#1f1b24", "#7f1d1d"))
      + `<path d="M46 62Q50 70 48 78" stroke="#b91c1c" stroke-width="1.6" fill="none" opacity=".85"/>`
      + glow(50, 30, 6, "#fff7d1", 0.6),

    // Spirit Bell: a glowing golden bell ringing in a twilight sky, spirit wisps around it.
    spiritbell: (s) => sky("#0b0820", "#2a2152", "#6a4f86") + stars(s, 22, "#e9d5ff", 55)
      + glow(50, 38, 22, "#fde68a", 0.45)
      + `<g fill="none" stroke="#fde68a" stroke-linecap="round" opacity=".55">
          <path d="M30 26Q24 38 30 50" stroke-width="1.4"/><path d="M24 22Q16 38 24 54" stroke-width="1" opacity=".6"/>
          <path d="M70 26Q76 38 70 50" stroke-width="1.4"/><path d="M76 22Q84 38 76 54" stroke-width="1" opacity=".6"/></g>`
      + T(50, 40, -8, 1.2, `
          <path d="M-2-17Q0-22 2-17" fill="none" stroke="#7a5310" stroke-width="1.6"/>
          <path d="M-10 6Q-10-14 0-16Q10-14 10 6L13 10H-13Z" fill="#e3ad2c" ${ink}/>
          <path d="M-6 4Q-7-10 0-12" stroke="#fff3c4" stroke-width="1.4" opacity=".75" fill="none"/>
          <path d="M-12 8H12" stroke="#7a5310" stroke-width=".8" opacity=".6"/>
          <circle cy="12" r="2.4" fill="#7a5310" ${ink}/>`)
      + T(20, 64, 20, 0.5, O.swirl("#c4b5fd", 0.45)) + T(82, 62, -15, 0.45, O.swirl("#c4b5fd", 0.4)) + T(80, 14, 0, 0.35, O.swirl("#e9d5ff", 0.35)),

    // Exchange: a brass balance scale; a heart (HP) on one pan, a drop (MP) and a coin on the other.
    exchange: (s) => BG.market(s)
      + `<path d="M40 70H60L56 64H44Z" fill="#5a3a12" ${ink}/><path d="M50 64V20" stroke="#b8862f" stroke-width="2.4"/>
         <circle cx="50" cy="19" r="2.2" fill="#d6a640" ${ink}/>
         <g transform="rotate(-6 50 24)">
           <path d="M24 24H76" stroke="#d6a640" stroke-width="2.2" stroke-linecap="round"/>
           <path d="M24 24L17 44M24 24L31 44" stroke="#c9b48a" stroke-width=".6"/>
           <path d="M76 24L69 44M76 24L83 44" stroke="#c9b48a" stroke-width=".6"/>
           <path d="M14 44Q24 52 34 44Z" fill="#b8862f" ${ink}/>
           <path d="M66 44Q76 52 86 44Z" fill="#b8862f" ${ink}/>
         </g>`
      + T(23, 38, -6, 0.42, O.heart()) + T(72, 43, 0, 0.32, O.drop("#60a5fa")) + O.coin(81, 44, 3)
      + glow(50, 20, 6, "#ffcf70", 0.5),

    // Sell: a big price tag with a "$" on its string, over a spill of gold coins.
    sell: (s) => BG.market(s)
      + glow(46, 40, 18, "#facc15", 0.3)
      + `<path d="M64 10Q72 22 62 30" stroke="#e7d7b0" stroke-width=".9" fill="none"/>`
      + T(46, 40, -18, 1.25, `
          <path d="M-16-10H8L17 0L8 10H-16Z" fill="#f3e2b6" ${ink}/>
          <circle cx="10" cy="0" r="2" fill="#5c3415" ${ink}/>
          <path d="M-14-8H6" stroke="#fff" stroke-width=".8" opacity=".6"/>
          <text x="-4" y="5.5" text-anchor="middle" font-size="15" font-weight="bold" font-family="Georgia, serif" fill="#2f6a26">$</text>`)
      + [[22, 66], [28, 70], [20, 73], [70, 68], [76, 72], [64, 74], [82, 66], [34, 75]].map(([x, y]) => O.coin(x, y, 3)).join(""),

    // Buy: a hand reaching for a mysterious face-down card, coins ready to pay.
    buy: (s) => BG.crypt(s) + `<path d="M0 0H100V80H0Z" fill="#000" opacity=".25"/>`
      + glow(58, 34, 16, "#a78bfa", 0.55)
      + T(58, 34, 12, 1, `
          <rect x="-10" y="-14" width="20" height="28" rx="1.5" fill="#3b1f6e" ${ink}/>
          <rect x="-7.5" y="-11.5" width="15" height="23" fill="none" stroke="#c4b5fd" stroke-width=".8" opacity=".8"/>
          <text x="0" y="6" text-anchor="middle" font-size="16" font-weight="bold" font-family="Georgia, serif" fill="#fde68a">?</text>`)
      + T(30, 58, 35, 1.05, O.hand("#c79a74"))
      + O.coin(80, 62, 3.2) + O.coin(85, 66, 2.8) + O.coin(77, 68, 2.6) + glow(82, 65, 7, "#facc15", 0.4),
    scroll: (s) => BG.void(s) + T(42, 46, -10, 1.3, O.scroll()) + `<path d="M58 40Q80 20 96 30" stroke="#c4b5fd" stroke-width="10" opacity=".25" filter="url(#rb-soft)" fill="none"/>` + stars(s + 1, 18, "#fde68a", 40),
    antidote: (s) => BG.grove(s) + T(50, 44, 0, 1.3, O.flask("#22c55e")) + T(50, 44, 0, 1, O.snake("#15803d")),
  };

  // ---------- automatic paintings for cards without a scene ----------
  function autoScene(card, s) {
    const bgKey = ELEMENT_BG[card.element] || ({ weapon: "forge", armor: "crypt", spell: "void", item: "market" })[card.type] || "void";
    const tint = ({ fire: "#ef4444", water: "#38bdf8", wood: "#f59e0b", earth: "#9ca3af", light: "#fde047", dark: "#a855f7" })[card.element] || "#e5e7eb";
    const R = rng(s), tilt = Math.round(R() * 40 - 20);
    const obj = {
      weapon: () => T(50, 44, tilt, 1.1, [O.sword(), O.axe(), O.spear(tint), O.maul()][s % 4]),
      armor: () => T(50, 42, 0, 1.15, s % 2 ? O.kite("#334155", tint) : O.roundShield()),
      spell: () => glow(50, 40, 18, tint, 0.7) + T(50, 40, 0, 1.1, O.rune(tint)),
      item: () => T(50, 44, 0, 1.3, O.flask(tint)),
      // demons (shown on the battlefield during the Apocalypse); the Lucky Sprite is sparkly instead
      demon: () => card.element === "light"
        ? glow(50, 40, 20, "#fde68a", 0.8) + rays(50, 40, 12, 30, "#fef9c3", 0.35) + T(50, 40, 0, 1, O.gem("#fde047"))
        : glow(50, 42, 22, "#dc2626", 0.6) + T(50, 44, 0, 0.42, `
            <path d="M-48-30Q-70-80-38-92Q-46-60-22-42Z" fill="#3b0a0a" stroke="#000" stroke-width="3"/>
            <path d="M48-30Q70-80 38-92Q46-60 22-42Z" fill="#3b0a0a" stroke="#000" stroke-width="3"/>
            <path d="M0-60C-60-60-70 0-54 40C-40 76 40 76 54 40C70 0 60-60 0-60Z" fill="#b91c1c" stroke="#000" stroke-width="4"/>
            <path d="M-42-8L-8 4M42-8L8 4" stroke="#000" stroke-width="7" stroke-linecap="round"/>
            <ellipse cx="-24" cy="12" rx="12" ry="8" fill="#ffe14d"/><ellipse cx="24" cy="12" rx="12" ry="8" fill="#ffe14d"/>
            <path d="M-36 38Q0 66 36 38Q0 52-36 38Z" fill="#1a0000" stroke="#000" stroke-width="3"/>`),
    }[card.type] || (() => T(50, 40, 0, 1, O.gem(tint)));
    return BG[bgKey](s) + obj();
  }

  // Cards that replaced older ones with the same job keep the old painting.
  S.supermirror = S.mirror; S.rainbowcurtain = S.nullward; S.flameshield = S.emberguard; S.iceshield = S.coralshield; S.resinwovenrobe = S.oakshield; S.woodenshield = S.buckler; S.earthenbracers = S.stonebulwark; S.spring = S.mend; S.singingvoice = S.purify; S.fog = S.mist; S.berrysyrup = S.tonic; S.rosehipbrew = S.draught;
  // Share the kit so the art-*.js files can add paintings (they fill in S by card id).
  window.ART = { S, BG, O, T, sky, glow, disc, stars, rays, id, ink, rng, hash, club, devil, MOUNTAINS, HILLS, WAVES, DUNES, TREES, ELEMENT_BG };
  window.renderCardArt = function (card) {
    const key = card.artId || card.id; // artId: borrow another painting (guardian moves use their guardian's)
    const s = hash(key || card.name);
    const scene = (S[key] || ((sd) => autoScene(card, sd)))(s);
    return `<svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid slice" class="painting">
      <g filter="url(#rb-paint)">${scene}</g>
      <rect width="100" height="80" filter="url(#rb-grain)"/>
      <rect width="100" height="80" fill="url(#rb-vignette)"/>
      <rect x=".6" y=".6" width="98.8" height="78.8" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="1.2"/>
    </svg>`;
  };
})();
