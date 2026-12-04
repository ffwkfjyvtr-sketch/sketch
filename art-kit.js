// =====================================================================
//  SKETCH — SURREAL ART KIT
//  Extra backgrounds and objects for the card paintings (canvas 100 x 80).
//  Objects are drawn around 0,0; place them with T(x, y, rotate, scale, obj).
//  Loaded after art.js; the art-weapons / art-armor / art-magic files use it.
// =====================================================================
(() => {
  const A = window.ART;
  const { sky, glow, disc, stars, rays, id, ink, rng, T } = A;

  const K = {};

  // ---------- surreal settings ----------
  // A tiled floor running off to a far horizon (de Chirico / dream plaza).
  K.floor = (y0, c1, c2, o = 0.55) => {
    let s = `<path d="M0 ${y0}H100V80H0Z" fill="${c1}"/><g stroke="${c2}" stroke-width=".55" opacity="${o}">`;
    for (let x = -80; x <= 180; x += 13) s += `<path d="M${(50 + (x - 50) * 0.12).toFixed(1)} ${y0}L${x} 80"/>`;
    for (let i = 1; i <= 6; i++) { const y = y0 + (80 - y0) * Math.pow(i / 6, 1.8); s += `<path d="M0 ${y.toFixed(1)}H100"/>`; }
    return s + "</g>";
  };
  // A floating island of rock with roots dangling underneath.
  K.island = (top = "#4d7c0f", rock = "#57412a") => `
    <path d="M-22 0Q-10-4 0-3Q12-5 22 0L16 7L9 16L3 11L-2 22L-8 12L-15 8Z" fill="${rock}" ${ink}/>
    <path d="M-23 0Q0-7 23 0Q0 4-23 0Z" fill="${top}" ${ink}/>
    <path d="M-2 22Q-3 28 0 32M9 16Q11 22 9 26M-8 12Q-11 18-9 22" stroke="${rock}" stroke-width=".8" fill="none"/>`;
  K.cloud = (c = "#f1f5f9", o = 0.9) => `<g fill="${c}" opacity="${o}">
    <circle cx="-8" cy="0" r="6"/><circle cx="0" cy="-3" r="8"/><circle cx="9" cy="0" r="6"/><rect x="-14" y="0" width="29" height="5" rx="2.5"/></g>`;
  // A door standing alone, light pouring out of it.
  K.door = (inner = "#fde68a", frame = "#3b2210") => `
    <rect x="-8" y="-16" width="16" height="30" fill="${frame}" ${ink}/>
    <rect x="-6" y="-14" width="12" height="28" fill="${inner}"/>
    <path d="M6-14L12-11V17L6 14Z" fill="#5c3a1a" ${ink}/><circle cx="10" cy="2" r=".7" fill="#e7c46a"/>`;
  K.birds = (seed, n = 5, c = "#0b0612", box = [10, 8, 80, 30]) => {
    const R = rng(seed); let s = `<g stroke="${c}" stroke-width=".7" fill="none" stroke-linecap="round">`;
    for (let i = 0; i < n; i++) {
      const x = box[0] + R() * box[2], y = box[1] + R() * box[3], w = 1.5 + R() * 2;
      s += `<path d="M${(x - w).toFixed(1)} ${(y - w * 0.5).toFixed(1)}Q${(x - w * 0.4).toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${(y + 0.3).toFixed(1)}Q${(x + w * 0.4).toFixed(1)} ${y.toFixed(1)} ${(x + w).toFixed(1)} ${(y - w * 0.5).toFixed(1)}"/>`;
    }
    return s + "</g>";
  };
  K.fish = (c = "#f97316") => `<path d="M-8 0Q-2-6 6 0Q-2 6-8 0Z" fill="${c}" ${ink}/><path d="M6 0L11-4V4Z" fill="${c}" ${ink}/><circle cx="-4" cy="-1" r=".7" fill="#111"/>`;
  K.whale = (c = "#1e3a5f") => `<path d="M-22 2Q-20-10 0-10Q18-10 22-2L30-8L28 2L31 8L22 4Q10 10-6 8Q-20 8-22 2Z" fill="${c}" ${ink}/>
    <path d="M-18 4Q0 8 18 3" stroke="#cbd5e1" stroke-width=".8" fill="none" opacity=".6"/><circle cx="-14" cy="-2" r=".9" fill="#e2e8f0"/>`;
  // Dripping, melting edge (paint running downwards from y=0).
  K.drips = (w = 20, c = "#f97316", seed = 3) => {
    const R = rng(seed); let s = `<path d="M${-w / 2} 0`;
    for (let x = -w / 2; x < w / 2; x += 4) { const d = 2 + R() * 7; s += `Q${(x + 1).toFixed(1)} ${d.toFixed(1)} ${(x + 2).toFixed(1)} ${d.toFixed(1)}Q${(x + 3).toFixed(1)} ${d.toFixed(1)} ${(x + 4).toFixed(1)} 0`; }
    return s + `Z" fill="${c}"/>`;
  };
  K.tree = (leaf = "#166534", trunk = "#5b3a1e") => `
    <path d="M-1.6 14V-2Q-6-6-9-4M1.6 14V-4Q5-8 8-6" stroke="${trunk}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <circle cx="0" cy="-10" r="9" fill="${leaf}" ${ink}/><circle cx="-8" cy="-5" r="6" fill="${leaf}" ${ink}/><circle cx="8" cy="-6" r="6" fill="${leaf}" ${ink}/>`;
  K.planet = (r = 10, c = "#f59e0b", ring = "#fde68a") => `
    <ellipse rx="${r * 1.9}" ry="${r * 0.5}" fill="none" stroke="${ring}" stroke-width="${r * 0.22}" opacity=".85"/>
    <circle r="${r}" fill="${c}" ${ink}/><path d="M${-r} ${-r * 0.2}Q0 ${r * 0.15} ${r} ${-r * 0.2}M${-r * 0.9} ${r * 0.35}Q0 ${r * 0.6} ${r * 0.9} ${r * 0.35}" stroke="#000" stroke-width="${r * 0.08}" opacity=".18" fill="none"/>
    <path d="M${-r * 1.9} 0A${r * 1.9} ${r * 0.5} 0 0 0 ${r * 1.9} 0" fill="none" stroke="${ring}" stroke-width="${r * 0.22}" opacity=".95"/>`;
  K.ladder = (h = 40, c = "#a16207") => `<path d="M-4 0V${-h}M4 0V${-h}" stroke="${c}" stroke-width="1.2"/>${Array.from({ length: Math.floor(h / 5) }, (_, i) => `<path d="M-4 ${-3 - i * 5}H4" stroke="${c}" stroke-width=".9"/>`).join("")}`;
  K.stairs = (c = "#e7e5e4", n = 6) => Array.from({ length: n }, (_, i) => `<rect x="${i * 5}" y="${-i * 4}" width="5" height="${4 + i * 4}" fill="${c}" ${ink}/>`).join("");
  K.clock = (c = "#f5f0e6") => `<path d="M-10-6Q-11-12-4-12H8Q12-12 11-6Q10 2 12 10Q13 16 9 14Q6 11 4 13Q0 16-4 12Q-8 9-9 4Q-10 0-10-6Z" fill="${c}" ${ink}/>
    <path d="M0-4V-9M0-4L4-1" stroke="#111" stroke-width=".9"/><circle cy="-4" r=".8" fill="#111"/>`;
  K.key = (c = "#e3ad2c") => `<circle cx="-8" r="5" fill="none" stroke="${c}" stroke-width="2.4"/><path d="M-3 0H14M10 0V4M14 0V5" stroke="${c}" stroke-width="2.4"/>`;
  K.crown = (c = "#e3ad2c", gem = "#ef4444") => `<path d="M-12 6L-14-8L-6-1L0-10L6-1L14-8L12 6Z" fill="${c}" ${ink}/><circle cx="0" cy="1" r="1.8" fill="${gem}" ${ink}/>`;
  K.moonC = (r = 12, c = "#f8f1d8", bg = "#000") => `<circle r="${r}" fill="${c}"/><circle cx="${r * 0.45}" cy="${-r * 0.2}" r="${r * 0.9}" fill="${bg}"/>`;
  K.sun = (r = 9, c = "#fde047") => rays(0, 0, 12, r * 2.2, c, 0.5) + `<circle r="${r}" fill="${c}" ${ink}/>`;
  K.sparkle = (x, y, r = 2, c = "#fff") => `<path d="M${x} ${y - r}L${x + r * 0.25} ${y - r * 0.25}L${x + r} ${y}L${x + r * 0.25} ${y + r * 0.25}L${x} ${y + r}L${x - r * 0.25} ${y + r * 0.25}L${x - r} ${y}L${x - r * 0.25} ${y - r * 0.25}Z" fill="${c}"/>`;
  K.sparkles = (seed, n = 6, c = "#fff", box = [5, 5, 90, 60]) => { const R = rng(seed); let s = ""; for (let i = 0; i < n; i++) s += K.sparkle((box[0] + R() * box[2]).toFixed(1), (box[1] + R() * box[3]).toFixed(1), 0.8 + R() * 1.8, c); return s; };
  K.snow = (seed, n = 30, c = "#fff") => stars(seed, n, c, 80);
  K.rain = (seed, n = 40, c = "#bae6fd", o = 0.6) => { const R = rng(seed); let s = `<g stroke="${c}" stroke-width=".5" opacity="${o}">`; for (let i = 0; i < n; i++) { const x = R() * 104, y = R() * 80; s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l-1.5 5"/>`; } return s + "</g>"; };
  K.bubbles = (seed, n = 10, c = "#e0f2fe") => { const R = rng(seed); let s = `<g fill="none" stroke="${c}" stroke-width=".5" opacity=".8">`; for (let i = 0; i < n; i++) s += `<circle cx="${(R() * 100).toFixed(1)}" cy="${(R() * 70).toFixed(1)}" r="${(0.6 + R() * 2.2).toFixed(1)}"/>`; return s + "</g>"; };
  K.embers = (seed, n = 16, c = "#fdba74") => { const R = rng(seed); let s = ""; for (let i = 0; i < n; i++) s += `<circle cx="${(R() * 100).toFixed(1)}" cy="${(R() * 80).toFixed(1)}" r="${(0.3 + R() * 0.8).toFixed(2)}" fill="${c}" opacity="${(0.5 + R() * 0.5).toFixed(2)}"/>`; return s; };
  K.leaves = (seed, n = 8, c = "#65a30d") => { const R = rng(seed); let s = ""; for (let i = 0; i < n; i++) { const x = (R() * 100).toFixed(1), y = (R() * 75).toFixed(1), a = Math.round(R() * 360); s += `<path transform="translate(${x} ${y}) rotate(${a})" d="M0-2.4Q2 0 0 2.4Q-2 0 0-2.4Z" fill="${c}" opacity=".85"/>`; } return s; };
  K.eyeSky = (x, y, s = 1, iris = "#7c3aed") => T(x, y, 0, s, A.O.eye(iris));
  K.vortex = (c = "#e9d5ff", o = 0.55) => `<g fill="none" stroke="${c}" opacity="${o}" stroke-linecap="round">
    <path d="M0 0Q8-2 8 6Q6 14-4 12Q-14 8-12-4Q-8-16 6-16Q22-14 22 2Q20 22-2 22Q-24 20-24-2" stroke-width="1.4"/></g>`;
  K.shadow = (w = 22, o = 0.4) => `<ellipse rx="${w / 2}" ry="${w / 9}" fill="#000" opacity="${o}"/>`;
  K.reflection = (inner, y = 62, o = 0.3) => `<g opacity="${o}" transform="translate(0 ${y * 2}) scale(1 -1)">${inner}</g>`;
  K.hills = (c = "#1e293b", y = 62) => `<path d="M0 80V${y}Q20 ${y - 10} 40 ${y}T80 ${y - 4}T100 ${y}V80Z" fill="${c}"/>`;
  K.sea = (c = "#0c4a6e", y = 60, hi = "#7dd3fc") => `<path d="M0 ${y}H100V80H0Z" fill="${c}"/><path d="M0 ${y + 2}Q8 ${y} 16 ${y + 2}T32 ${y + 2}T48 ${y + 2}T64 ${y + 2}T80 ${y + 2}T100 ${y + 2}" stroke="${hi}" stroke-width=".6" fill="none" opacity=".6"/>`;
  K.pillar = (h = 40, c = "#e7e5e4") => `<rect x="-3" y="${-h}" width="6" height="${h}" fill="${c}" ${ink}/><rect x="-4.5" y="${-h - 2}" width="9" height="2.4" fill="${c}" ${ink}/><path d="M-1-${h - 2}V-2M1.5-${h - 2}V-2" stroke="#000" stroke-width=".3" opacity=".25"/>`;
  K.arch = (c = "#d6d3d1", inner = "#0b0412") => `<path d="M-14 16V-4Q-14-18 0-18Q14-18 14-4V16H8V-2Q8-11 0-11Q-8-11-8-2V16Z" fill="${c}" ${ink}/><path d="M-8 16V-2Q-8-11 0-11Q8-11 8-2V16Z" fill="${inner}"/>`;
  K.hourglass = (c = "#fde68a") => `<path d="M-7-12H7M-7 12H7" stroke="#7c4a1f" stroke-width="1.8"/><path d="M-6-11Q-6-3 0 0Q-6 3-6 11H6Q6 3 0 0Q6-3 6-11Z" fill="#e0f2fe" fill-opacity=".3" ${ink}/><path d="M-4 10H4L0 4Z" fill="${c}"/><path d="M0 0V4" stroke="${c}" stroke-width=".6"/>`;
  K.chain = (n = 6, c = "#9ca3af") => Array.from({ length: n }, (_, i) => `<ellipse cx="${i * 4.4}" cy="0" rx="2.8" ry="1.6" fill="none" stroke="${c}" stroke-width="1" transform="rotate(${i % 2 ? 90 : 0} ${i * 4.4} 0)"/>`).join("");
  K.halo = (r = 8, c = "#fde047") => `<ellipse rx="${r}" ry="${r * 0.32}" fill="none" stroke="${c}" stroke-width="1.6" filter="url(#rb-glow)"/>`;
  K.wings = (c = "#f8fafc", span = 1) => `<g fill="${c}" ${ink} transform="scale(${span})">
    <path d="M-3 0Q-14-14-26-10Q-20-6-24-2Q-16-4-18 2Q-10-1-3 4Z"/><path d="M3 0Q14-14 26-10Q20-6 24-2Q16-4 18 2Q10-1 3 4Z"/></g>`;
  K.batwings = (c = "#1e0b3a") => `<g fill="${c}" ${ink}><path d="M-3 0Q-12-12-26-8Q-22-4-24 2Q-18-2-16 4Q-12 0-10 6Q-6 2-3 4Z"/><path d="M3 0Q12-12 26-8Q22-4 24 2Q18-2 16 4Q12 0 10 6Q6 2 3 4Z"/></g>`;
  K.web = (c = "#e5e7eb", o = 0.5) => `<g stroke="${c}" stroke-width=".4" fill="none" opacity="${o}">${[0, 45, 90, 135].map((a) => `<path transform="rotate(${a})" d="M-20 0H20"/>`).join("")}<circle r="6"/><circle r="12"/><circle r="18"/></g>`;

  // ---------- armor & clothing ----------
  K.boot = (c = "#7c4a1f", sole = "#3b2210") => `<path d="M-6-16H5V2Q14 4 15 9V12H-7Q-8 0-6-16Z" fill="${c}" ${ink}/><path d="M-7 10H15" stroke="${sole}" stroke-width="2.2"/><path d="M-6-12H5" stroke="${sole}" stroke-width=".8" opacity=".6"/>`;
  K.glove = (c = "#9ca3af") => A.O.hand(c) + `<path d="M-9 18H6" stroke="#000" stroke-width=".8" opacity=".35"/>`;
  K.helmet = (c = "#94a3b8", visor = "#0f172a", plume = null) => `
    ${plume ? `<path d="M0-18Q8-30 18-26Q10-24 6-17Z" fill="${plume}" ${ink}/>` : ""}
    <path d="M-14 12V-2Q-14-18 0-19Q14-18 14-2V12L8 14V2H-8V14Z" fill="${c}" ${ink}/>
    <path d="M-8 2H8V6H-8Z" fill="${visor}"/><path d="M0-19V-2" stroke="#fff" stroke-width="1" opacity=".5"/>`;
  K.armor = (c = "#9aa3ad", trim = "#e5e7eb") => `
    <path d="M-16-14Q-8-20 0-16Q8-20 16-14L13 12Q0 20-13 12Z" fill="${c}" ${ink}/>
    <path d="M0-16V16" stroke="${trim}" stroke-width="1.2" opacity=".8"/><path d="M-12-2Q0 4 12-2M-11 6Q0 12 11 6" stroke="#000" stroke-width=".8" opacity=".35" fill="none"/>
    <path d="M-16-14L-22-8L-18-2M16-14L22-8L18-2" fill="${c}" ${ink}/>`;
  K.shield = (face = "#475569", rim = "#cbd5e1", emblem = "") => `
    <path d="M0-19L15-14Q15 6 0 20Q-15 6-15-14Z" fill="${face}" stroke="${rim}" stroke-width="2.2"/>
    <path d="M0-19L15-14Q15 6 0 20Q-15 6-15-14Z" fill="none" ${ink}/>${emblem}`;
  K.bracer = (c = "#94a3b8", band = "#e5e7eb") => `<path d="M-8-12Q0-15 8-12L10 12Q0 15-10 12Z" fill="${c}" ${ink}/><path d="M-9-4Q0-7 9-4M-9.5 4Q0 1 9.5 4" stroke="${band}" stroke-width="1.6" fill="none"/>`;
  K.mask = (c = "#f5f5f4", eyes = "#000") => `<path d="M-13-8Q0-14 13-8Q14 6 6 14Q0 17-6 14Q-14 6-13-8Z" fill="${c}" ${ink}/>
    <path d="M-9-3Q-5-7-2-3Q-5 0-9-3ZM9-3Q5-7 2-3Q5 0 9-3Z" fill="${eyes}"/><path d="M-3 8Q0 10 3 8" stroke="#000" stroke-width=".8" fill="none"/>`;
  K.hat = (c = "#4c1d95", band = "#fde68a") => `<path d="M-18 8Q0 3 18 8Q14 12 0 12Q-14 12-18 8Z" fill="${c}" ${ink}/><path d="M-9 8Q-8-6-2-18Q6-22 10-14Q6-10 8 8Z" fill="${c}" ${ink}/><path d="M-9 5Q0 3 8 5" stroke="${band}" stroke-width="1.6" fill="none"/>`;
  K.dress = (c = "#f9a8d4", trim = "#fff") => `<path d="M-5-18H5L6-8Q18 10 20 18H-20Q-18 10-6-8Z" fill="${c}" ${ink}/><path d="M-5-18Q0-14 5-18" stroke="${trim}" stroke-width="1" fill="none"/><path d="M-16 14Q0 10 16 14" stroke="${trim}" stroke-width=".8" fill="none" opacity=".7"/>`;
  K.heel = (c = "#fde047") => `<path d="M-14 6Q-14-2-8-2Q0-2 6-8Q10-10 12-6L10 6H6L5 0Q0 4-8 6Z" fill="${c}" ${ink}/><path d="M10 6L11 14" stroke="${c}" stroke-width="1.6"/>`;
  K.sock = (c = "#e0e7ff", stripe = "#818cf8") => `<path d="M-5-16H5V4Q12 6 12 11Q12 15 6 15H-4Q-6 14-6 8Z" fill="${c}" ${ink}/><path d="M-5-12H5M-5-8H5" stroke="${stripe}" stroke-width="1.4"/>`;
  K.robe = (c = "#b45309", trim = "#fde68a") => `<path d="M-6-18Q0-15 6-18L10-12L16 18H-16L-10-12Z" fill="${c}" ${ink}/><path d="M0-15V18" stroke="${trim}" stroke-width="1"/><path d="M-10-12L-18 2M10-12L18 2" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
  K.sash = (c = "#a78bfa") => `<path d="M-16-12Q0-4 16-12L18-6Q0 4-18-6Z" fill="${c}" ${ink}/><path d="M2-2Q4 10 0 18M6-3Q10 8 8 16" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  K.crownLeaf = (c = "#65a30d") => Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 360; return `<path transform="rotate(${a}) translate(0 -10)" d="M0-4Q3 0 0 4Q-3 0 0-4Z" fill="${c}" ${ink}/>`; }).join("");
  K.ring = (band = "#e3ad2c", gem = "#38bdf8") => `<ellipse rx="10" ry="12" fill="none" stroke="${band}" stroke-width="3.2"/><ellipse rx="10" ry="12" fill="none" ${ink}/>
    <path d="M-5-13L0-19L5-13L0-9Z" fill="${gem}" ${ink}/><path d="M-2-15L0-18" stroke="#fff" stroke-width=".8" opacity=".7"/>`;
  K.curtain = (cols = ["#ef4444", "#f59e0b", "#fde047", "#22c55e", "#3b82f6", "#a855f7"]) => cols.map((c, i) => `<path d="M${-18 + i * 6} -20Q${-15 + i * 6} 0 ${-18 + i * 6} 20H${-12 + i * 6}Q${-9 + i * 6} 0 ${-12 + i * 6} -20Z" fill="${c}" opacity=".85"/>`).join("") + `<path d="M-20-21H20" stroke="#a16207" stroke-width="2"/>`;

  // ---------- weapons & tools ----------
  K.cup = (c = "#e3ad2c", liquid = "#dc2626") => `<path d="M-10-12H10Q10 2 2 4V12H6V14H-6V12H-2V4Q-10 2-10-12Z" fill="${c}" ${ink}/><path d="M-9-11H9Q8-6 0-6Q-8-6-9-11Z" fill="${liquid}"/>`;
  K.horn = (c = "#f5efe0", tip = "#7c2d12") => `<path d="M-14 10Q-14-6 4-14Q12-17 14-12Q4-8-2 2Q-6 10-14 10Z" fill="${c}" ${ink}/><path d="M8-15Q12-17 14-12L10-11Z" fill="${tip}"/><path d="M-10 4Q-2-4 6-10M-12 8Q-6 0 2-6" stroke="#000" stroke-width=".4" opacity=".3" fill="none"/>`;
  K.bag = (c = "#a16207", tie = "#fde68a") => `<path d="M-12-2Q-16 16 0 16Q16 16 12-2Q6-6 4-8L6-12H-6L-4-8Q-6-6-12-2Z" fill="${c}" ${ink}/><path d="M-6-8H6" stroke="${tie}" stroke-width="1.6"/>`;
  K.fan = (c = "#bae6fd", rib = "#0c4a6e") => `<path d="M0 12L-18-8Q0-20 18-8Z" fill="${c}" ${ink}/>${[-14, -7, 0, 7, 14].map((x) => `<path d="M0 12L${x} ${-10 - (x === 0 ? 4 : 0)}" stroke="${rib}" stroke-width=".6"/>`).join("")}<circle cy="12" r="1.6" fill="${rib}"/>`;
  K.wand = (c = "#4a2c10", tip = "#fde047") => `<path d="M-1 18L1-12" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>` + glow(1, -14, 5, tip, 0.9) + K.sparkle(1, -14, 3.5, "#fff");
  K.staff = (c = "#6b4423", orb = "#a5f3fc") => `<path d="M0 30V-18" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/><path d="M-5-18Q0-28 5-18" stroke="${c}" stroke-width="1.6" fill="none"/>` + glow(0, -22, 6, orb, 0.9) + `<circle cy="-22" r="3.2" fill="${orb}" ${ink}/>`;
  K.scythe = (c = "#cbd5e1", pole = "#3b2210") => `<path d="M-2 30L4-24" stroke="${pole}" stroke-width="2.4" stroke-linecap="round"/><path d="M4-24Q-20-30-30-12Q-14-22 3-18Z" fill="${c}" ${ink}/>`;
  K.fork = (c = "#d4d4d8") => `<path d="M0 26V-4" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/><path d="M-6-4H6M-6-4V-18M-2-4V-20M2-4V-20M6-4V-18" stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  K.harpoon = (c = "#94a3b8") => `<path d="M0 30V-14" stroke="#6b4423" stroke-width="2"/><path d="M0-28L5-14H2L0-10L-2-14H-5Z" fill="${c}" ${ink}/><path d="M-5-14L-8-8M5-14L8-8" stroke="${c}" stroke-width="1.2"/>`;
  K.whipLine = (c = "#7c4a1f") => `<path d="M-14 16L-8 8" stroke="#3b2210" stroke-width="3" stroke-linecap="round"/><path d="M-8 8Q10-10 24-4Q34 2 28 12Q22 20 34 22" stroke="${c}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  K.scissors = (c = "#cbd5e1", grip = "#b91c1c") => `<path d="M-2 0L-18-18M2 0L-14-22" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/><circle cx="4" cy="6" r="5" fill="none" stroke="${grip}" stroke-width="2"/><circle cx="-6" cy="8" r="5" fill="none" stroke="${grip}" stroke-width="2"/><circle cx="-1" cy="1" r="1.2" fill="#111"/>`;
  K.card = (back = "#3b1f6e", mark = "#fde68a") => `<rect x="-9" y="-13" width="18" height="26" rx="1.5" fill="${back}" ${ink}/><rect x="-7" y="-11" width="14" height="22" fill="none" stroke="${mark}" stroke-width=".6"/>`;
  K.yoyo = (c = "#ef4444") => `<circle r="9" fill="${c}" ${ink}/><circle r="5" fill="none" stroke="#fff" stroke-width=".8" opacity=".6"/><circle r="1.4" fill="#111"/><path d="M0-1V-30" stroke="#f5f5f4" stroke-width=".5"/>`;
  K.top = (c = "#f59e0b") => `<path d="M0 14L-12-2Q-10-8 0-9Q10-8 12-2Z" fill="${c}" ${ink}/><path d="M-11-1Q0 4 11-1" stroke="#fff" stroke-width="1" opacity=".6" fill="none"/><path d="M0-9V-15" stroke="#7c4a1f" stroke-width="2"/>`;
  K.wheel = (c = "#57534e", spike = "#d6d3d1") => `<circle r="13" fill="none" stroke="${c}" stroke-width="3.2"/>${[0, 45, 90, 135].map((a) => `<path transform="rotate(${a})" d="M0-13V13" stroke="${c}" stroke-width="1.6"/>`).join("")}${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M-2-14L0-19L2-14Z" fill="${spike}" ${ink}/>`).join("")}<circle r="3" fill="${spike}" ${ink}/>`;
  K.flail = (ball = "#57534e") => `<path d="M-10 24L-4 4" stroke="#5b3a1e" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M-4 4Q4-4 6-9" stroke="#9ca3af" stroke-width="1.6" fill="none" stroke-dasharray="2 1.2"/>
    <g transform="translate(10 -14)"><circle r="7" fill="${ball}" ${ink}/>${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" d="M-1.5-7L0-11L1.5-7Z" fill="#d6d3d1" ${ink}/>`).join("")}</g>`;
  K.mace = (c = "#71717a") => `<path d="M0 26V-6" stroke="#4a2f17" stroke-width="3" stroke-linecap="round"/><circle cy="-12" r="8" fill="${c}" ${ink}/>${Array.from({ length: 8 }, (_, i) => `<path transform="translate(0 -12) rotate(${i * 45})" d="M-2-8L0-13L2-8Z" fill="${c}" ${ink}/>`).join("")}`;
  K.ball = (c = "#ef4444", seam = "#fff") => `<circle r="10" fill="${c}" ${ink}/><path d="M-10 0Q0-6 10 0M-6-8Q0 0-6 8" stroke="${seam}" stroke-width="1" fill="none" opacity=".8"/>`;
  K.feather = (c = "#e0e7ff", spine = "#64748b") => `<path d="M0 20Q-12 0-4-20Q8-6 0 20Z" fill="${c}" ${ink}/><path d="M0 22L-3-16" stroke="${spine}" stroke-width=".8"/>${[-12, -6, 0, 6].map((y) => `<path d="M-2 ${y}L-7 ${y - 3}M-1 ${y + 2}L4 ${y - 1}" stroke="${spine}" stroke-width=".4" opacity=".6"/>`).join("")}`;
  K.crossbow = (c = "#7c4a1f", bolt = "#fde047") => `<path d="M-2 16V-10" stroke="${c}" stroke-width="3"/><path d="M-16-6Q-2-14 12-6" stroke="${c}" stroke-width="2.4" fill="none"/><path d="M-16-6L-2-2L12-6" stroke="#e7e5e4" stroke-width=".5" fill="none"/><path d="M-2-2V-20" stroke="#d6d3d1" stroke-width="1"/><path d="M-2-23L-4-18H0Z" fill="${bolt}"/>`;
  K.shuriken = (c = "#65a30d") => [0, 90, 180, 270].map((a) => `<path transform="rotate(${a})" d="M0 0Q4-6 0-14Q-2-6 0 0Z" fill="${c}" ${ink}/>`).join("") + `<circle r="1.6" fill="#1a2e05"/>`;
  K.burr = (c = "#a16207") => `<circle r="7" fill="${c}" ${ink}/>` + Array.from({ length: 16 }, (_, i) => `<path transform="rotate(${i * 22.5})" d="M0-7L0-12" stroke="${c}" stroke-width=".8"/>`).join("");
  K.tomahawk = (c = "#78716c") => `<path d="M0 26L2-18" stroke="#6b4423" stroke-width="2.6" stroke-linecap="round"/><path d="M1-18L14-22L12-8L1-10Z" fill="${c}" ${ink}/><path d="M0-4H3M0-1H3" stroke="#b45309" stroke-width="1"/><path d="M2 -2L-4 6" stroke="#dc2626" stroke-width=".8"/>`;
  K.pestle = (c = "#f5f0e6") => `<path d="M-3 18Q-5-6-2-18Q0-21 2-18Q5-6 3 18Z" fill="${c}" ${ink}/><ellipse cy="18" rx="4.5" ry="2" fill="${c}" ${ink}/>`;
  K.mortar = (c = "#a8a29e") => `<path d="M-16-6H16Q16 12 0 14Q-16 12-16-6Z" fill="${c}" ${ink}/><ellipse cy="-6" rx="16" ry="4" fill="#57534e" ${ink}/><path d="M-6 14L-8 18H8L6 14" fill="${c}" ${ink}/>`;
  K.broom = (c = "#d6b07a") => `<path d="M-14 20L10-16" stroke="#5b3a1e" stroke-width="2" stroke-linecap="round"/><path d="M8-14L20-28L24-20L14-10Z" fill="${c}" ${ink}/><path d="M12-14L20-24M14-12L22-22" stroke="#a16207" stroke-width=".6"/>`;
  K.soap = (c = "#fbcfe8") => `<rect x="-12" y="-6" width="24" height="12" rx="5" fill="${c}" ${ink}/><path d="M-8-3Q0-6 8-3" stroke="#fff" stroke-width="1.2" opacity=".7" fill="none"/>`;
  K.doll = (c = "#fca5a5", body = "#c4b5fd") => `<circle cy="-10" r="6" fill="${c}" ${ink}/><circle cx="-5" cy="-15" r="2.6" fill="${c}" ${ink}/><circle cx="5" cy="-15" r="2.6" fill="${c}" ${ink}/>
    <path d="M-7-4Q0-6 7-4L9 12H-9Z" fill="${body}" ${ink}/><path d="M-3-10H-1M1-10H3M-2-7Q0-6 2-7" stroke="#111" stroke-width=".7"/><path d="M-2 0H2M-1 4H1" stroke="#000" stroke-width=".4" stroke-dasharray=".8 .6"/>`;
  K.bone = (c = "#ede9d8") => `<path d="M-14-2H14M-14 2H14" stroke="${c}" stroke-width="4"/><circle cx="-15" cy="-3" r="3" fill="${c}" ${ink}/><circle cx="-15" cy="3" r="3" fill="${c}" ${ink}/><circle cx="15" cy="-3" r="3" fill="${c}" ${ink}/><circle cx="15" cy="3" r="3" fill="${c}" ${ink}/>`;
  K.mushroom = (cap = "#e7e5e4", spots = "#c4b5fd") => `<path d="M-3 16V2H3V16Z" fill="#f5f0e6" ${ink}/><path d="M-16 4Q-16-14 0-14Q16-14 16 4Z" fill="${cap}" ${ink}/><circle cx="-7" cy="-4" r="2" fill="${spots}"/><circle cx="4" cy="-8" r="2.4" fill="${spots}"/><circle cx="9" cy="-1" r="1.6" fill="${spots}"/>`;
  K.flower = (petal = "#60a5fa", heart = "#fde047") => `<path d="M0 22Q-2 8 0-2" stroke="#3f6212" stroke-width="1.6" fill="none"/><path d="M0 12Q-8 8-10 2Q-2 4 0 12Z" fill="#65a30d"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse transform="translate(0 -6) rotate(${a}) translate(0 -5)" rx="3" ry="5" fill="${petal}" ${ink}/>`).join("")}<circle cy="-6" r="2.4" fill="${heart}" ${ink}/>`;
  K.bell = (c = "#93c5fd") => `<path d="M0 18Q-2 6 0-4" stroke="#3f6212" stroke-width="1.4" fill="none"/>${[-8, 0, 8].map((x, i) => `<path transform="translate(${x} ${-6 + Math.abs(x) * 0.5})" d="M-3-4Q0-6 3-4L4 3H-4Z" fill="${c}" ${ink}/>`).join("")}`;
  K.incense = (c = "#a78bfa") => `<path d="M0 16V-10" stroke="#7c2d12" stroke-width="1.2"/><circle cy="-10" r="1" fill="#fb923c"/><path d="M-10 18H10L8 14H-8Z" fill="#6b4423" ${ink}/><path d="M0-11Q-6-18 0-24Q6-30 0-38" stroke="${c}" stroke-width="2.4" fill="none" opacity=".6" filter="url(#rb-soft)"/>`;
  K.salt = (c = "#f1f5f9") => `<path d="M-8-6H8L6 16H-6Z" fill="${c}" ${ink}/><path d="M-8-6Q0-14 8-6" fill="#cbd5e1" ${ink}/><circle cx="-2" cy="-9" r=".6" fill="#111"/><circle cx="2" cy="-9" r=".6" fill="#111"/>`;
  K.amulet = (c = "#e3ad2c", gem = "#ef4444") => `<path d="M-10-24Q0-10 10-24" stroke="${c}" stroke-width=".9" fill="none"/><circle r="8" fill="${c}" ${ink}/><circle r="4.6" fill="${gem}" ${ink}/><path d="M-2-2Q-3 0-2 2" stroke="#fff" stroke-width=".8" opacity=".7"/>`;
  K.coinFace = (r = 9, c = "#facc15") => `<circle r="${r}" fill="${c}" ${ink}/><circle r="${r * 0.75}" fill="none" stroke="#854d0e" stroke-width=".6"/><path d="M-2-3Q0-5 2-3M-3 2Q0 5 3 2" stroke="#854d0e" stroke-width=".7" fill="none"/>`;
  K.dagger = (blade = "#e5e7eb", grip = "#3b1a0a") => `<path d="M-1.8 0L-1.8-18L0-24L1.8-18L1.8 0Z" fill="${blade}" ${ink}/><rect x="-6" y="0" width="12" height="2.4" rx="1" fill="#a16207" ${ink}/><rect x="-1.3" y="2.4" width="2.6" height="7" fill="${grip}" ${ink}/>`;
  K.hammer = (head = "#78716c", haft = "#5b3a1e") => `<path d="M0 26V-8" stroke="${haft}" stroke-width="3" stroke-linecap="round"/><rect x="-12" y="-18" width="24" height="11" rx="2" fill="${head}" ${ink}/><path d="M-12-14H12" stroke="#fff" stroke-width=".7" opacity=".4"/>`;
  K.lance = (c = "#fde68a") => `<path d="M0 30V-6" stroke="#a16207" stroke-width="2.4"/><path d="M0-34L5-6H-5Z" fill="${c}" ${ink}/><path d="M-7-4H7L5 0H-5Z" fill="#b45309" ${ink}/>`;
  K.gun = (c = "#0e7490") => `<path d="M-16-6H10Q16-6 16-2V2H-4L-6 12H-12L-10 2H-16Z" fill="${c}" ${ink}/><circle cx="12" cy="-4" r="1.4" fill="#e0f2fe"/><path d="M-12-6V-10H-4V-6" fill="#164e63" ${ink}/>`;

  A.K = K;
})();
