// =====================================================================
//  SKETCH — MIRACLE & ITEM PAINTINGS (one surreal scene per card, keyed by card id)
// =====================================================================
(() => {
  const { S, BG, O, T, K, sky, glow, disc, stars, rays, ink, devil, HILLS, DUNES, TREES, MOUNTAINS } = window.ART;
  const ghost = (c = "#f5f3ff", o = 0.85) => `<path d="M-4 6Q-5-4 0-5Q5-4 4 6L2 4L0 6L-2 4Z" fill="${c}" opacity="${o}"/>`;
  const note = (c = "#fde68a") => `<ellipse cx="-2" cy="4" rx="2.6" ry="2" fill="${c}"/><path d="M0.4 4V-8L6-10V-6" stroke="${c}" stroke-width="1.2" fill="none"/>`;

  Object.assign(S, {
    // ----- older miracles -----
    // A fiery bolt streaks across a night sky, setting the stars alight as it passes.
    firebolt: (s) => sky("#0b0414", "#3b0a0a", "#7c2d12") + stars(s, 20) + `<path d="M6 8Q40 28 62 50" stroke="#fb923c" stroke-width="7" opacity=".35" filter="url(#rb-soft)" fill="none"/>`
      + glow(64, 50, 14, "#ff7a1a", 0.9) + T(64, 50, 135, 1, O.flame()) + K.embers(s, 10),
    // A thunderclap shatters the sky like glass.
    thunder: (s) => BG.storm(s) + `<g stroke="#e0e7ff" stroke-width=".6" fill="none" opacity=".7"><path d="M50 30L30 8M50 30L76 6M50 30L94 34M50 30L70 60M50 30L20 50"/></g>` + T(50, 34, 8, 1.1, O.bolt()) + glow(50, 30, 10, "#fde047", 0.6),
    // A vampire moon sips a heart through a long straw.
    leech: (s) => BG.void(s) + T(66, 22, 0, 1, O.moon(13, "#fca5a5")) + T(36, 54, 0, 1.1, O.heart("#991b1b")) + `<path d="M40 50Q50 30 60 26" stroke="#fef2f2" stroke-width="1.6" fill="none"/><path d="M40 50Q50 30 60 26" stroke="#dc2626" stroke-width=".6" fill="none"/>`,
    // A green cloud of plague shaped like a skull drifts over a sleeping town.
    plague: (s) => BG.crypt(s) + glow(50, 30, 24, "#65a30d", 0.55) + T(50, 30, 0, 1.2, O.skull("#d9f99d")) + `<path d="M0 80V66H10V60H18V68H30V58L36 54L42 58V70H60V62H70V66H80V60H90V80Z" fill="#050806"/>`,
    // A hand made of shadow reaches out of a book of curses, an eye in its palm.
    hex: (s) => BG.void(s) + T(50, 66, 0, 1.2, `<path d="M-20 0L0-4L20 0L20 6L0 2L-20 6Z" fill="#3b1d5a" ${ink}/>`) + T(50, 44, 0, 1.3, O.hand("#3b1d5a")) + T(50, 40, 0, 0.45, O.eye("#e879f9")) + glow(50, 40, 8, "#e879f9", 0.6),
    // A star goes nova; its light washes over a planet full of tiny figures.
    nova: (s) => BG.dawn(s) + rays(50, 34, 18, 70, "#fff", 0.35) + glow(50, 34, 22, "#fff7c2", 1) + disc(50, 34, 12, "#fffbe6") + `<path d="M0 80Q50 56 100 80Z" fill="#7c2d55"/>`,
    // A seedling grows out of a sleeping person's chest, blooming as they heal.
    rejuv: (s) => BG.grove(s) + glow(50, 40, 16, "#bef264", 0.6) + `<path d="M24 66Q50 58 76 66Q50 72 24 66Z" fill="#fde68a" ${ink}/><circle cx="26" cy="64" r="4" fill="#fde68a" ${ink}/>` + T(50, 50, 0, 1.2, O.sprout()) + stars(s, 16, "#d9f99d", 70),
    // A blade is sharpened against the edge of the moon.
    keenedge: (s) => sky("#060b18", "#16213f", "#2e3b63") + stars(s, 14, "#cbd5e1", 50) + T(60, 30, 0, 1, K.moonC(14, "#f8f1d8", "#16213f"))
      + T(40, 48, 50, 1.1, O.sword("#e5e7eb", "#8b5cf6")) + glow(56, 34, 6, "#fde68a", 0.8) + K.sparkles(s, 5, "#fde68a", [50, 20, 30, 30]),
    // A wall of glass bricks; arrows freeze in mid-air against it.
    stillwall: (s) => sky("#04121a", "#0b2a36", "#123f4d") + glow(56, 40, 24, "#67e8f9", 0.35)
      + `<g stroke="#a5f3fc" stroke-width=".7" fill="#67e8f9" fill-opacity=".18">${[0, 1, 2, 3, 4].map((r) => [0, 1, 2].map((c) => `<rect x="${44 + c * 9 + (r % 2) * 4.5}" y="${10 + r * 12}" width="9" height="12"/>`).join("")).join("")}</g>`
      + [[30, 30], [34, 46], [28, 58]].map(([x, y]) => T(x, y, 0, 0.6, `<path d="M-14 0H6" stroke="#8b6b45" stroke-width="1.6"/><path d="M6-3L12 0L6 3Z" fill="#cbd5e1" ${ink}/>`)).join(""),
    // A glowing orb hits a pane of light and comes straight back.
    turnabout: (s) => BG.void(s) + `<path d="M74 10L84 14V70L74 66Z" fill="#c4b5fd" fill-opacity=".25" stroke="#e9d5ff" stroke-width=".8"/>` + glow(78, 40, 10, "#e9d5ff", 0.5)
      + `<path d="M14 24Q60 18 74 38" fill="none" stroke="#f0abfc" stroke-width="1.4" stroke-dasharray="2 2" opacity=".7"/><path d="M74 40Q58 66 22 60" fill="none" stroke="#f0abfc" stroke-width="2.2" opacity=".9" filter="url(#rb-glow)"/>`
      + glow(20, 60, 7, "#f0abfc", 0.8) + disc(20, 60, 3.2, "#fdf4ff"),

    // ----- no-element miracles -----
    // A cold wind with a face blows the hat off a shivering scarecrow.
    wind: (s) => sky("#1f2937", "#4b5563", "#9ca3af") + T(26, 30, 0, 1.4, K.cloud("#e5e7eb")) + `<circle cx="22" cy="28" r="1" fill="#111"/><circle cx="30" cy="28" r="1" fill="#111"/><ellipse cx="36" cy="32" rx="2" ry="1.4" fill="#111"/>`
      + `<g stroke="#e5e7eb" stroke-width="1.2" fill="none" opacity=".7"><path d="M40 32Q60 28 80 34M42 38Q60 40 76 46M40 26Q56 20 70 22"/></g>` + K.leaves(s, 8, "#a3e635") + T(80, 22, 30, 0.5, K.hat("#7c4a1f", "#fde68a")),
    // A gentle angel holds out a feather that is far too beautiful to be safe.
    heavensickness: (s) => BG.dawn(s) + T(50, 70, 0, 2.4, K.cloud()) + T(50, 40, 0, 1, K.wings()) + `<circle cx="50" cy="34" r="5" fill="#fde7f3" ${ink}/><path d="M46 40L44 56H56L54 40Z" fill="#fff" ${ink}/>`
      + T(50, 22, 0, 1, K.halo(6)) + T(62, 48, 30, 0.4, K.feather("#fef9c3")) + `<circle cx="48" cy="34" r=".7" fill="#111"/><circle cx="52" cy="34" r=".7" fill="#111"/><path d="M48 37Q50 38 52 37" stroke="#111" stroke-width=".5" fill="none"/>`,
    // A sword's shadow on the wall is twice as big as the sword itself.
    aura: (s) => sky("#1a0b2e", "#4c1d95", "#7c3aed") + `<path d="M0 66H100V80H0Z" fill="#1e0b3a"/><g opacity=".45">${T(60, 50, 0, 2.2, O.sword("#000", "#000"))}</g>` + glow(40, 44, 14, "#e9d5ff", 0.6) + T(40, 54, 0, 1, O.sword("#f5f3ff", "#a855f7")),
    // One sword reflected into many by a desert mirage, all real enough to cut.
    mirage: (s) => BG.dune(s) + `<g stroke="#fef3c7" stroke-width=".6" fill="none" opacity=".6"><path d="M0 50Q10 48 20 50T40 50T60 50T80 50T100 50"/></g>`
      + [18, 34, 50, 66, 82].map((x, i) => `<g opacity="${i === 2 ? 1 : 0.5}">${T(x, 48, 0, 0.7, O.sword())}</g>`).join(""),
    // A wall rises out of the ground; blades bounce off it harmlessly.
    wall: (s) => BG.storm(s) + `<g fill="#78716c" ${ink}>${[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => `<rect x="${26 + c * 10 - (r % 2) * 5}" y="${30 + r * 9}" width="10" height="9"/>`).join("")).join("")}</g>`
      + T(18, 30, -60, 0.6, O.sword()) + T(84, 40, 60, 0.5, O.axe()),
    // A whirlwind catches a fireball and flings it off in a random direction.
    turbulence: (s) => sky("#1f2937", "#4b5563", "#9ca3af") + T(50, 44, 0, 1.6, K.vortex("#e5e7eb", 0.6)) + T(74, 22, 40, 0.5, O.flame()) + `<path d="M56 36Q66 26 72 24" stroke="#fb923c" stroke-width="1" stroke-dasharray="2 2" fill="none"/>`,
    // A spring of healing water bubbles up out of a stone heart in a forest.
    spring: (s) => BG.grove(s) + T(50, 56, 0, 1.2, O.heart("#a8a29e")) + `<path d="M50 50Q46 36 50 26Q54 36 50 50Z" fill="#7dd3fc" opacity=".85"/>` + K.bubbles(s, 10, "#e0f2fe") + glow(50, 30, 10, "#bae6fd", 0.5),
    // A treasure chest opens and gold coins float up into the sky like balloons.
    treasure: (s) => BG.market(s) + T(50, 62, 0, 1.2, `<path d="M-14 0H14V12H-14Z" fill="#7c4a1f" ${ink}/><path d="M-14 0Q-14-10 0-12Q14-10 14 0Z" fill="#92400e" ${ink} transform="rotate(-25 -14 0)"/><rect x="-2" y="2" width="4" height="4" fill="#e3ad2c"/>`)
      + [[40, 40], [50, 30], [60, 38], [46, 18], [58, 14], [36, 24]].map(([x, y]) => O.coin(x, y, 3) + `<path d="M${x} ${y + 3}V${y + 10}" stroke="#f5f0e6" stroke-width=".3"/>`).join("") + glow(50, 52, 10, "#facc15", 0.6),
    // A music box melody untangles the knots of sickness floating in the air.
    melody: (s) => sky("#1a1035", "#4a3a7a", "#a090d0") + [[30, 30], [46, 20], [62, 30], [76, 18]].map(([x, y], i) => T(x, y, (i - 2) * 10, 1, note())).join("")
      + `<path d="M20 54Q34 46 48 54T76 54" stroke="#fde68a" stroke-width="1" fill="none"/>` + T(50, 62, 0, 1.1, `<rect x="-10" y="-6" width="20" height="12" fill="#a16207" ${ink}/><path d="M10 0H14" stroke="#e3ad2c" stroke-width="1.4"/>`),
    // A singer whose voice is a ribbon of light washing every shadow away.
    singingvoice: (s) => BG.dawn(s) + T(30, 52, 0, 1.1, `<circle cy="-10" r="5" fill="#fde7f3" ${ink}/><path d="M-6 14Q-6-4 0-4Q6-4 6 14Z" fill="#a855f7" ${ink}/><ellipse cx="3" cy="-9" rx="1.4" ry="1.8" fill="#111"/>`)
      + `<path d="M36 42Q50 30 62 40T90 34" stroke="#fff7c2" stroke-width="3" fill="none" opacity=".8" filter="url(#rb-glow)"/>` + [[60, 30], [76, 40]].map(([x, y]) => T(x, y, 0, 0.8, note("#fff7c2"))).join(""),
    // A key turns in the sky and a guardian god steps out of the opened door.
    release: (s) => sky("#0b0a24", "#3b2f7a", "#f0c0a0") + T(50, 46, 0, 2, K.door("#fff7c2", "#3b2210")) + glow(50, 46, 18, "#fff7c2", 0.6)
      + T(50, 44, 0, 0.5, `<circle cy="-14" r="4" fill="#fde68a"/><path d="M-6 14L-4-8H4L6 14Z" fill="#fde68a"/>`) + T(78, 18, -30, 0.6, K.key()),

    // ----- Fire miracles -----
    // A matchstick no bigger than a finger lights a ball of fire in an open palm.
    fireball: (s) => sky("#120404", "#3a0a05", "#6b1a0a") + T(50, 56, 0, 1.2, O.hand("#c79a74")) + glow(50, 32, 10, "#ff7a1a", 0.9) + T(50, 32, 0, 0.8, O.flame()),
    // A blaze roars out of a fireplace and swallows the painting above it.
    blaze: (s) => sky("#1a0a04", "#3a1a08", "#5a2a0a") + `<path d="M20 80V50H80V80H70V60H30V80Z" fill="#57534e" ${ink}/>` + T(50, 50, 0, 1.6, O.flame()) + glow(50, 46, 20, "#ff7a1a", 0.7)
      + `<rect x="36" y="10" width="28" height="18" fill="#7c4a1f" ${ink}/><path d="M38 28Q50 18 62 28" fill="#f97316" opacity=".7"/>`,
    // Black smoke shaped like hands creeps over a city skyline.
    smoke: (s) => sky("#1a1a1a", "#3a3030", "#5a4a40") + `<g fill="#0a0a0a">${[8, 20, 34, 50, 64, 78, 90].map((x, i) => `<rect x="${x}" y="${58 - (i % 3) * 6}" width="9" height="${22 + (i % 3) * 6}"/>`).join("")}</g>`
      + `<path d="M0 50Q20 30 40 40Q60 20 80 34Q90 30 100 36V60H0Z" fill="#3f3f46" opacity=".7" filter="url(#rb-soft)"/>` + T(30, 34, 20, 0.6, O.hand("#27272a")) + T(72, 28, -20, 0.6, O.hand("#27272a")),
    // A volcano erupts magma into the shape of a giant fist.
    magma: (s) => sky("#120404", "#2a0a05", "#4a1406") + `<path d="M20 80L44 40H56L80 80Z" fill="#292524" ${ink}/>` + glow(50, 40, 20, "#f97316", 0.8)
      + T(50, 24, 0, 1.1, O.hand("#ea580c")) + K.embers(s, 20),

    // ----- Water miracles -----
    // An icicle forms out of thin air, aimed at your heart.
    ice: (s) => BG.ice(s) + K.snow(s, 16) + T(50, 36, 30, 1.2, `<path d="M0-22L4 12L0 18L-4 12Z" fill="#e0f7ff" ${ink}/><path d="M0-16L1 10" stroke="#fff" stroke-width=".6"/>`) + glow(50, 36, 10, "#bae6fd", 0.5),
    // A waterfall pours out of a hole in the sky and crushes the land beneath.
    waterfall: (s) => sky("#0b1a2f", "#1e3a5f", "#4a7aa0") + `<ellipse cx="50" cy="8" rx="16" ry="5" fill="#020617"/><path d="M38 8H62L66 80H34Z" fill="#7dd3fc" opacity=".85"/>`
      + `<path d="M42 8V80M50 8V80M58 8V80" stroke="#fff" stroke-width=".6" opacity=".6"/>` + `<path d="M20 80Q50 66 80 80Z" fill="#e0f7ff" opacity=".7"/>`,
    // A blanket of fog covers a forest; only the treetops and a pair of eyes show through.
    fog: (s) => BG.grove(s) + `<rect y="38" width="100" height="42" fill="#e2e8f0" opacity=".55" filter="url(#rb-blur)"/>` + T(30, 50, 0, 1, O.swirl("#f1f5f9", 0.55))
      + disc(56, 48, 1.2, "#fde047") + disc(60, 48, 1.2, "#fde047"),
    // An avalanche of snow comes down a mountain in the shape of a wave.
    avalanche: (s) => sky("#0a1a2f", "#2a5a8a", "#a5d8f0") + `<path d="M0 80L30 30L50 50L70 24L100 80Z" fill="#cbd5e1" ${ink}/>`
      + `<path d="M10 80Q20 50 50 52Q40 44 46 38Q60 50 90 80Z" fill="#f8fafc" opacity=".9"/>` + K.snow(s, 30),
    // The whole world frozen solid; a mammoth stands trapped in a glacier.
    iceage: (s) => BG.ice(s) + K.snow(s, 30) + T(50, 46, 0, 1.4, `<rect x="-20" y="-16" width="40" height="30" fill="#bae6fd" fill-opacity=".6" ${ink}/><path d="M-12 8V0Q-14-10 0-10Q12-10 12 0V8M-6 8V2M6 8V2M-12 0Q-18 4-16 10" stroke="#5b3a1e" stroke-width="2.4" fill="none"/>`),

    // ----- Wood miracles -----
    // A great tree grows from a single seed in seconds, its roots lifting the ground.
    greattree: (s) => BG.grove(s) + T(50, 56, 0, 2.2, K.tree("#15803d", "#5b3a1e")) + `<path d="M30 80Q40 66 50 68Q60 66 70 80" stroke="#5b3a1e" stroke-width="2" fill="none"/>` + K.leaves(s, 10, "#84cc16"),
    // A sleeper floats above their bed while a dream unfolds into a staircase of clouds.
    dreamspell: (s) => sky("#0b0a24", "#2b2766", "#5b4f9e") + stars(s, 20) + T(50, 66, 0, 1.2, `<rect x="-18" y="-4" width="36" height="8" fill="#7c3aed" ${ink}/>`)
      + T(50, 48, 0, 1, `<path d="M-14 0Q0-4 14 0Q0 4-14 0Z" fill="#fde7f3" ${ink}/><circle cx="-14" r="3" fill="#fde7f3" ${ink}/>`) + [[60, 36], [68, 28], [76, 20], [84, 12]].map(([x, y]) => T(x, y, 0, 0.35, K.cloud())).join(""),

    // ----- Earth miracles -----
    // A boulder falls out of a clear blue sky onto a single flower.
    rock: (s) => sky("#3b82f6", "#93c5fd", "#e0f2fe") + `<path d="M0 66H100V80H0Z" fill="#65a30d"/>` + T(50, 70, 0, 0.4, K.flower("#f472b6", "#fde047"))
      + `<circle cx="50" cy="30" r="12" fill="#78716c" ${ink}/><path d="M44 24L48 30L46 36" stroke="#44403c" stroke-width=".8" fill="none"/>` + T(50, 74, 0, 1, K.shadow(18, 0.4)),
    // A river of mud runs uphill, carrying houses along with it.
    mudslide: (s) => sky("#2a2a3a", "#5a4a4a", "#8a7a6a") + `<path d="M0 80L40 30L60 40L100 20V80Z" fill="#5a3a1a"/><path d="M10 80Q40 50 60 54Q80 46 100 40V80Z" fill="#7c4a1f"/>`
      + [[34, 60, -15], [60, 52, 10], [80, 46, -5]].map(([x, y, r]) => T(x, y, r, 0.5, `<rect x="-5" y="-4" width="10" height="7" fill="#f5f0e6" ${ink}/><path d="M-6-4L0-9L6-4Z" fill="#b91c1c" ${ink}/>`)).join(""),

    // ----- Light miracles -----
    // A prism drinks the life from a heart and pours it into a cup of light.
    absorb: (s) => BG.dawn(s) + T(24, 50, 0, 0.8, O.heart("#991b1b")) + `<path d="M32 48Q50 30 66 40" stroke="#fef9c3" stroke-width="2" fill="none" filter="url(#rb-glow)"/>` + T(72, 50, 0, 1, K.cup("#fde68a", "#fff7c2")) + glow(72, 46, 8, "#fff7c2", 0.6),
    // A shooting star is caught on the end of a sword like a marshmallow on a stick.
    meteor: (s) => sky("#0a0a24", "#1e1b4b", "#3730a3") + stars(s, 26) + `<path d="M10 4L60 32" stroke="#fde68a" stroke-width="6" opacity=".35" filter="url(#rb-soft)"/>`
      + T(42, 54, -30, 1.1, O.sword()) + glow(62, 32, 10, "#fde68a", 0.9) + disc(62, 32, 4.5, "#fff7c2"),
    // A camera flash so bright that everyone in the photo is left seeing spots.
    flashspell: (s) => sky("#1a1a1a", "#3a3a3a", "#5a5a5a") + rays(50, 34, 20, 70, "#fff", 0.5) + glow(50, 34, 20, "#fff", 1) + disc(50, 34, 8, "#fff")
      + [[20, 60], [36, 64], [64, 64], [80, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fde68a" ${ink}/><circle cx="${x - 1.4}" cy="${y - 1}" r=".8" fill="#000"/><circle cx="${x + 1.4}" cy="${y - 1}" r=".8" fill="#000"/>`).join(""),
    // Lightning strikes a tree and the tree becomes lightning too.
    lightning: (s) => BG.storm(s) + T(50, 30, 0, 1.2, O.bolt()) + `<path d="M50 50L46 64L52 64L48 80M50 58L58 66M50 62L42 70" stroke="#fde047" stroke-width="1.6" fill="none" filter="url(#rb-glow)"/>` + glow(50, 56, 12, "#fde047", 0.6),

    // ----- Dark miracles -----
    // A doorway of darkness opens in a lit room; nothing that goes in comes out.
    darkness: (s) => BG.dawn(s) + T(50, 46, 0, 1.8, `<path d="M-10 16V-8Q-10-18 0-18Q10-18 10-8V16Z" fill="#000"/>`) + glow(50, 40, 10, "#000", 0.9)
      + `<circle cx="47" cy="38" r=".9" fill="#a855f7"/><circle cx="53" cy="38" r=".9" fill="#a855f7"/>`,
    // A black cloud hangs over one person; everything else is sunny.
    darkcloudspell: (s) => sky("#3b82f6", "#93c5fd", "#e0f2fe") + T(80, 14, 0, 0.6, K.sun(6)) + `<path d="M0 66H100V80H0Z" fill="#65a30d"/>`
      + T(46, 26, 0, 1.6, K.cloud("#18181b")) + K.rain(s, 16, "#52525b", 0.9).replace(/<path d="M([\d.]+)/g, (m, x) => `<path d="M${(30 + (x % 34)).toFixed(1)}`)
      + `<circle cx="46" cy="60" r="3" fill="#fde7f3" ${ink}/><path d="M43 64H49L48 72H44Z" fill="#475569"/>`,

    // ----- old items -----
    // A cartoon bomb with a smile, its fuse already lit.
    bomba: (s) => sky("#1a0b02", "#5a2a0a", "#c2581a") + glow(66, 16, 12, "#fde047", 0.6)
      + `<circle cx="46" cy="48" r="20" fill="#18181b" ${ink}/><path d="M34 40Q36 32 44 30" stroke="#a1a1aa" stroke-width="2.4" fill="none" opacity=".7" stroke-linecap="round"/>
         <rect x="52" y="24" width="10" height="8" rx="1.5" transform="rotate(35 57 28)" fill="#3f3f46" ${ink}/><path d="M60 25Q64 18 66 16" stroke="#d6b07a" stroke-width="1.6" fill="none"/>`
      + rays(66, 16, 10, 8, "#fff7c2", 0.9) + disc(66, 16, 2.4, "#fff")
      + `<text x="46" y="53" text-anchor="middle" font-size="9" font-weight="bold" font-family="Impact, Arial Black, sans-serif" fill="#ef4444" opacity=".9">BOMBA</text>`,
    // A black blade driven through a shattered golden halo.
    godkiller: (s) => sky("#120203", "#4a0a0c", "#8a1c17") + stars(s, 8, "#fecaca", 40) + glow(50, 30, 20, "#fde68a", 0.3)
      + `<g fill="none" stroke="#f5d36a" stroke-width="3" stroke-linecap="round"><path d="M30 30A20 8 0 0 1 46 22.5"/><path d="M54 22.3A20 8 0 0 1 70 30"/><path d="M68 34A20 8 0 0 1 38 37.5"/></g>`
      + T(52, 44, 18, 1.25, O.sword("#1f1b24", "#7f1d1d")) + `<path d="M46 62Q50 70 48 78" stroke="#b91c1c" stroke-width="1.6" fill="none" opacity=".85"/>`,
    // A golden bell rings and spirits come drifting towards the sound.
    spiritbell: (s) => sky("#0b0820", "#2a2152", "#6a4f86") + stars(s, 22, "#e9d5ff", 55) + glow(50, 38, 22, "#fde68a", 0.45)
      + T(50, 40, -8, 1.2, `<path d="M-2-17Q0-22 2-17" fill="none" stroke="#7a5310" stroke-width="1.6"/><path d="M-10 6Q-10-14 0-16Q10-14 10 6L13 10H-13Z" fill="#e3ad2c" ${ink}/><circle cy="12" r="2.4" fill="#7a5310" ${ink}/>`)
      + [[20, 30], [80, 26], [24, 62], [78, 60]].map(([x, y]) => T(x, y, 0, 0.8, ghost())).join(""),
    // A balance scale weighs a heart against a drop of mana and a coin.
    exchange: (s) => BG.market(s) + `<path d="M40 70H60L56 64H44Z" fill="#5a3a12" ${ink}/><path d="M50 64V20" stroke="#b8862f" stroke-width="2.4"/>`
      + `<g transform="rotate(-6 50 24)"><path d="M24 24H76" stroke="#d6a640" stroke-width="2.2"/><path d="M24 24L17 44M24 24L31 44M76 24L69 44M76 24L83 44" stroke="#c9b48a" stroke-width=".6"/><path d="M14 44Q24 52 34 44Z M66 44Q76 52 86 44Z" fill="#b8862f" ${ink}/></g>`
      + T(23, 38, -6, 0.42, O.heart()) + T(72, 43, 0, 0.32, O.drop("#60a5fa")) + O.coin(81, 44, 3),
    // A price tag hangs from a fishing line, the hook baited with a coin.
    sell: (s) => BG.market(s) + `<path d="M50 0V24" stroke="#e7d7b0" stroke-width=".6"/>` + T(50, 36, -10, 1.2, `<path d="M-16-10H8L17 0L8 10H-16Z" fill="#f3e2b6" ${ink}/><circle cx="10" r="2" fill="#5c3415" ${ink}/><text x="-4" y="5.5" text-anchor="middle" font-size="15" font-weight="bold" font-family="Georgia, serif" fill="#2f6a26">$</text>`)
      + [[22, 66], [28, 70], [20, 73], [70, 68], [76, 72], [64, 74], [82, 66]].map(([x, y]) => O.coin(x, y, 3)).join(""),
    // A hand reaches through a mirror to take a mystery card from the other side.
    buy: (s) => BG.crypt(s) + glow(62, 34, 16, "#a78bfa", 0.55) + T(62, 34, 12, 1, K.card("#3b1f6e", "#fde68a")) + `<text x="62" y="40" text-anchor="middle" font-size="14" font-weight="bold" font-family="Georgia, serif" fill="#fde68a">?</text>`
      + T(30, 58, 35, 1.05, O.hand("#c79a74")) + O.coin(80, 64, 3.2) + O.coin(85, 68, 2.8),
    // A heart-shaped flask with a heartbeat line glowing inside.
    potion: (s) => BG.market(s) + glow(50, 50, 12, "#f87171", 0.5) + T(50, 44, 0, 1.4, O.flask("#dc2626")) + `<path d="M38 50H44L46 46L49 54L52 48H62" stroke="#fef2f2" stroke-width=".9" fill="none"/>`,
    // A crystal growing out of a frozen lake, the night sky reflected in it.
    crystal: (s) => BG.abyss(s) + `<rect y="58" width="100" height="22" fill="#082f49"/>` + T(50, 34, 0, 1.1, O.gem("#22d3ee")) + `<g opacity=".35" transform="translate(50 82) scale(1 -.6)">${O.gem("#22d3ee")}</g>` + glow(50, 34, 12, "#67e8f9", 0.6),
    // A pouch spills a river of coins that flows off the edge of the table like a waterfall.
    pouch: (s) => BG.market(s) + `<path d="M0 50H70V54H0Z" fill="#3a2414"/>` + T(30, 40, -15, 1.1, O.pouch())
      + [[44, 46], [52, 48], [60, 49], [68, 50], [72, 56], [73, 62], [72, 68], [74, 74]].map(([x, y]) => O.coin(x, y, 2.4)).join("") + glow(70, 66, 8, "#facc15", 0.4),
    // A pair of gloves sneaking along on their own, a coin in each finger.
    gloves: (s) => BG.crypt(s) + `<path d="M0 0H100V80H0Z" fill="#000" opacity=".3"/>` + T(40, 52, -20, 1, O.hand("#2a2f36")) + T(64, 50, 20, 1, `<g transform="scale(-1 1)">${O.hand("#2a2f36")}</g>`) + O.coin(36, 30, 3) + O.coin(68, 28, 3),
    // A grappling hook snags the crescent moon and drags it closer.
    hook: (s) => BG.void(s) + T(66, 26, 0, 1, K.moonC(13, "#f8f1d8", "#140a24")) + `<path d="M0 80Q30 40 60 32" stroke="#a8a29e" stroke-width="1" fill="none"/>` + T(60, 34, -30, 0.9, O.hook()),
    // A scroll unrolls into a staircase of words climbing into the stars.
    scroll: (s) => BG.void(s) + T(30, 54, -10, 1.2, O.scroll()) + `<path d="M44 48L54 40L62 42L70 32L78 34L86 22" stroke="#fde68a" stroke-width="1.6" fill="none" stroke-dasharray="3 1.5"/>` + stars(s + 1, 18, "#fde68a", 40),
    // A shell on the beach that smiles back at you.
    smileshell: (s) => sky("#7dd3fc", "#bae6fd", "#fde68a") + glow(78, 16, 10, "#fff7c2", 0.9) + disc(78, 16, 5, "#fffbe6")
      + `<path d="M0 66Q25 60 50 64T100 62V80H0Z" fill="#f5d9a6"/>`
      + T(48, 46, 0, 1.25, `<path d="M0 14L-16-4Q-14-16 0-18Q14-16 16-4Z" fill="#f9a8d4" ${ink}/><path d="M0 14L-11-12M0 14L-5-17M0 14L5-17M0 14L11-12" stroke="#db2777" stroke-width=".8" opacity=".7"/>
          <circle cx="-5" cy="-6" r="1.1" fill="#3b0a24"/><circle cx="5" cy="-6" r="1.1" fill="#3b0a24"/><path d="M-5-1Q0 4 5-1" stroke="#3b0a24" stroke-width="1.1" fill="none"/>`),
    // A heart-shaped shell glowing in a moonlit tide pool.
    heartshell: (s) => sky("#140a24", "#3b1d5c", "#7a3f8f") + stars(s, 16, "#fce7f3", 50) + `<path d="M0 64Q25 58 50 62T100 60V80H0Z" fill="#2a1240"/>`
      + glow(50, 40, 20, "#f9a8d4", 0.7) + T(50, 42, 0, 1.25, `<path d="M0 14C-18 2-14-14-4-12Q-1-11 0-7Q1-11 4-12C14-14 18 2 0 14Z" fill="#fbcfe8" ${ink}/><path d="M0 13L-9-9M0 13L-3-11M0 13L3-11M0 13L9-9" stroke="#ec4899" stroke-width=".8" opacity=".7"/>`),
    // A snake ties itself into a knot around a bottle, swallowing its own poison.
    antidote: (s) => BG.grove(s) + T(50, 44, 0, 1.3, O.flask("#22c55e")) + T(50, 44, 0, 1, O.snake("#15803d")),

    // ----- new items -----
    // A honey drop the size of a house, a bee asleep on top.
    honeydrop: (s) => BG.grove(s) + T(50, 46, 0, 1.6, O.drop("#f59e0b")) + T(50, 20, 0, 1, `<ellipse rx="4" ry="3" fill="#facc15" ${ink}/><path d="M-1-3V3M1.5-3V3" stroke="#111" stroke-width=".8"/><ellipse cx="-2" cy="-4" rx="2.4" ry="1.4" fill="#e0f2fe" opacity=".8"/>`) + glow(50, 50, 12, "#fde68a", 0.4),
    // A bottle of syrup poured over a heart-shaped pancake moon.
    berrysyrup: (s) => BG.void(s) + stars(s, 20) + T(56, 46, 0, 1.4, O.heart("#be185d")) + T(30, 20, 120, 1, O.flask("#9f1239")) + `<path d="M36 26Q46 32 52 36" stroke="#be185d" stroke-width="2" fill="none"/>`,
    // A teapot of rosehip brew pours a river that flows through a little valley.
    rosehipbrew: (s) => BG.dawn(s) + T(30, 30, 20, 1, `<path d="M-12 0Q-12-12 0-12Q12-12 12 0Q12 10 0 10Q-12 10-12 0Z" fill="#be123c" ${ink}/><path d="M12-4Q20-6 22-12" stroke="#be123c" stroke-width="2.4" fill="none"/><path d="M-4-12H4V-15H-4Z" fill="#7f1d1d"/>`)
      + `<path d="M46 26Q56 50 50 80H64Q66 50 52 26Z" fill="#e11d48" opacity=".75"/>` + `<path d="M0 72Q30 60 50 70Q70 60 100 72V80H0Z" fill="#7c2d55"/>`,
    // A dewdrop holds the whole Milky Way inside it.
    starlightdew: (s) => sky("#020617", "#0f172a", "#1e293b") + T(50, 40, 0, 2, O.drop("#1e1b4b")) + `<g clip-path="none">${stars(s, 14, "#fff", 30).replace(/cx="([\d.]+)"/g, (m, x) => `cx="${(38 + x * 0.24).toFixed(1)}"`).replace(/cy="([\d.]+)"/g, (m, y) => `cy="${(26 + y * 0.9).toFixed(1)}"`)}</g>`
      + `<path d="M42 30Q50 40 58 50" stroke="#e0e7ff" stroke-width="2" opacity=".35" filter="url(#rb-soft)"/>` + glow(50, 40, 22, "#a5b4fc", 0.3),
    // A bluebell rings like a bell and the sound is blue.
    bluebell: (s) => BG.grove(s) + T(50, 50, 0, 1.8, K.bell("#60a5fa")) + `<g fill="none" stroke="#93c5fd" opacity=".6">${[8, 12, 16].map((r) => `<path d="M${50 + r} 30A${r} ${r} 0 0 1 ${50 + r} 50"/>`).join("")}</g>`,
    // A lily that blooms only under the moon, the moon sitting in its petals like a pearl.
    moonlily: (s) => BG.void(s) + stars(s, 20) + K.sea("#0b0a24", 64, "#c4b5fd") + T(50, 50, 0, 1.6, K.flower("#f5f3ff", "#f8f1d8")) + glow(50, 40, 8, "#f8f1d8", 0.8),
    // Lavender smoke curls up from an incense stick into the shape of sleeping clouds.
    lavendersmoke: (s) => sky("#1a1035", "#4a3a7a", "#a090d0") + T(50, 62, 0, 1.3, K.incense("#c4b5fd")) + T(40, 16, 0, 0.6, K.cloud("#e9d5ff")) + T(64, 10, 0, 0.5, K.cloud("#e9d5ff")),
    // A pale mushroom glowing in a graveyard, a ghost curled up under its cap.
    ghostcap: (s) => BG.crypt(s) + glow(50, 44, 18, "#c4b5fd", 0.5) + T(50, 48, 0, 1.4, K.mushroom("#e7e5e4", "#c4b5fd")) + T(50, 58, 0, 0.7, ghost("#f5f3ff", 0.7)),
    // A vial balanced on a spinning coin: heads it heals, tails it hurts.
    coinflipvial: (s) => sky("#1a1a24", "#3a3a4a", "#6a5a4a") + T(50, 60, 0, 1, `<ellipse rx="12" ry="3" fill="#facc15" ${ink}/>`) + T(50, 38, 0, 1.1, O.flask("#a855f7"))
      + `<path d="M50 30V46" stroke="#fff" stroke-width=".6" opacity=".7"/>` + T(36, 50, 0, 0.35, O.heart("#ef4444")) + T(64, 50, 0, 0.4, O.skull()),
    // A pinch of dust turns a mouse into a muscle-bound giant.
    brutedust: (s) => BG.forge(s) + T(28, 40, -20, 1, O.jar("#dc2626")) + `<path d="M36 34Q46 30 52 40" stroke="#fca5a5" stroke-width="3" opacity=".5" fill="none" filter="url(#rb-soft)"/>`
      + T(66, 50, 0, 1, `<ellipse rx="10" ry="12" fill="#a8a29e" ${ink}/><circle cy="-14" r="6" fill="#a8a29e" ${ink}/><circle cx="-5" cy="-19" r="3" fill="#a8a29e" ${ink}/><circle cx="5" cy="-19" r="3" fill="#a8a29e" ${ink}/><path d="M-10-2Q-18-8-16-14M10-2Q18-8 16-14" stroke="#a8a29e" stroke-width="5" stroke-linecap="round" fill="none"/>`),
    // A stitched doll holds a wish in its hands, glowing like a star.
    wishingdoll: (s) => sky("#0b0a24", "#2b2766", "#5b4f9e") + stars(s, 18) + T(50, 48, 0, 1.6, K.doll("#fca5a5", "#c4b5fd")) + glow(50, 50, 6, "#fde68a", 0.9) + K.sparkle(50, 50, 3, "#fff"),
    // A lucky charm with a slippery hand: everything nearby slides out of reach.
    butterfingercharm: (s) => BG.market(s) + T(50, 26, 0, 1, K.amulet("#e3ad2c", "#fde047")) + T(30, 54, 30, 0.6, K.card()) + T(52, 62, -20, 0.6, K.card()) + T(72, 56, 50, 0.6, K.card())
      + `<g stroke="#f5f0e6" stroke-width=".6" opacity=".6"><path d="M26 44L22 40M54 50L56 46M74 46L78 42"/></g>`,
    // A salt cellar pours white salt that erases whatever it lands on.
    forgettingsalt: (s) => sky("#1a1a1a", "#3a3a3a", "#5a5a5a") + T(36, 24, 140, 1.2, K.salt()) + `<path d="M44 30Q50 46 54 56" stroke="#f1f5f9" stroke-width="2" stroke-dasharray="1 1.5"/>`
      + T(60, 60, 0, 1, K.card("#3b1f6e", "#fde68a")) + `<path d="M52 52H68V60H52Z" fill="#5a5a5a"/>`,
    // An old bone carved with runes; something enormous stirs in the dark behind it.
    cursedbone: (s) => sky("#0f0208", "#2a0610", "#3a0a14") + glow(66, 30, 20, "#7f1d1d", 0.7) + `<circle cx="60" cy="28" r="1.6" fill="#ef4444"/><circle cx="72" cy="28" r="1.6" fill="#ef4444"/>`
      + T(42, 56, -20, 1.3, K.bone()) + `<g stroke="#7f1d1d" stroke-width=".7"><path d="M34 54L36 58M40 52L42 56M46 50L48 54"/></g>`,
    // A charm shaped like a lifebuoy, floating in a dark sea.
    lifesavercharm: (s) => sky("#020617", "#0c1a3a", "#1e3a5f") + K.sea("#0b1a33", 54) + T(50, 46, 0, 1.4, `<circle r="12" fill="none" stroke="#f8fafc" stroke-width="6"/><circle r="12" fill="none" stroke="#dc2626" stroke-width="6" stroke-dasharray="9.4 9.4"/><circle r="15" fill="none" ${ink}/><circle r="9" fill="none" ${ink}/>`)
      + glow(50, 46, 18, "#fef9c3", 0.3),
    // A stone mortar sits under a darkening sky, waiting for its pestle to fall.
    stonemortar: (s) => BG.storm(s) + T(50, 56, 0, 1.4, K.mortar("#a8a29e")) + `<path d="M50 6V30" stroke="#fef9c3" stroke-width="1" stroke-dasharray="2 2" opacity=".7"/>` + T(50, 6, 0, 0.5, K.pestle()),
  });
})();
