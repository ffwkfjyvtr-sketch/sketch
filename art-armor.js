// =====================================================================
//  SKETCH — ARMOR & RING PAINTINGS (one surreal scene per card, keyed by card id)
// =====================================================================
(() => {
  const { S, BG, O, T, K, sky, glow, disc, stars, rays, ink, HILLS, DUNES, TREES, WAVES } = window.ART;
  const ogreArm = (c = "#4d7c0f") => `<path d="M-30 20Q-24-4-6-6Q6-8 10 4L4 20Z" fill="${c}" ${ink}/>`;
  const clipShield = (cid, inner, rim) => `<defs><clipPath id="${cid}"><path d="M0-19L15-14Q15 6 0 20Q-15 6-15-14Z"/></clipPath></defs><g clip-path="url(#${cid})">${inner}</g>${K.shield("none", rim)}`;

  Object.assign(S, {
    // ----- no element -----
    // A snail wears the leather cap as it crawls across a giant leaf.
    leathercap: (s) => BG.grove(s) + T(50, 62, -8, 2.2, `<path d="M-20 4Q0-10 22 2Q0 10-20 4Z" fill="#4d7c0f" ${ink}/><path d="M-18 4Q0 0 20 2" stroke="#a3e635" stroke-width=".4" fill="none"/>`)
      + T(50, 50, 0, 1, `<circle r="7" fill="#d6b07a" ${ink}/><path d="M0 0Q3-3 0-5Q-4-3-2 2Q2 4 4 0" stroke="#7c4a1f" stroke-width=".8" fill="none"/><path d="M6 4Q14 4 16 0L14-4" stroke="#a3a3a3" stroke-width="2" fill="none"/>`)
      + T(50, 42, 0, 0.6, `<path d="M-16 6Q-16-14 0-16Q16-14 16 6Z" fill="#a8763e" ${ink}/><path d="M-16 6H20Q22 9 16 10H-16Z" fill="#7c5225" ${ink}/>`),
    // Little winged boots walk on a path of clouds into the sunset.
    skyboots: (s) => BG.dawn(s) + [[20, 66], [40, 60], [62, 56], [84, 50]].map(([x, y], i) => T(x, y, 0, 0.6 + i * 0.1, K.cloud())).join("")
      + T(46, 40, 0, 1, K.boot("#e0f2fe", "#7dd3fc")) + T(44, 32, 0, 0.45, K.wings()),
    // A leather jacket hangs on a scarecrow in a wheat field under the moon.
    leatherclothes: (s) => sky("#0a0a1a", "#2a2a4a", "#5a4a3a") + T(80, 16, 0, 0.8, O.moon(8)) + `<path d="M0 64H100V80H0Z" fill="#7c5a2a"/><g stroke="#c9a227" stroke-width=".6">${Array.from({ length: 20 }, (_, i) => `<path d="M${i * 5 + 2} 80V${64 + (i % 3)}"/>`).join("")}</g>`
      + `<path d="M50 80V20M30 30H70" stroke="#5b3a1e" stroke-width="2"/>` + T(50, 40, 0, 1, O.vest("#8b5a2b")) + `<circle cx="50" cy="16" r="5" fill="#d6b07a" ${ink}/><path d="M43 13H57L50 5Z" fill="#7c4a1f"/>`,
    // Iron gauntlets hold up the moon so it can't fall.
    irongauntlets: (s) => BG.void(s) + stars(s, 20) + T(50, 24, 0, 1.2, O.moon(12)) + T(34, 52, 20, 0.9, K.glove("#9ca3af")) + T(66, 52, -20, 0.9, `<g transform="scale(-1 1)">${K.glove("#9ca3af")}</g>`),
    // Giant ogre shoes stamp down next to a village; the last footprint has become a lake.
    ogreshoes: (s) => sky("#1a2a1a", "#4a6a3a", "#a0b080") + `<path d="M0 62H100V80H0Z" fill="#3f6212"/><ellipse cx="22" cy="70" rx="14" ry="5" fill="#0c4a6e"/>`
      + `<g fill="#f5f0e6">${[74, 82, 90].map((x) => `<rect x="${x}" y="62" width="5" height="6"/><path d="M${x - 1} 62L${x + 2.5} 58L${x + 6} 62Z" fill="#b91c1c"/>`).join("")}</g>` + T(52, 42, 0, 1.6, K.boot("#5b3a1e", "#1a0a04")),
    // Gauntlets made of cloud catch a falling star.
    skygauntlets: (s) => sky("#0b1a3a", "#2a4a8a", "#7aa0e0") + stars(s, 16) + T(50, 60, 0, 1.6, K.cloud()) + T(50, 46, 0, 1, K.glove("#e0f2fe"))
      + glow(52, 22, 8, "#fde047", 0.7) + K.sparkle(52, 22, 5, "#fde047") + `<path d="M52 22L74 4" stroke="#fde047" stroke-width=".8" opacity=".6"/>`,
    // An iron shield is the front door of a grassy hillside.
    ironshield: (s) => BG.grove(s) + `<path d="M0 80V44Q50 22 100 44V80Z" fill="#3f6212"/>` + glow(50, 52, 18, "#fde68a", 0.3) + T(50, 54, 0, 1.2, K.shield("#64748b", "#cbd5e1")) + `<circle cx="58" cy="56" r="1.2" fill="#e3ad2c"/>`,
    // An empty suit of iron armor sits on a throne in a ruined hall.
    ironarmor: (s) => BG.crypt(s) + `<path d="M30 76V28H70V76Z" fill="#3a2a1a" ${ink}/><path d="M28 28H72L68 22H32Z" fill="#7f1d1d"/>`
      + T(50, 50, 0, 1.15, K.armor("#9aa3ad")) + T(50, 26, 0, 0.6, K.helmet("#94a3b8", "#000")),
    // Birds fly out of the visor of a helmet with a whole cloudy sky inside.
    skyhelm: (s) => sky("#1e3a8a", "#60a5fa", "#dbeafe") + T(50, 46, 0, 1.7, K.helmet("#cbd5e1", "#7dd3fc")) + K.birds(s, 7, "#0f172a", [56, 8, 40, 30]),
    // Huge green arms in ogre bracers crush a boulder to gravel.
    ogrebracers: (s) => BG.dune(s) + T(28, 52, 0, 1, ogreArm()) + T(72, 52, 0, 1, `<g transform="scale(-1 1)">${ogreArm()}</g>`)
      + T(32, 46, 30, 0.8, K.bracer("#57534e", "#d6d3d1")) + T(68, 46, -30, 0.8, K.bracer("#57534e", "#d6d3d1")) + `<circle cx="50" cy="40" r="9" fill="#78716c" ${ink}/><path d="M46 34L50 40L48 46M54 36L52 42" stroke="#292524" stroke-width=".8" fill="none"/>`
      + [[42, 56], [56, 58], [48, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#78716c"/>`).join(""),
    // Steel bracers orbit a pillar of light like rings round a planet.
    steelbracers: (s) => BG.void(s) + stars(s, 14) + `<path d="M46 0H54V80H46Z" fill="#e0f2fe" opacity=".5" filter="url(#rb-soft)"/>` + T(50, 30, -8, 0.9, `<ellipse rx="16" ry="4" fill="none" stroke="#cbd5e1" stroke-width="3.4"/>`) + T(50, 52, 8, 1, `<ellipse rx="18" ry="5" fill="none" stroke="#94a3b8" stroke-width="3.4"/>`),
    // A pair of socks walks by itself, ghostly feet inside them.
    spiritsocks: (s) => sky("#0b1020", "#1e2a4a", "#3a4a7a") + K.floor(60, "#1e293b", "#94a3b8") + T(40, 46, -5, 1, K.sock("#e0e7ff", "#a78bfa")) + T(62, 50, 5, 1, K.sock("#e0e7ff", "#a78bfa"))
      + `<path d="M40 30Q36 22 40 14M62 34Q66 26 62 18" stroke="#c4b5fd" stroke-width="3" opacity=".5" fill="none" filter="url(#rb-soft)"/>`,
    // A giant steel helmet half-buried in the dunes, with somebody living in it.
    steelhelmet: (s) => BG.dune(s) + T(50, 54, 0, 1.8, K.helmet("#94a3b8", "#fde68a")) + `<path d="M20 72Q50 64 80 72V80H20Z" fill="#a8552a"/><path d="M44 72V64H50V72" fill="#5b3a1e"/>`,
    // A shield that is a window onto a sky full of floating whales.
    skyshield: (s) => sky("#0f172a", "#1e293b", "#334155") + stars(s, 12) + T(50, 40, 0, 1.6, clipShield("skysh", `<rect x="-20" y="-20" width="40" height="40" fill="#7dd3fc"/>${T(-2, -5, 0, 0.35, K.whale("#e0f2fe"))}${T(6, 8, 0, 0.25, K.cloud())}`, "#e2e8f0")),
    // A horned ogre helmet sits on a throne of boulders.
    ogrehelmet: (s) => BG.storm(s) + [[30, 68, 10], [50, 64, 14], [70, 68, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#57534e" ${ink}/>`).join("")
      + T(50, 38, 0, 1.3, `<path d="M-14-6Q-26-16-22-30Q-18-18-10-12Z M14-6Q26-16 22-30Q18-18 10-12Z" fill="#f5efe0" ${ink}/>` + K.helmet("#57534e", "#ef4444")),
    // The visor of a helmet opens onto a moonlit night.
    moonlighthelmet: (s) => BG.void(s) + stars(s, 20) + T(50, 42, 0, 1.6, K.helmet("#c7d2fe", "#0b0412")) + glow(50, 45, 8, "#f8f1d8", 0.6) + T(50, 45, 0, 0.3, O.moon(6)),
    // A suit of steel armor stands guard in the rain, never moving.
    steelarmor: (s) => BG.storm(s) + K.rain(s, 40) + T(50, 52, 0, 1.3, K.armor("#94a3b8")) + T(50, 26, 0, 0.7, K.helmet("#94a3b8", "#000")),
    // Armor sculpted out of sunset clouds.
    skyarmor: (s) => BG.dawn(s) + T(50, 44, 0, 1.5, K.armor("#fde7f3", "#fde68a")) + T(26, 24, 0, 0.6, K.cloud()) + T(76, 62, 0, 0.7, K.cloud()) + K.birds(s, 4, "#7c2d55"),
    // A massive spiked ogre breastplate chained to the ground.
    ogrearmor: (s) => BG.forge(s) + T(50, 42, 0, 1.5, K.armor("#44403c", "#a8a29e")) + `<g fill="#d6d3d1">${[[38, 28], [50, 24], [62, 28], [40, 48], [60, 48]].map(([x, y]) => `<path d="M${x - 2} ${y}L${x} ${y - 5}L${x + 2} ${y}Z"/>`).join("")}</g>`
      + T(18, 72, -30, 1, K.chain(5)) + T(64, 64, 30, 1, K.chain(5)),
    // An empty hood with a whole galaxy where the face should be.
    spirithood: (s) => sky("#05010d", "#1a0a2e", "#2a0a46") + T(50, 44, 0, 1.6, `<path d="M0-24Q-16-22-18 2Q-20 20-26 28H26Q20 20 18 2Q16-22 0-24Z" fill="#4c1d95" ${ink}/><path d="M0-14Q-9-12-9 0Q-9 8 0 10Q9 8 9 0Q9-12 0-14Z" fill="#05010d"/>`)
      + T(50, 42, 0, 0.45, K.vortex("#e9d5ff", 0.9)) + K.sparkles(s, 6, "#e9d5ff", [43, 30, 14, 16]),
    // Feathered bracers flutter like doves around a beam of light.
    angelbracers: (s) => BG.dawn(s) + `<path d="M44 0H56L60 80H40Z" fill="#fff7c2" opacity=".35" filter="url(#rb-soft)"/>` + T(32, 42, 20, 0.9, K.bracer("#f8fafc", "#fde68a")) + T(68, 42, -20, 0.9, K.bracer("#f8fafc", "#fde68a"))
      + T(32, 32, 0, 0.4, K.wings()) + T(68, 32, 0, 0.4, K.wings()),
    // A helmet crackling with lightning.
    energyhelm: (s) => sky("#0a0a1a", "#1e1b4b", "#312e81") + glow(50, 40, 20, "#67e8f9", 0.5) + T(50, 46, 0, 1.6, K.helmet("#a5b4fc", "#67e8f9"))
      + [[28, 22, -30], [72, 22, 30], [50, 10, 0]].map(([x, y, r]) => T(x, y, r, 0.3, O.bolt("#67e8f9"))).join(""),
    // A shield lies on a lake; the moon's reflection is exactly where its emblem should be.
    moonlightshield: (s) => BG.void(s) + stars(s, 20) + K.sea("#0b0a24", 62, "#c4b5fd") + T(80, 16, 0, 0.7, O.moon(8)) + T(50, 42, 0, 1.4, K.shield("#1e1b4b", "#c7d2fe", `<circle r="5" fill="#f8f1d8"/>`)),
    // Armor with glowing circuits running through it like veins.
    energyarmor: (s) => sky("#020617", "#0f172a", "#1e293b") + glow(50, 44, 18, "#22d3ee", 0.35) + T(50, 44, 0, 1.5, K.armor("#1e293b", "#22d3ee"))
      + `<g stroke="#22d3ee" stroke-width=".8" fill="none" filter="url(#rb-glow)"><path d="M40 30V40H46V50M60 30V38H54V54M44 60H56"/></g>`,
    // A tiny cap with a halo and wings, floating up through the clouds.
    angelcap: (s) => BG.dawn(s) + T(50, 68, 0, 2, K.cloud()) + T(50, 44, 0, 1, K.wings()) + T(50, 46, 0, 1, `<path d="M-14 6Q-14-12 0-14Q14-12 14 6Z" fill="#f8fafc" ${ink}/><path d="M-14 6H14" stroke="#fde68a" stroke-width="2"/>`)
      + T(50, 24, 0, 1, K.halo(8)),
    // A sphere of force around a beating crystal core.
    corebarrier: (s) => BG.void(s) + `<circle cx="50" cy="40" r="26" fill="#67e8f9" fill-opacity=".12" stroke="#a5f3fc" stroke-width="1.2" filter="url(#rb-glow)"/>`
      + `<path d="M24 40Q50 28 76 40M24 40Q50 52 76 40" stroke="#a5f3fc" stroke-width=".5" fill="none" opacity=".6"/>` + glow(50, 40, 10, "#67e8f9", 0.8) + T(50, 40, 0, 0.6, O.gem("#22d3ee")),
    // A sash flows like a river through the night, carrying little spirits along.
    spiritsash: (s) => sky("#0b1020", "#1e2a4a", "#3a4a7a") + stars(s, 14) + `<path d="M0 30Q30 10 50 34T100 40" stroke="#a78bfa" stroke-width="10" fill="none" opacity=".75"/>`
      + [[20, 22], [46, 32], [78, 38]].map(([x, y]) => T(x, y, 0, 0.6, `<path d="M-4 6Q-5-4 0-5Q5-4 4 6L2 4L0 6L-2 4Z" fill="#f5f3ff" opacity=".9"/>`)).join(""),
    // Armor engraved with every phase of the moon.
    moonlightarmor: (s) => BG.void(s) + stars(s, 16) + T(50, 46, 0, 1.5, K.armor("#312e81", "#c7d2fe"))
      + [[38, 36, 0], [46, 34, 0.3], [54, 34, 0.6], [62, 36, 1]].map(([x, y, k]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#f8f1d8"/><circle cx="${(x + 2.4 * k).toFixed(1)}" cy="${y}" r="2.4" fill="#312e81"/>`).join(""),
    // A crystal core caged in iron bars, glowing hard enough to light the room.
    coreprotector: (s) => BG.crypt(s) + glow(50, 42, 22, "#a855f7", 0.5) + T(50, 42, 0, 0.9, O.gem("#c084fc"))
      + `<g stroke="#57534e" stroke-width="2">${[36, 43, 50, 57, 64].map((x) => `<path d="M${x} 18V66"/>`).join("")}</g><path d="M32 18H68M32 66H68" stroke="#3f3f46" stroke-width="3"/>`,
    // A shield with great wings stands at the gate of heaven.
    angelshield: (s) => BG.dawn(s) + T(50, 70, 0, 2.4, K.cloud()) + T(50, 38, 0, 1.2, K.wings()) + T(50, 44, 0, 1.2, K.shield("#f8fafc", "#fde68a", `<path d="M0-10V10M-6-2H6" stroke="#e3ad2c" stroke-width="2"/>`)) + T(50, 14, 0, 1, K.halo(8)),
    // Angel armor rising out of a sea of clouds, light pouring from its collar.
    angelarmor: (s) => BG.dawn(s) + T(50, 70, 0, 2.6, K.cloud()) + T(50, 40, 0, 1.4, K.wings()) + T(50, 48, 0, 1.3, K.armor("#f8fafc", "#fde68a")) + rays(50, 28, 12, 20, "#fff7c2", 0.4) + T(50, 16, 0, 1, K.halo(7)),
    // A ring rises out of the ocean like an island, a trident crowning its gem.
    neptunering: (s) => sky("#0c1a3a", "#1e4a7a", "#7dd3fc") + K.sea("#0c4a6e", 56) + T(50, 46, 0, 1.4, K.ring("#7dd3fc", "#0ea5e9"))
      + `<path d="M50 24V12M45 17V12M55 17V12M45 17H55" stroke="#e0f2fe" stroke-width="1.2" fill="none"/>` + K.bubbles(s, 8),
    // A ring rests in an open clam shell, coins spilling out.
    venusring: (s) => sky("#3a1a2a", "#a05a7a", "#f8c8d8") + `<path d="M20 60Q50 76 80 60Q50 66 20 60Z" fill="#fbcfe8" ${ink}/><path d="M20 60Q50 26 80 60Z" fill="#fce7f3" ${ink}/>`
      + T(50, 52, 0, 0.9, K.ring("#e3ad2c", "#f472b6")) + [[26, 70], [70, 72], [80, 66]].map(([x, y]) => O.coin(x, y, 2.6)).join(""),
    // A rainbow curtain hangs in a doorway in the middle of the desert.
    rainbowcurtain: (s) => BG.dune(s) + T(50, 44, 0, 1.4, `<rect x="-22" y="-24" width="44" height="46" fill="none" stroke="#7c4a1f" stroke-width="3"/>` + K.curtain()),
    // A mirror shows the attacker their own blade turned back on them.
    supermirror: (s) => BG.dawn(s) + T(50, 40, 0, 1.4, O.mirror(`<rect x="-15" y="-20" width="30" height="40" fill="#1e1b4b"/>${T(0, 8, 180, 0.4, O.sword("#e5e7eb", "#7f1d1d"))}<circle cx="0" cy="-8" r="3" fill="#fca5a5"/>`))
      + T(18, 60, 20, 0.5, O.sword("#e5e7eb", "#7f1d1d")),

    // ----- Fire -----
    // Gloves that crackle with sparks every time the fingers move.
    sparkgloves: (s) => BG.ember(s) + T(38, 48, 15, 1, K.glove("#9a3412")) + T(64, 48, -15, 1, `<g transform="scale(-1 1)">${K.glove("#9a3412")}</g>`) + K.embers(s, 22, "#fde047"),
    // Boots that leave burning footprints across the dark.
    flameboots: (s) => sky("#0d0303", "#2a0a05", "#3a1006") + K.floor(56, "#1a0706", "#7c2d12") + T(66, 44, 0, 1, K.boot("#b91c1c", "#450a0a"))
      + [[18, 74], [32, 68], [46, 63]].map(([x, y]) => T(x, y, 0, 0.32, O.flame())).join(""),
    // A helmet with a campfire burning inside it.
    flamehelm: (s) => BG.ember(s) + T(50, 46, 0, 1.5, K.helmet("#7f1d1d", "#ff7a1a")) + glow(50, 46, 10, "#ff7a1a", 0.7) + T(50, 44, 0, 0.4, O.flame()),
    // A shield made of a frozen moment of fire, the flames locked in place.
    flameshield: (s) => BG.ember(s) + T(50, 42, 0, 1.3, K.shield("#9a3412", "#fdba74", O.flame(0.7))) + K.embers(s, 12),
    // Chain mail woven out of tiny flames.
    flamemail: (s) => sky("#120404", "#3a0a05", "#6b1a0a") + T(50, 42, 0, 1.3, O.vest("#7f1d1d"))
      + Array.from({ length: 12 }, (_, i) => T(40 + (i % 4) * 7, 32 + Math.floor(i / 4) * 8, 0, 0.16, O.flame())).join(""),
    // A shield on fire floats over a lake of lava, refusing to burn up.
    burningshield: (s) => sky("#120404", "#3a0a05", "#6b1a0a") + `<path d="M0 64H100V80H0Z" fill="#ea580c"/>` + glow(50, 70, 30, "#fbbf24", 0.6)
      + T(50, 40, 0, 1.2, K.shield("#57534e", "#f97316")) + T(50, 18, 0, 0.8, O.flame()),
    // A jacket burns on a hanger in an empty room, never burning away.
    burningjacket: (s) => sky("#1a0a04", "#3a1a08", "#5a2a0a") + `<path d="M40 14Q50 6 60 14" stroke="#a8a29e" stroke-width="1.4" fill="none"/>`
      + T(50, 44, 0, 1.3, O.vest("#57534e")) + T(40, 30, 0, 0.6, O.flame()) + T(60, 34, 0, 0.5, O.flame()) + T(52, 54, 0, 0.45, O.flame()),
    // A grinning mask with a fevered blush and flames for hair.
    frenzymask: (s) => BG.ember(s) + T(50, 26, 0, 0.9, O.flame()) + T(36, 30, -20, 0.6, O.flame()) + T(64, 30, 20, 0.6, O.flame())
      + T(50, 46, 0, 1.4, K.mask("#fde68a", "#7f1d1d")) + `<circle cx="41" cy="51" r="2.4" fill="#f87171" opacity=".7"/><circle cx="59" cy="51" r="2.4" fill="#f87171" opacity=".7"/>`,
    // Armor shimmering in a desert heat haze; you can't tell where it really is.
    heathazearmor: (s) => BG.dune(s) + `<g opacity=".35">${T(38, 42, 0, 1.2, K.armor("#f59e0b"))}${T(62, 44, 0, 1.2, K.armor("#f59e0b"))}</g>` + T(50, 44, 0, 1.3, K.armor("#ea580c", "#fde68a"))
      + `<g stroke="#fef3c7" stroke-width=".6" fill="none" opacity=".6"><path d="M10 30Q20 28 30 30T50 30T70 30T90 30M10 60Q20 58 30 60T50 60T70 60T90 60"/></g>`,
    // A red planet glows above a ring, ready to strike back.
    marsring: (s) => BG.void(s) + stars(s, 20) + T(50, 48, 0, 1.5, K.ring("#b91c1c", "#ef4444")) + glow(50, 16, 8, "#ef4444", 0.6) + T(50, 16, 0, 0.7, `<circle r="6" fill="#dc2626" ${ink}/><path d="M-5-1Q0 1 5-1" stroke="#7f1d1d" stroke-width=".8" fill="none"/>`),

    // ----- Water -----
    // Shoes that walk on water, leaving ripples behind.
    aquashoes: (s) => BG.abyss(s) + K.sea("#0e7490", 56) + `<g fill="none" stroke="#a5f3fc" opacity=".7">${[[28, 68], [54, 63]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="2"/><ellipse cx="${x}" cy="${y}" rx="13" ry="3.4"/>`).join("")}</g>`
      + T(58, 50, 0, 0.9, K.boot("#38bdf8", "#0c4a6e")),
    // Gloves made of water; fish swim inside the fingers.
    aquagloves: (s) => BG.abyss(s) + T(50, 44, 0, 1.3, K.glove("#38bdf8")) + T(48, 38, 0, 0.45, K.fish("#fbbf24")) + T(54, 54, 180, 0.4, K.fish("#f472b6")) + K.bubbles(s, 8),
    // Ice boots skating across a frozen lake under the aurora.
    iceboots: (s) => sky("#020617", "#0f3a4a", "#22d3ee") + `<path d="M0 22Q30 6 60 20T100 12" stroke="#4ade80" stroke-width="6" opacity=".35" fill="none" filter="url(#rb-soft)"/>`
      + `<path d="M0 58H100V80H0Z" fill="#bae6fd"/>` + T(50, 44, 0, 1.1, K.boot("#e0f2fe", "#94a3b8")) + `<path d="M40 57H66" stroke="#64748b" stroke-width="1.4"/><path d="M30 66Q50 62 70 68" stroke="#fff" stroke-width=".6" fill="none"/>`,
    // A helmet carved out of an iceberg.
    icehelm: (s) => BG.ice(s) + K.sea("#0c4a6e", 54) + T(50, 46, 0, 1.6, K.helmet("#e0f7ff", "#38bdf8")),
    // A shield of ice with a snowflake frozen into its heart.
    iceshield: (s) => BG.ice(s) + K.snow(s, 20) + T(50, 42, 0, 1.3, K.shield("#bae6fd", "#f0f9ff", `<path d="M0-8V8M-7-4L7 4M-7 4L7-4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`)),
    // Armor of icicles standing alone on a glacier.
    icearmor: (s) => BG.ice(s) + T(50, 42, 0, 1.4, K.armor("#bae6fd", "#f0f9ff")) + T(50, 58, 0, 1.2, K.drips(24, "#e0f7ff", s)),
    // Giant mittens building a snowman, who is wearing smaller mittens.
    snowmittens: (s) => sky("#0a1a2f", "#2a5a8a", "#a5d8f0") + K.snow(s, 30) + `<path d="M0 66H100V80H0Z" fill="#f8fafc"/>`
      + `<circle cx="60" cy="58" r="9" fill="#f8fafc" ${ink}/><circle cx="60" cy="44" r="6" fill="#f8fafc" ${ink}/><circle cx="58" cy="43" r=".8" fill="#111"/><circle cx="62" cy="43" r=".8" fill="#111"/>`
      + T(30, 46, 20, 1, `<path d="M-6 10V-4Q-6-12 0-12Q6-12 6-4V10Z M-6 0Q-12 0-10-6Q-8-8-6-4" fill="#dc2626" ${ink}/><path d="M-6 6H6" stroke="#fff" stroke-width="2"/>`),
    // A mask of snow; its breath freezes the air in front of it.
    snowmask: (s) => BG.ice(s) + K.snow(s, 24) + T(42, 42, 0, 1.4, K.mask("#f8fafc", "#0c4a6e")) + `<path d="M56 50Q74 46 92 52" stroke="#e0f7ff" stroke-width="4" fill="none" opacity=".7" filter="url(#rb-soft)"/>`,
    // A ring of liquid silver, fog dripping from its gem.
    mercuryring: (s) => sky("#1a1a24", "#3a3a4a", "#6a6a7a") + T(50, 40, 0, 1.5, K.ring("#cbd5e1", "#e2e8f0")) + `<rect x="18" y="56" width="64" height="20" rx="10" fill="#e2e8f0" opacity=".5" filter="url(#rb-blur)"/>`,

    // ----- Wood -----
    // A fox asleep in a meadow, wearing a crown of grass.
    grasscrown: (s) => BG.grove(s) + `<path d="M0 64H100V80H0Z" fill="#3f6212"/>` + T(50, 62, 0, 1.4, `<path d="M-14 4Q-14-6 0-6Q12-6 14 0Q20 0 18 4Z" fill="#ea580c" ${ink}/><path d="M12-2L16-8L14-1" fill="#ea580c" ${ink}/><path d="M-14 4Q-22 0-18-6" stroke="#ea580c" stroke-width="3" fill="none"/>`)
      + T(66, 52, 0, 0.45, K.crownLeaf("#84cc16")),
    // A wooden shield with a tree still growing out of it.
    woodenshield: (s) => BG.grove(s) + T(50, 52, 0, 1.15, O.roundShield("#a16207", "#5b3a1e")) + T(50, 30, 0, 0.8, K.tree("#15803d")),
    // Bracers made of tree roots, gripping the arm and the ground at once.
    sacredtreebracers: (s) => BG.grove(s) + glow(50, 40, 14, "#d9f99d", 0.4) + T(50, 40, 0, 1.2, K.bracer("#78350f", "#a3e635")) + `<path d="M42 54Q38 66 30 76M50 56V78M58 54Q62 66 70 76" stroke="#5b3a1e" stroke-width="1.6" fill="none"/>`,
    // A shield that is a tiny forest seen from above.
    groveshield: (s) => sky("#06220f", "#1f5130", "#9fc28a") + T(50, 42, 0, 1.4, clipShield("grsh", `<rect x="-20" y="-20" width="40" height="40" fill="#3f6212"/>${[[-6, -8], [5, -6], [-3, 4], [7, 6], [0, -14], [-8, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#15803d" ${ink}/>`).join("")}<path d="M-12 14Q0 6 12 14" stroke="#7dd3fc" stroke-width="1.4" fill="none"/>`, "#a16207")),
    // A robe woven from amber resin, glowing like honey in a sunbeam.
    resinwovenrobe: (s) => BG.grove(s) + `<path d="M40 0H60L66 80H34Z" fill="#fde68a" opacity=".25" filter="url(#rb-soft)"/>` + glow(50, 44, 16, "#fbbf24", 0.35) + T(50, 44, 0, 1.2, K.robe("#d97706", "#fde68a")),
    // A shield made of a whole forest, birds nesting in its rim.
    forestshield: (s) => BG.grove(s) + T(50, 44, 0, 1.3, O.roundShield("#166534", "#3f6212")) + T(50, 42, 0, 0.6, K.tree("#22c55e")) + K.birds(s, 4, "#052e16", [30, 8, 40, 14]),
    // A steel shield wrapped in ivy, a flower blooming from its boss.
    steelshield: (s) => BG.grove(s) + T(50, 42, 0, 1.3, K.shield("#94a3b8", "#e2e8f0")) + `<path d="M36 26Q44 40 40 52Q48 60 60 54" stroke="#15803d" stroke-width="1.4" fill="none"/>` + T(50, 44, 0, 0.5, K.flower("#f472b6", "#fde047")),
    // A breastplate of amber with an ancient bug frozen inside.
    amberbreastplate: (s) => sky("#2a1406", "#7c3a0a", "#d97706") + glow(50, 44, 14, "#fde68a", 0.4) + T(50, 44, 0, 1.4, K.armor("#f59e0b", "#fde68a")) + T(50, 44, 30, 0.6, `<ellipse rx="4" ry="6" fill="#3b2210"/><path d="M-4-2L-8-6M4-2L8-6M-4 2L-8 4M4 2L8 4" stroke="#3b2210" stroke-width=".7"/>`),
    // A tall hat with dreams floating out of it like bubbles: a moon, a fish, a door.
    dreaminghat: (s) => sky("#0b0a24", "#2b2766", "#5b4f9e") + stars(s, 20) + T(50, 58, 0, 1.3, K.hat("#4c1d95", "#fde68a"))
      + `<g fill="none" stroke="#e9d5ff" stroke-width=".6">${[[38, 26, 7], [62, 20, 6], [50, 8, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`
      + T(38, 26, 0, 0.4, O.moon(8)) + T(62, 20, 0, 0.45, K.fish("#fbbf24")) + T(50, 8, 0, 0.2, K.door()),
    // A ring with a swirling striped planet as its gem, storms raging inside.
    jupiterring: (s) => BG.void(s) + stars(s, 20) + T(50, 50, 0, 1.4, K.ring("#a16207", "#d97706")) + T(50, 18, 0, 1, `<circle r="7" fill="#d6a65a" ${ink}/><path d="M-7-2H7M-6 2H6" stroke="#9a3412" stroke-width="1"/><ellipse cx="2" cy="3" rx="2" ry="1" fill="#b91c1c"/>`),

    // ----- Earth -----
    // An ancient stone tablet carved with a picture of a shield.
    stonetablet: (s) => BG.dune(s) + T(50, 44, 0, 1.3, `<path d="M-12 18V-12Q-12-20 0-20Q12-20 12-12V18Z" fill="#a8a29e" ${ink}/><path d="M0-12L6-9Q6 0 0 6Q-6 0-6-9Z" fill="none" stroke="#57534e" stroke-width=".9"/><path d="M-8 10H8M-6 13H6" stroke="#57534e" stroke-width=".6"/>`),
    // A slab of bedrock floats in the sky, the roots of the world hanging beneath it.
    bedrock: (s) => sky("#1a1035", "#6a4a7a", "#d0a890") + T(50, 40, 0, 1.6, K.island("#78716c", "#44403c")) + K.birds(s, 3, "#1a1035"),
    // A plate of crystal growing out of a cave floor.
    crystalplate: (s) => sky("#0a0a14", "#1a1a2a", "#2a2a3a") + glow(50, 40, 18, "#c4b5fd", 0.4) + T(50, 44, 0, 1.3, K.shield("#a78bfa", "#ede9fe", `<path d="M0-19L0 20M-15-14L15 6M15-14L-15 6" stroke="#fff" stroke-width=".5" opacity=".6"/>`))
      + `<g fill="#a78bfa" opacity=".5">${[[12, 74], [84, 72]].map(([x, y]) => `<path d="M${x} ${y}L${x + 3} ${y - 12}L${x + 6} ${y}Z"/>`).join("")}</g>`,
    // Boots made of earth with flowers sprouting from the toes.
    earthenboots: (s) => BG.dune(s) + T(48, 46, 0, 1.3, K.boot("#78350f", "#3b2210")) + T(64, 52, 0, 0.55, K.flower("#f472b6", "#fde047")),
    // Bracers carved from canyon rock, the layers of time showing.
    earthenbracers: (s) => BG.dune(s) + T(50, 42, 0, 1.4, `<path d="M-8-12Q0-15 8-12L10 12Q0 15-10 12Z" fill="#a8552a" ${ink}/>${[-6, -1, 4, 9].map((y, i) => `<path d="M-9 ${y}Q0 ${y - 3} 9 ${y}" stroke="${["#7c2d12", "#d97706", "#92400e", "#fde68a"][i]}" stroke-width="1.6" fill="none"/>`).join("")}`),
    // A helmet that is a hill with a little chimney smoking.
    earthenhelmet: (s) => BG.dune(s) + T(50, 54, 0, 1.6, K.helmet("#92400e", "#fde68a")) + `<path d="M58 30V24H62V30Z" fill="#57534e"/><path d="M60 22Q58 14 62 8" stroke="#e7e5e4" stroke-width="1.2" fill="none" opacity=".6"/>`,
    // A stained-glass window standing alone in a field, the sun shining through it.
    beautifulglasswork: (s) => BG.dune(s) + T(50, 44, 0, 1.4, `<path d="M-14 18V-6Q-14-20 0-20Q14-20 14-6V18Z" fill="#1e293b" ${ink}/>${[["#ef4444", -7, -6], ["#3b82f6", 0, -13], ["#facc15", 7, -6], ["#22c55e", -7, 8], ["#a855f7", 7, 8], ["#f97316", 0, 1]].map(([c, x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="${c}" opacity=".85"/>`).join("")}`)
      + `<path d="M40 70L26 80H74L60 70Z" fill="#fde68a" opacity=".35"/>`,
    // Armor sculpted out of a canyon wall, a waterfall running down its middle.
    earthenarmor: (s) => BG.dune(s) + T(50, 44, 0, 1.5, K.armor("#a8552a", "#7c2d12")) + `<path d="M50 24V64" stroke="#7dd3fc" stroke-width="2" opacity=".85"/>`,
    // A ringed planet set into a ring as its gem.
    saturnring: (s) => BG.void(s) + stars(s, 20) + T(50, 50, 0, 1.4, K.ring("#d6a65a", "#d97706")) + T(50, 18, -15, 0.6, K.planet(8, "#d97706", "#fde68a")),

    // ----- Light -----
    // High heels so shiny they light up the whole ballroom floor.
    shinyhighheels: (s) => BG.dawn(s) + K.floor(60, "#fde68a", "#fff7c2") + T(38, 50, 0, 1.1, K.heel("#fde047")) + T(62, 52, 0, 1.1, K.heel("#fde047")) + K.sparkles(s, 10, "#fff"),
    // A sparkling dress dancing by itself, nobody inside it.
    sparklingdress: (s) => BG.dawn(s) + glow(50, 44, 18, "#fef9c3", 0.4) + T(50, 44, -6, 1.5, K.dress("#fde68a", "#fff")) + K.sparkles(s, 14, "#fff", [20, 10, 60, 60]),
    // A dark ring with a tiny cold planet for a gem, a black cloud seeping out of it.
    plutoring: (s) => sky("#05010d", "#120a1e", "#1e0a2e") + stars(s, 22) + T(50, 42, 0, 1.4, K.ring("#52525b", "#a855f7")) + glow(50, 26, 6, "#a855f7", 0.6) + T(50, 68, 0, 1.6, K.cloud("#0a0a0a", 0.9)),
    // A shield so vast that clouds float across it; a tiny army shelters behind it.
    godsshield: (s) => BG.dawn(s) + rays(50, 36, 20, 60, "#fff", 0.3) + T(50, 38, 0, 2.2, K.shield("#fde68a", "#fff", `<circle r="6" fill="#fff" opacity=".8"/>`))
      + T(28, 30, 0, 0.5, K.cloud()) + T(72, 46, 0, 0.5, K.cloud()) + `<g fill="#3b2210">${[38, 44, 50, 56, 62].map((x) => `<rect x="${x}" y="74" width="2" height="5"/>`).join("")}</g>`,

    // ----- older armor -----
    // A cloak of salamander skin, a fire lizard curled up asleep beneath it.
    cloak_f: (s) => BG.ember(s) + T(50, 44, 0, 1.3, O.hood("#7f1d1d", "#fde047")) + T(50, 70, 0, 0.9, `<path d="M-12 0Q-6-6 0 0T12 0Q16 2 14 4Q8 2 0 4Q-8 6-12 0Z" fill="#f97316" ${ink}/><circle cx="-8" cy="-1" r=".8" fill="#000"/>`),
    // A buckler holds back the tide; the sea is parted on either side.
    cloak_w: (s) => BG.abyss(s) + `<path d="M0 30Q20 20 30 80H0Z M100 30Q80 20 70 80H100Z" fill="#0e7490" opacity=".8"/>` + T(50, 44, 0, 1.3, K.shield("#0e7490", "#a5f3fc", `<path d="M-10 0Q-5-4 0 0T10 0M-10 6Q-5 2 0 6T10 6" stroke="#e0f7ff" stroke-width="1.4" fill="none"/>`)),
    // A shield made of roots, gripping the earth so it can't be moved.
    cloak_e: (s) => BG.dune(s) + `<path d="M30 80Q36 62 44 64M70 80Q64 62 56 64M50 80V66M40 80Q44 70 48 66" stroke="#3f2a14" stroke-width="2.4" fill="none"/>`
      + T(50, 42, 0, 1.2, K.shield("#5b3a1a", "#a3e635", `<path d="M0-10V12M0 0L-7-6M0 4L7-3" stroke="#a3e635" stroke-width="1.6" fill="none"/>`)),
    // A mantle of bark that is really an old tree with a sleepy face.
    cloak_a: (s) => BG.grove(s) + T(50, 46, 0, 1.3, K.robe("#78350f", "#a3e635")) + `<path d="M44 34Q46 32 48 34M52 34Q54 32 56 34M46 42Q50 44 54 42" stroke="#1a0a04" stroke-width=".8" fill="none"/>` + K.leaves(s, 8),
    // A rune circle carved into the night sky, holding the stars in place.
    rune: (s) => BG.void(s) + stars(s, 30) + glow(50, 40, 12, "#8b5cf6", 0.5) + T(50, 40, 0, 1.3, O.rune("#c4b5fd")),
    // A halo hovers over an empty field of flowers.
    haloward: (s) => BG.dawn(s) + `<path d="M0 66H100V80H0Z" fill="#65a30d"/>` + [[20, 72], [34, 74], [66, 72], [80, 74]].map(([x, y]) => T(x, y, 0, 0.35, K.flower("#fde047", "#fff"))).join("")
      + rays(50, 36, 14, 30, "#fef9c3", 0.25) + T(50, 36, 0, 2.2, K.halo(10)),
  });
})();
