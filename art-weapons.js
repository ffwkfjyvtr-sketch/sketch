// =====================================================================
//  SKETCH — WEAPON PAINTINGS (one surreal scene per weapon, keyed by card id)
// =====================================================================
(() => {
  const { S, BG, O, T, K, sky, glow, disc, stars, rays, ink, club, MOUNTAINS, HILLS, WAVES, DUNES, TREES } = window.ART;
  const fire = (x, y, s = 1) => T(x, y, 0, s, O.flame());
  const zz = (x, y, c = "#e9d5ff") => `<g fill="${c}" font-family="Georgia, serif" font-weight="bold"><text x="${x}" y="${y}" font-size="8">z</text><text x="${x + 6}" y="${y - 7}" font-size="6">z</text><text x="${x + 11}" y="${y - 13}" font-size="4">z</text></g>`;

  Object.assign(S, {
    // ----- plain weapons -----
    // A rusty dagger stabbed into a crescent moon; rust bleeds down onto a tiled dream plaza.
    dagger: (s) => sky("#120a1c", "#3b2140", "#6b3a3a") + stars(s, 22) + K.floor(60, "#2a1a1a", "#8b5a3a")
      + T(52, 26, 0, 1, K.moonC(15, "#f4e6c4", "#2c1a2e")) + T(47, 26, -30, 0.9, K.dagger("#b46a3c", "#3b1a0a"))
      + T(44, 36, 0, 0.5, K.drips(10, "#a0522d", s)) + `<path d="M44 40V60" stroke="#a0522d" stroke-width=".8" opacity=".7"/>` + glow(44, 61, 4, "#a0522d", 0.6),
    // A whetstone floats like an island; a blade sharpens itself on it and every spark becomes a star.
    whetstone: (s) => sky("#0a0a1a", "#1e1b3a", "#3b2a54") + stars(s, 30)
      + T(50, 52, 0, 1.2, `<path d="M-20 0L-16-7H16L20 0Z" fill="#6b6b73" ${ink}/><path d="M-20 0H20L14 8L4 14L-6 9L-14 6Z" fill="#3f3f46" ${ink}/>`)
      + T(46, 38, -65, 0.9, O.sword("#e5e7eb", "#7c3aed")) + glow(54, 44, 6, "#fde68a", 0.9)
      + `<g stroke="#fde68a" stroke-width=".7">${[[56, 42, 70, 20], [56, 44, 80, 34], [55, 41, 62, 12]].map(([a, b, c, d]) => `<path d="M${a} ${b}L${c} ${d}" opacity=".7"/>`).join("")}</g>` + K.sparkle(70, 20, 2) + K.sparkle(80, 34, 1.6) + K.sparkle(62, 12, 1.8),
    // A jar tips liquid fire into the night; the drops turn into burning goldfish.
    emberoil: (s) => sky("#0d0406", "#3a0b0b", "#6b1a0a") + K.embers(s, 20)
      + T(34, 40, -35, 1.1, O.jar("#f97316")) + `<path d="M42 32Q56 30 62 42" stroke="#f97316" stroke-width="3" fill="none" filter="url(#rb-glow)"/>`
      + T(64, 48, 20, 1, K.fish("#fb923c")) + T(74, 58, -10, 0.8, K.fish("#f97316")) + T(58, 64, 30, 0.7, K.fish("#fdba74")) + glow(66, 52, 14, "#ff7a1a", 0.5),
    // Frost oil pours out and freezes mid-air into a staircase to the moon.
    frostoil: (s) => sky("#06142b", "#1c4a7a", "#7dd3fc") + stars(s, 18, "#e0f2fe") + T(80, 14, 0, 0.7, O.moon(10, "#e0f7ff"))
      + T(24, 54, 20, 1, O.jar("#38bdf8")) + T(34, 62, 0, 1, K.stairs("#bae6fd", 7)) + glow(50, 40, 12, "#e0f7ff", 0.5),
    // The copper club grows from the ground like a tree, and its leaves are pennies.
    copperclub: (s) => BG.dune(s) + T(52, 50, 0, 1.15, club("#b8682f", "#e8a36a"))
      + [[36, 22], [44, 16], [60, 18], [66, 26], [40, 30], [62, 34], [52, 12]].map(([x, y]) => O.coin(x, y, 2.4)).join("") + K.shadow(30) ,
    // The silver club is the hand of a moonlit clock that has melted over a wall.
    silverclub: (s) => sky("#0a1020", "#2a3550", "#56627e") + stars(s, 16, "#e2e8f0", 45)
      + `<path d="M0 66H100V80H0Z" fill="#1e2538"/><rect x="58" y="44" width="30" height="22" fill="#2a3550" ${ink}/>`
      + T(66, 48, 0, 1.1, K.clock("#eef2f7")) + T(36, 46, -25, 1.05, club("#b9c2cf", "#f3f6fa")) + glow(36, 30, 10, "#e2e8f0", 0.3),
    // Inside a geode, a diamond club is reflected a hundred times in the crystal walls.
    diamondclub: (s) => sky("#050812", "#0f1f33", "#1b2d4a") + `<g fill="#67e8f9" opacity=".18">${Array.from({ length: 14 }, (_, i) => `<path transform="translate(${(i * 37) % 100} ${(i * 23) % 80}) rotate(${i * 25})" d="M0-8L5 0L0 8L-5 0Z"/>`).join("")}</g>`
      + glow(50, 30, 22, "#67e8f9", 0.45) + T(50, 46, 12, 1.15, club("#7dd3fc", "#e0fbff", true)) + T(22, 30, -20, 0.35, club("#7dd3fc", "#e0fbff", true)) + T(80, 26, 25, 0.3, club("#7dd3fc", "#e0fbff", true)) + K.sparkles(s, 8, "#e0fbff"),
    // An iron sword stands in a desert; its shadow on the sand is a tree.
    sword: (s) => BG.dune(s) + `<path d="M50 62Q66 64 80 70" stroke="#3a1a08" stroke-width="2" opacity=".6" fill="none"/>` + T(84, 72, -70, 0.5, K.tree("#3a1a08", "#3a1a08"))
      + T(50, 52, 0, 1.15, O.sword("#cbd5e1", "#7c4a1f")),
    // A war axe has split a storm cloud in half; the halves bleed rain.
    axe: (s) => BG.storm(s) + T(32, 24, -10, 1.2, K.cloud("#4b5563")) + T(68, 26, 10, 1.2, K.cloud("#4b5563")) + K.rain(s, 30)
      + T(52, 30, -10, 1.3, O.axe()) + glow(50, 32, 8, "#fde68a", 0.5),
    // The blade is a candle flame; hot wax drips from the hilt onto a checkered floor.
    flame: (s) => sky("#0d0303", "#3a0a05", "#6b1808") + K.floor(62, "#1a0706", "#7c2d12")
      + T(50, 52, 0, 1.1, `<rect x="-9.5" y="0" width="19" height="3.2" rx="1.4" fill="#7f1d1d" ${ink}/><rect x="-1.7" y="3.2" width="3.4" height="8" fill="#f5f0e6" ${ink}/>`)
      + T(50, 30, 0, 1.6, O.flame()) + glow(50, 34, 16, "#ff6a00", 0.6) + T(50, 66, 0, 0.6, K.drips(10, "#f5f0e6", s)),
    // A stone maul whose head is a whole mountain, a tiny village clinging to it.
    maul: (s) => sky("#1b1035", "#a8552a", "#f3c27a") + T(54, 46, -20, 1.2, `<path d="M-1.8 34V-6H1.8V34Z" fill="#4a2f17" ${ink}/><path d="M-18-6L-10-24L-4-18L2-30L10-18L18-6Z" fill="#78716c" ${ink}/><path d="M2-30L-1-24L4-22L2-30" fill="#f5f5f4"/>`)
      + T(46, 34, -20, 0.6, `<rect x="-3" y="-3" width="3" height="3" fill="#fde68a"/><rect x="2" y="-4" width="3" height="4" fill="#fde68a"/><rect x="-1" y="2" width="2" height="2" fill="#fde68a"/>`) + `<path d="${DUNES}" fill="#5a2a10"/>`,
    // A longbow strung between two trees; the arrow is a bird taking off.
    bow: (s) => BG.grove(s) + T(18, 52, 0, 1.4, K.tree("#14532d")) + T(84, 50, 0, 1.4, K.tree("#14532d"))
      + `<path d="M18 30Q50 46 84 30" stroke="#7c4a1f" stroke-width="2.2" fill="none"/><path d="M18 30Q50 40 84 30" stroke="#f5f5f4" stroke-width=".5" fill="none"/>`
      + `<path d="M50 38L52 20" stroke="#d6d3d1" stroke-width=".8"/>` + T(52, 16, 0, 1.4, K.birds(s, 1, "#f8fafc", [-3, -3, 6, 3])),
    // A giant fang stands like a monument; its venom has made a green lake that stares back.
    fang: (s) => sky("#020804", "#0f2a14", "#2d4a1c") + `<path d="M0 62H100V80H0Z" fill="#1a3d0e"/>` + glow(50, 68, 26, "#84cc16", 0.4)
      + T(50, 70, 0, 0.7, O.eye("#84cc16")) + T(50, 34, 0, 1.2, O.fang()),
    // A ghost wears its own blade like a robe, drifting between gravestones.
    ghost: (s) => BG.crypt(s) + `<g fill="#1f2a24"><rect x="14" y="60" width="8" height="12" rx="3"/><rect x="78" y="58" width="9" height="14" rx="3"/></g>`
      + glow(50, 40, 20, "#a7f3d0", 0.35) + `<g opacity=".6">${T(50, 44, 0, 1.3, O.sword("#d1fae5", "#6ee7b7"))}</g>`
      + T(50, 26, 0, 1.1, `<path d="M-8 14Q-10-10 0-12Q10-10 8 14L5 10L2 14L-1 10L-4 14Z" fill="#ecfdf5" opacity=".55"/><circle cx="-3" cy="-4" r="1.3" fill="#064e3b"/><circle cx="3" cy="-4" r="1.3" fill="#064e3b"/>`),
    // Two chakrams orbit a lonely planet like its rings.
    chakram: (s) => BG.void(s) + T(50, 42, 0, 1, `<circle r="12" fill="#3b82f6" ${ink}/><path d="M-12 0Q0 6 12 0" stroke="#1e3a8a" stroke-width="3" fill="none"/><circle cx="-4" cy="-5" r="3" fill="#93c5fd" opacity=".6"/>`)
      + `<ellipse cx="50" cy="42" rx="32" ry="9" fill="none" stroke="#e2e8f0" stroke-width=".6" opacity=".5" transform="rotate(-12 50 42)"/>` + T(20, 48, 20, 0.6, O.chakram()) + T(80, 36, -10, 0.6, O.chakram("#cbd5e1")),
    // A lance has pierced the sun, and light pours out of the wound like water.
    sunlance: (s) => BG.dawn(s) + T(56, 22, 0, 1.2, K.sun(9, "#fde047")) + T(46, 40, 30, 1, K.lance("#fff7c2"))
      + `<path d="M56 30Q60 50 54 80H70Q64 50 60 30Z" fill="#fff7c2" opacity=".7" filter="url(#rb-soft)"/>`,
    // A walking stick has grown legs and strolls across an endless plaza at dusk.
    stick: (s) => sky("#2b1a3a", "#a05a4a", "#f2c48a") + K.floor(58, "#5a3a2a", "#e7c08a") + T(50, 76, 0, 1, K.shadow(30, 0.3))
      + `<path d="M50 20L52 62" stroke="#7c4a1f" stroke-width="3" stroke-linecap="round"/><path d="M52 60L46 72M52 60L58 72" stroke="#3b2210" stroke-width="1.2"/><path d="M46 72H43M58 72H61" stroke="#3b2210" stroke-width="1.2"/>`
      + T(50, 20, 0, 0.5, O.sprout()) + K.birds(s, 3, "#3b2210"),
    // A short sword stands upright on a floating pocket watch.
    shortsword: (s) => sky("#1a2a3a", "#3c6a8a", "#a8d4e8") + T(30, 20, 0, 0.8, K.cloud()) + T(78, 30, 0, 0.6, K.cloud())
      + T(50, 62, 0, 1.4, `<ellipse rx="14" ry="4" fill="#c9a227" ${ink}/><ellipse cy="-1" rx="12" ry="3" fill="#f5f0e6"/><path d="M0-1L5-2M0-1L-3 1" stroke="#111" stroke-width=".5"/>`)
      + T(50, 44, 0, 0.9, O.sword("#e5e7eb", "#92400e")),
    // A spiked club grows in the desert like a cactus, with a single pink flower.
    spikedclub: (s) => BG.dune(s) + T(50, 48, 0, 1.2, club("#4d7c0f", "#a3e635"))
      + `<g fill="#d9f99d">${[[-9, -12], [9, -13], [-6, -22], [6, -21], [0, -28]].map(([x, y]) => `<path d="M${50 + x * 1.2} ${48 + y * 1.2}l2 -4l2 4z"/>`).join("")}</g>` + T(50, 14, 0, 0.5, O.flame()).replace(/#dc2626|#f97316|#fde047/g, "#f472b6"),
    // A longsword lies across the gap between two floating islands, a bridge for a lone traveller.
    longsword: (s) => sky("#3b1f5c", "#f472b6", "#fde68a") + stars(s, 10) + T(20, 50, 0, 0.9, K.island()) + T(80, 50, 0, 0.9, K.island())
      + T(50, 46, 90, 1.3, O.sword("#f1f5f9", "#1d4ed8")) + `<circle cx="38" cy="42" r="1.3" fill="#111"/><path d="M38 43V47" stroke="#111" stroke-width=".8"/>`,
    // A greatsword towers over a tiny pilgrim, its tip lost among the stars.
    greatsword: (s) => BG.void(s) + stars(s, 30, "#cbd5e1", 60) + `<path d="M0 72H100V80H0Z" fill="#0b0412"/>`
      + T(56, 62, 0, 2.4, O.sword("#cbd5e1", "#475569")) + `<circle cx="34" cy="68" r="1.2" fill="#e2e8f0"/><path d="M34 69V72M32 72L34 70L36 72" stroke="#e2e8f0" stroke-width=".6"/>`,
    // A war hammer strikes an anvil-shaped mountain; the shockwave rings out across the sky.
    warhammer: (s) => BG.forge(s) + `<path d="M22 72L30 58H70L78 72Z" fill="#292524" ${ink}/>`
      + `<g fill="none" stroke="#fbbf24" opacity=".5">${[10, 18, 26, 34].map((r) => `<ellipse cx="50" cy="56" rx="${r}" ry="${r / 3}"/>`).join("")}</g>` + T(54, 36, -20, 1.2, K.hammer()),
    // A giant's cleaver slices a mountain like a loaf of bread.
    cleaver: (s) => sky("#1a1030", "#6d3b2b", "#d08a4a") + `<path d="M0 80V44L20 30L30 40L40 26L50 80Z" fill="#3a2418"/><path d="M58 80V30L70 24L84 36L100 30V80Z" fill="#3a2418"/>`
      + `<path d="M50 80V26M58 80V30" stroke="#f5f0e6" stroke-width=".8" opacity=".4"/>` + T(54, 22, 5, 1.6, O.axe()),
    // A knife made of living coral; fish swim through the air around it.
    coralknife: (s) => BG.abyss(s) + K.bubbles(s, 12) + T(50, 46, 25, 1.2, O.sword("#fb7185", "#0e7490"))
      + `<g fill="#fda4af"><circle cx="46" cy="30" r="1.4"/><circle cx="52" cy="38" r="1.1"/><path d="M48 34l-4 -3M50 40l4 -2" stroke="#fda4af" stroke-width=".8"/></g>`
      + T(24, 30, 10, 0.9, K.fish("#fbbf24")) + T(76, 56, -160, 0.8, K.fish("#f472b6")),
    // A trident rises out of the sea and forks a lightning bolt into three.
    trident: (s) => BG.storm(s) + K.sea("#0c2a4a", 62) + T(50, 46, 0, 1.1, `<path d="M0 34V-16" stroke="#94a3b8" stroke-width="2.4"/><path d="M-9-14V-26M9-14V-26M0-16V-32" stroke="#e0f2fe" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-9-14H9" stroke="#e0f2fe" stroke-width="2.2"/>`)
      + `<path d="M50 6L46 0M41 16L36 6M59 16L66 6" stroke="#fde047" stroke-width="1.2" filter="url(#rb-glow)"/>` + glow(50, 14, 8, "#fde047", 0.5),
    // A spear wound in thorny vines that bloom into roses as they climb.
    thornspear: (s) => BG.grove(s) + T(50, 44, 15, 1.2, O.spear("#86efac"))
      + `<path d="M42 70Q54 60 46 50Q40 42 52 34Q58 28 50 20" stroke="#166534" stroke-width="1.4" fill="none"/>`
      + [[46, 50], [52, 34], [50, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#e11d48" ${ink}/>`).join(""),
    // A sleepy hammer lies on a cloud pillow under the moon.
    dreamhammer: (s) => sky("#0b0a24", "#2b2766", "#5b4f9e") + stars(s, 22, "#e0e7ff", 60) + T(78, 16, 0, 0.6, K.moonC(10, "#fef3c7", "#2b2766"))
      + T(46, 56, 0, 1.6, K.cloud("#e0e7ff")) + T(44, 46, -70, 1, K.hammer("#b7791f", "#a16207")) + zz(62, 40),
    // A giant stone fist rises out of the desert, holding a tiny house in its palm.
    granitefist: (s) => BG.dune(s) + T(50, 48, 0, 1.3, O.hand("#78716c")) + `<g stroke="#44403c" stroke-width=".7" fill="none"><path d="M44 46L48 52L45 58"/><path d="M56 40L58 48"/></g>`
      + T(52, 24, 0, 0.7, `<rect x="-5" y="-4" width="10" height="7" fill="#f5f0e6" ${ink}/><path d="M-6-4L0-9L6-4Z" fill="#b91c1c" ${ink}/><rect x="-1" y="-1" width="2" height="4" fill="#3b2210"/>`),
    // A staff whose orb is a lighthouse lamp, sweeping a beam across a foggy sea.
    glowstaff: (s) => sky("#0a1420", "#1f3a50", "#4a6a80") + K.sea("#0b2233", 62) + `<rect y="46" width="100" height="20" fill="#e2e8f0" opacity=".18" filter="url(#rb-blur)"/>`
      + `<path d="M56 18L100 6V30Z" fill="#fef9c3" opacity=".25"/>` + T(56, 46, 0, 1.2, K.staff("#a16207", "#fde047")),
    // A lightning bolt has been forged into a dagger, still crackling.
    lightningdagger: (s) => sky("#1e1b3a", "#4c4f8a", "#c7c2e8") + glow(50, 34, 24, "#fef08a", 0.55)
      + `<path d="M56 6L44 30H53L40 56L66 24H56L64 6Z" fill="#fef9c3" stroke="#facc15" stroke-width="1.2" filter="url(#rb-glow)"/>`
      + T(50, 64, 0, 1, `<rect x="-6" y="0" width="12" height="2.4" rx="1" fill="#ca8a04" ${ink}/><rect x="-1.3" y="2.4" width="2.6" height="7" fill="#3b1a0a" ${ink}/>`),
    // A glowing bow rises from a fresh grave, drawing one last arrow at the sky.
    fuckyoubow: (s) => BG.crypt(s) + `<path d="M30 72Q50 62 70 72Z" fill="#3a2a1a"/><rect x="47" y="56" width="6" height="10" rx="2" fill="#57534e" ${ink}/>`
      + glow(50, 34, 18, "#fde047", 0.45) + T(50, 36, -90, 0.9, O.bow()) + `<path d="M50 30V6" stroke="#fde047" stroke-width="1" stroke-dasharray="2 2" filter="url(#rb-glow)"/>`,
    // A blocky, pixel-perfect sword hovering over a glowing grid horizon.
    gamersword: (s) => sky("#050014", "#1a0b3a", "#4c1d95") + `<path d="M0 50H100V80H0Z" fill="#0a0420"/><g stroke="#e879f9" stroke-width=".5" opacity=".7">${[52, 55, 59, 64, 71, 80].map((y) => `<path d="M0 ${y}H100"/>`).join("")}${[-40, -20, 0, 20, 40, 60, 80, 100, 120, 140].map((x) => `<path d="M50 50L${x} 80"/>`).join("")}</g>` + glow(50, 50, 30, "#e879f9", 0.3)
      + `<g transform="translate(26 6) scale(1.6)">${[[12, 0], [12, 3], [12, 6], [12, 9], [12, 12], [12, 15], [12, 18], [12, 21], [9, 24], [12, 24], [15, 24], [6, 24], [18, 24], [12, 27], [12, 30]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="3" height="3" fill="${y >= 24 ? (y === 24 ? "#facc15" : "#7c2d12") : i % 2 ? "#e0f2fe" : "#7dd3fc"}"/>`).join("")}</g>`,

    // ----- weapons that also block / special weapons -----
    // A spiked belt coils around a marble pillar like a snake.
    spikedbelt: (s) => BG.dune(s) + T(50, 72, 0, 1.4, K.pillar(36, "#e7e5e4"))
      + `<g fill="none" stroke="#3b2210" stroke-width="3">${[30, 40, 50].map((y) => `<path d="M40 ${y}Q50 ${y + 6} 60 ${y}"/>`).join("")}</g>`
      + `<g fill="#d6d3d1">${[42, 48, 54, 58].map((x, i) => `<path d="M${x} ${33 + i * 6}l1 -3l1 3z"/>`).join("")}</g><rect x="56" y="29" width="5" height="4" fill="#c9a227" ${ink}/>`,
    // A battle ball floats in space like a spiky little moon with its own moons.
    battleball: (s) => BG.void(s) + stars(s, 26) + T(50, 40, 0, 1.4, K.ball("#7f1d1d", "#fca5a5")) + `<g fill="#d6d3d1">${Array.from({ length: 8 }, (_, i) => `<path transform="translate(50 40) rotate(${i * 45})" d="M-2-13L0-19L2-13Z"/>`).join("")}</g>`
      + T(20, 20, 0, 0.3, K.ball("#57534e")) + T(82, 62, 0, 0.25, K.ball("#57534e")),
    // A fist punches through an iron plate standing alone in a field.
    strikingironplate: (s) => BG.storm(s) + T(50, 42, 0, 1.4, `<rect x="-14" y="-18" width="28" height="36" rx="3" fill="#9aa3ad" ${ink}/><path d="M-10-14H10M-10 14H10" stroke="#e5e7eb" stroke-width=".8"/><circle cx="-10" cy="-14" r="1" fill="#475569"/><circle cx="10" cy="-14" r="1" fill="#475569"/><path d="M-6 0L-2-6L4-4L6 2L2 6L-4 4Z" fill="#1e293b"/>`)
      + T(52, 44, 180, 0.6, O.hand("#c79a74")) + `<g stroke="#e5e7eb" stroke-width=".7"><path d="M44 36L38 30M58 38L64 32M46 50L40 56"/></g>`,
    // A sword between two mirrors, reflected into infinity.
    ricochetsword: (s) => sky("#0b0f1a", "#1e293b", "#334155") + `<path d="M10 8L18 12V68L10 72Z M90 8L82 12V68L90 72Z" fill="#cbd5e1" fill-opacity=".25" stroke="#e2e8f0" stroke-width=".8"/>`
      + [0.4, 0.55, 0.75].map((sc, i) => `<g opacity="${0.25 + i * 0.15}">${T(26 + i * 6, 44, 0, sc, O.sword())}${T(74 - i * 6, 44, 0, sc, O.sword())}</g>`).join("") + T(50, 46, 0, 1, O.sword("#f8fafc", "#64748b")),
    // An invisible archer's arrow leaves a trail that becomes a constellation.
    warriorsbow: (s) => BG.void(s) + stars(s, 24) + T(26, 44, -15, 1, O.bow())
      + `<path d="M40 40L60 30L74 34L86 20" stroke="#e0e7ff" stroke-width=".5" stroke-dasharray="1 1.5"/>` + [[60, 30], [74, 34], [86, 20]].map(([x, y]) => K.sparkle(x, y, 2, "#e0e7ff")).join(""),
    // A sack hangs from a crooked tree, elbows jutting out of it at odd angles.
    elbowsack: (s) => sky("#2a1a10", "#6b4a2a", "#c09060") + `<path d="M0 70Q50 64 100 70V80H0Z" fill="#3a2414"/><path d="M20 72Q22 40 30 24Q40 14 60 16" stroke="#3b2210" stroke-width="3" fill="none"/>`
      + `<path d="M56 16V26" stroke="#d6b07a" stroke-width=".8"/>` + T(56, 40, 0, 1.2, K.bag("#a1824a", "#5b3a1e"))
      + `<path d="M46 36L40 32L42 28M66 42L72 40L70 34M54 52L52 58L58 58" stroke="#c79a74" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    // A jet-powered yo-yo loops around a city floating on clouds.
    jetyoyo: (s) => sky("#1e3a8a", "#60a5fa", "#e0f2fe") + T(50, 64, 0, 2.2, K.cloud()) + `<g fill="#e0e7ff">${[38, 44, 50, 56, 62].map((x, i) => `<rect x="${x}" y="${50 - (i % 3) * 5}" width="4" height="${10 + (i % 3) * 5}"/>`).join("")}</g>`
      + `<path d="M20 30Q50 10 76 28" stroke="#f5f5f4" stroke-width=".5" fill="none"/>` + T(78, 30, 0, 0.9, K.yoyo("#ef4444")) + `<path d="M86 30Q94 30 98 34" stroke="#fb923c" stroke-width="2.4" filter="url(#rb-glow)"/>`,
    // A sword drips into a goblet beneath a blood moon; bats circle overhead.
    vampiricsword: (s) => sky("#0f0208", "#3a0618", "#5a0a1c") + T(76, 18, 0, 1, O.moon(10, "#fca5a5"))
      + T(42, 34, 15, 1, O.sword("#e5e7eb", "#7f1d1d")) + `<path d="M46 50V60" stroke="#b91c1c" stroke-width="1.2"/>` + T(48, 66, 0, 0.8, K.cup("#c9a227", "#b91c1c"))
      + T(20, 20, 0, 0.3, K.batwings("#1a0008")) + T(62, 12, 0, 0.25, K.batwings("#1a0008")),
    // A huge feather drifts over an island shaped like a question mark.
    unknownfeather: (s) => sky("#2a2240", "#6a5aa0", "#d0c4f0") + `<path d="M40 74Q40 64 50 60Q60 56 60 48Q60 40 50 40Q42 40 42 46" stroke="#4d7c0f" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="40" cy="74" r="3" fill="#4d7c0f"/>`
      + T(58, 26, 30, 1.2, K.feather("#f5f3ff", "#6d28d9")) + stars(s, 10, "#fff", 40),
    // Hell scissors snip the sky open; red underworld light spills through the cut.
    hellscissors: (s) => sky("#1a1a2e", "#2a2a4a", "#3a3a5a") + `<path d="M10 40Q50 30 90 44L88 50Q50 40 12 46Z" fill="#dc2626"/>` + glow(50, 44, 22, "#ef4444", 0.6) + K.embers(s, 10)
      + T(62, 44, -20, 1.1, K.scissors("#cbd5e1", "#7f1d1d")),
    // A playing card with an open eye floats, sending ripples through the air; other cards orbit it.
    psychiccard: (s) => BG.void(s) + `<g fill="none" stroke="#e879f9" opacity=".4">${[14, 20, 26].map((r) => `<circle cx="50" cy="40" r="${r}"/>`).join("")}</g>`
      + T(50, 40, 0, 1.2, K.card("#3b1f6e", "#fde68a")) + T(50, 40, 0, 0.4, O.eye("#e879f9")) + T(20, 30, -30, 0.5, K.card()) + T(80, 54, 25, 0.5, K.card()),
    // A harpoon spears a whale made of clouds.
    skyharpoon: (s) => sky("#1e3a8a", "#60a5fa", "#e0f2fe") + T(62, 30, -10, 1.2, K.whale("#e2e8f0")) + T(26, 56, 50, 1, K.harpoon())
      + `<path d="M18 66Q10 72 4 78" stroke="#a8a29e" stroke-width=".6" fill="none"/>`,
    // A sword spins inside a whirlwind full of leaves.
    galesword: (s) => sky("#1f2937", "#4b5563", "#9ca3af") + T(50, 42, 0, 1.4, K.vortex("#e5e7eb", 0.6)) + K.leaves(s, 10, "#84cc16") + T(50, 44, 25, 1, O.sword()),
    // One spear, three ghostly copies: only one of them is real.
    trickspear: (s) => sky("#1a0b2e", "#4c1d95", "#a78bfa") + `<g opacity=".35">${T(30, 46, -20, 1, O.spear("#c4b5fd"))}${T(70, 46, 20, 1, O.spear("#c4b5fd"))}</g>`
      + T(50, 46, 0, 1.1, O.spear("#fde68a")) + T(50, 12, 0, 0.5, `<path d="M-12 4Q-6-10 0 4Q6-10 12 4Z" fill="#7c3aed" ${ink}/><circle cx="-12" cy="4" r="2" fill="#fde047"/><circle cx="12" cy="4" r="2" fill="#fde047"/>`),
    // A sword grown into a shield, standing in an empty arena.
    swordshield: (s) => sky("#2a1a0a", "#6b4a2a", "#c8a060") + `<path d="M0 64Q50 56 100 64V80H0Z" fill="#5a3a1a"/><path d="M0 40H14V64H0ZM86 40H100V64H86Z" fill="#3a2414"/>`
      + T(50, 44, 0, 1.3, K.shield("#475569", "#e5e7eb")) + T(50, 40, 0, 0.9, O.sword()),
    // A sword whose blade is a mirror showing a sunny day while the world around it is night.
    reflectsword: (s) => sky("#0b0f1a", "#1e293b", "#334155") + stars(s, 16)
      + T(50, 48, 0, 1.3, `<path d="M-4 0L-4-34L0-40L4-34L4 0Z" fill="#7dd3fc" ${ink}/><circle cx="0" cy="-26" r="2" fill="#fde047"/><path d="M-4-10Q0-14 4-10V0H-4Z" fill="#65a30d"/><rect x="-10" y="0" width="20" height="3" rx="1.4" fill="#cbd5e1" ${ink}/><rect x="-1.7" y="3" width="3.4" height="8" fill="#334155" ${ink}/>`),
    // An axe whose blade is the crescent moon itself.
    moonlightaxe: (s) => BG.void(s) + stars(s, 26) + `<path d="M50 74L54 18" stroke="#5b3a1e" stroke-width="2.6" stroke-linecap="round"/>`
      + T(64, 26, 0, 1.1, K.moonC(13, "#f8f1d8", "#140a24")) + glow(62, 26, 14, "#f8f1d8", 0.35),
    // A glowing hexagon portal opens in the sky and breathes out a dark cloud.
    hexagonofdoom: (s) => sky("#0a0410", "#2a0a2a", "#3a0a1a") + T(50, 36, 0, 1.2, `<path d="M0-18L15.6-9V9L0 18L-15.6 9V-9Z" fill="#0a0006" stroke="#dc2626" stroke-width="2" filter="url(#rb-glow)"/>`)
      + glow(50, 36, 10, "#7f1d1d", 0.8) + T(50, 62, 0, 2, K.cloud("#1c1917", 0.95)) + `<circle cx="46" cy="36" r="1" fill="#ef4444"/><circle cx="54" cy="36" r="1" fill="#ef4444"/>`,
    // A small knife with feathered wings and a halo, hovering over clouds.
    angelknife: (s) => BG.dawn(s) + T(50, 64, 0, 2, K.cloud()) + T(50, 38, 0, 0.9, K.wings()) + T(50, 44, 0, 1, K.dagger("#f8fafc", "#c9a227")) + T(50, 16, 0, 1, K.halo(7)),
    // A spiked wheel with staring eyes rolls down an impossible staircase.
    wheelofterror: (s) => sky("#1a0a0a", "#3a1414", "#5a2020") + T(20, 76, 0, 1.8, K.stairs("#57534e", 7))
      + T(54, 36, 20, 1.1, K.wheel("#3f3f46", "#e7e5e4")) + `<circle cx="50" cy="34" r="2" fill="#fde047"/><circle cx="58" cy="34" r="2" fill="#fde047"/><circle cx="50" cy="34" r=".8" fill="#000"/><circle cx="58" cy="34" r=".8" fill="#000"/>`,
    // An axe smashes a tiled floor; light floods up through the cracks.
    smashaxe: (s) => sky("#0d0a08", "#2a1f18", "#4a3828") + K.floor(52, "#2a1f18", "#a8a29e") + glow(50, 62, 18, "#fde68a", 0.7)
      + `<path d="M50 60L40 70L42 80M50 60L62 66L70 80M50 60L48 52" stroke="#fde68a" stroke-width="1.2" filter="url(#rb-glow)"/>` + T(54, 36, 15, 1.3, O.axe()),
    // A sword rests in an open coffin under a blood moon, bats pouring out.
    realvampiresword: (s) => sky("#0f0208", "#3a0618", "#5a0a1c") + T(80, 16, 0, 1, O.moon(11, "#f87171"))
      + T(46, 50, -10, 1.2, `<path d="M-8-24H8L12-10L8 24H-8L-12-10Z" fill="#3b0a0a" ${ink}/><path d="M-6-20H6L9-10L6 20H-6L-9-10Z" fill="#7f1d1d"/>`) + T(46, 52, -10, 1.1, O.sword("#e5e7eb", "#450a0a"))
      + [[22, 24], [30, 14], [64, 30], [70, 40]].map(([x, y]) => T(x, y, 0, 0.22, K.batwings("#1a0008"))).join(""),
    // A staff with ghostly spirits spiralling around it.
    spiritstaff: (s) => sky("#0b1020", "#1e2a4a", "#3a4a7a") + stars(s, 14) + T(50, 44, 0, 1.3, K.staff("#6b4423", "#c4b5fd"))
      + [[36, 30], [64, 24], [40, 56], [62, 50]].map(([x, y], i) => T(x, y, i * 40, 0.6, `<path d="M-4 6Q-5-4 0-5Q5-4 4 6L2 4L0 6L-2 4Z" fill="#e0e7ff" opacity=".7"/>`)).join(""),
    // Seen through a telescope: a spear on a faraway sunny hill.
    spearinfineview: (s) => `<rect width="100" height="80" fill="#0a0a0a"/><defs><clipPath id="sifv"><circle cx="50" cy="40" r="30"/></clipPath></defs>`
      + `<g clip-path="url(#sifv)">${sky("#60a5fa", "#bae6fd", "#fef3c7")}<path d="M0 80V56Q50 40 100 56V80Z" fill="#65a30d"/>${T(50, 44, 10, 0.9, O.spear("#e5e7eb"))}${T(30, 20, 0, 0.7, K.cloud())}</g>`
      + `<circle cx="50" cy="40" r="30" fill="none" stroke="#1c1917" stroke-width="3"/><path d="M50 12V20M50 60V68M22 40H30M70 40H78" stroke="#111" stroke-width=".6"/>`,
    // A sword at the eye of a roaring tornado.
    fiercegalesword: (s) => sky("#111827", "#374151", "#6b7280") + `<path d="M24 8H76L60 30L66 40L54 56L56 74H46L44 56L36 40L42 30Z" fill="#9ca3af" opacity=".35"/>`
      + T(50, 30, 0, 1.6, K.vortex("#e5e7eb", 0.5)) + K.leaves(s, 12, "#a3e635") + T(50, 40, 10, 1.1, O.sword("#f8fafc", "#0f766e")),
    // An empty sheath in a stone; the ghost of a legendary sword glows above it.
    legendarysheath: (s) => BG.grove(s) + `<path d="M34 76L40 58H60L66 76Z" fill="#57534e" ${ink}/>`
      + T(50, 50, 0, 1, `<path d="M-4 10L-3-14H3L4 10Z" fill="#7c2d12" ${ink}/><path d="M-4 -6H4M-4 2H4" stroke="#c9a227" stroke-width="1.2"/>`)
      + `<g opacity=".45">${T(50, 34, 0, 1.1, O.sword("#fef9c3", "#fde047"))}</g>` + glow(50, 22, 14, "#fef9c3", 0.6),
    // A winged sword descends on a beam of light through the clouds.
    angelsword: (s) => BG.dawn(s) + `<path d="M40 0H60L66 80H34Z" fill="#fff7c2" opacity=".4" filter="url(#rb-soft)"/>` + T(20, 60, 0, 1.4, K.cloud()) + T(80, 64, 0, 1.4, K.cloud())
      + T(50, 30, 0, 1, K.wings()) + T(50, 46, 0, 1.1, O.sword("#f8fafc", "#c9a227")) + T(50, 4, 0, 1, K.halo(7)),
    // A spinning top bowls through a chessboard, knocking the pieces flying.
    combattop: (s) => sky("#1a1a1a", "#3a3a3a", "#5a5a5a") + `<g>${Array.from({ length: 24 }, (_, i) => { const r = Math.floor(i / 8), c = i % 8; return `<rect x="${c * 12.5}" y="${56 + r * 8}" width="12.5" height="8" fill="${(r + c) % 2 ? "#e7e5e4" : "#292524"}"/>`; }).join("")}</g>`
      + T(50, 44, -10, 1.3, K.top("#dc2626")) + `<path d="M30 56Q40 50 46 56" stroke="#fbbf24" stroke-width=".8" fill="none" opacity=".8"/>`
      + T(22, 34, -40, 0.5, `<path d="M-3 8H3L2 0Q4-2 2-4H-2Q-4-2-2 0Z" fill="#f5f5f4" ${ink}/>`) + T(80, 30, 50, 0.5, `<path d="M-3 8H3L2 0Q4-2 2-4H-2Q-4-2-2 0Z" fill="#292524" ${ink}/>`),
    // A flail whirls so fast it leaves rings of trails in the air.
    wildflail: (s) => BG.storm(s) + `<g fill="none" stroke="#e5e7eb" opacity=".3">${[12, 18, 24].map((r) => `<ellipse cx="52" cy="34" rx="${r}" ry="${r * 0.6}" transform="rotate(-20 52 34)"/>`).join("")}</g>` + T(44, 46, 10, 1.3, K.flail()),
    // An iron mace falls from the sky like a meteor, its trail burning.
    ironmace: (s) => sky("#0a0a14", "#1e1b3a", "#5a2a1a") + stars(s, 20) + `<path d="M10 4L54 40" stroke="#fb923c" stroke-width="8" opacity=".35" filter="url(#rb-soft)"/>`
      + T(58, 46, -40, 1.1, K.mace("#71717a")) + `<path d="${HILLS}" fill="#140a08"/>` + glow(60, 50, 10, "#fb923c", 0.6),
    // A colossal shadow with red eyes holds a greatsword that drips darkness onto its owner.
    evilgodsgreatsword: (s) => sky("#050005", "#1a0510", "#2a0a14") + `<path d="M20 80Q24 30 50 22Q76 30 80 80Z" fill="#000" opacity=".8"/>`
      + `<circle cx="44" cy="34" r="2" fill="#ef4444" filter="url(#rb-glow)"/><circle cx="56" cy="34" r="2" fill="#ef4444" filter="url(#rb-glow)"/>`
      + T(66, 52, 20, 1.5, O.sword("#1f1b24", "#7f1d1d")) + T(70, 66, 20, 0.6, K.drips(8, "#000", s)),
    // An angel axe, feathered and haloed, floating above the clouds.
    angelaxe: (s) => BG.dawn(s) + T(50, 66, 0, 2, K.cloud()) + T(50, 36, 0, 1, K.wings()) + T(50, 42, 10, 1.1, O.axe()) + T(52, 12, 0, 1, K.halo(7)),
    // An angel bow shooting a shaft of pure light.
    angelbow: (s) => BG.dawn(s) + T(50, 40, 0, 0.9, K.wings("#fff7ed")) + T(40, 42, 0, 1, O.bow()) + `<path d="M66 42H100" stroke="#fff7c2" stroke-width="2.4" filter="url(#rb-glow)"/>` + T(40, 14, 0, 1, K.halo(6)),
    // A plain stick drinks blue light out of floating crystals.
    magicalstick: (s) => BG.abyss(s) + `<path d="M40 74L60 14" stroke="#7c4a1f" stroke-width="3" stroke-linecap="round"/>` + glow(60, 14, 8, "#60a5fa", 0.9)
      + [[24, 24], [80, 30], [30, 56], [76, 58]].map(([x, y]) => T(x, y, 0, 0.35, O.gem("#38bdf8")) + `<path d="M${x} ${y}Q${(x + 60) / 2} ${(y + 14) / 2 - 6} 60 14" stroke="#60a5fa" stroke-width=".7" fill="none" opacity=".6"/>`).join(""),
    // A whip cracks and the crack becomes lightning.
    whip: (s) => BG.storm(s) + T(36, 50, 0, 1.2, K.whipLine("#7c4a1f")) + `<path d="M76 70L82 60L78 58L86 46" stroke="#fde047" stroke-width="1.4" fill="none" filter="url(#rb-glow)"/>` + glow(78, 76, 8, "#fde047", 0.6),

    // ----- Fire -----
    // A red-hot knife slices a butter mountain that melts like an avalanche.
    hotknife: (s) => sky("#2a1206", "#7c2d12", "#fb923c") + `<path d="M0 80V50Q30 30 50 40Q70 30 100 50V80Z" fill="#fde68a"/><path d="M50 40L48 80" stroke="#fb923c" stroke-width="1.2"/>`
      + T(50, 32, 20, 0.9, K.dagger("#fb923c", "#3b1a0a")) + glow(52, 36, 8, "#ff7a1a", 0.8) + T(40, 50, 0, 0.6, K.drips(16, "#fde68a", s)),
    // A wand lights a forest of candles one by one.
    ignitionwand: (s) => sky("#0d0303", "#2a0a05", "#4a1406") + `<g>${[14, 26, 38, 62, 74, 86].map((x, i) => `<rect x="${x - 2}" y="${50 + (i % 2) * 6}" width="4" height="${24 - (i % 2) * 6}" fill="#f5f0e6"/>${T(x, 47 + (i % 2) * 6, 0, 0.25, O.flame())}`).join("")}</g>`
      + T(52, 40, 30, 1.1, K.wand("#3b1a0a", "#f97316")),
    // A fist wrapped in burning bandages.
    flamewrap: (s) => BG.ember(s) + T(50, 48, 0, 1.2, O.hand("#f5f0e6")) + `<g stroke="#f97316" stroke-width="1" fill="none">${[40, 46, 52, 58].map((y) => `<path d="M38 ${y}Q50 ${y - 3} 62 ${y}"/>`).join("")}</g>` + T(42, 26, -10, 0.6, O.flame()) + T(58, 22, 10, 0.7, O.flame()),
    // A crossbow fires a phoenix instead of a bolt.
    firecrossbow: (s) => sky("#1a0606", "#5a1a0a", "#b8360b") + T(30, 50, 40, 1.1, K.crossbow("#5b3a1e", "#f97316"))
      + T(70, 26, -20, 0.9, K.wings("#f97316", 0.8)) + T(70, 28, 0, 0.6, O.flame()) + `<path d="M40 44Q56 40 66 30" stroke="#fdba74" stroke-width="1" stroke-dasharray="2 2" fill="none"/>`,
    // A blade forged from a living blaze, standing in a field of ash.
    blazeblade: (s) => sky("#1a0505", "#4a0f08", "#8a2a0a") + `<path d="M0 66H100V80H0Z" fill="#2a2420"/>` + K.embers(s, 24)
      + T(50, 54, 0, 1.2, O.sword("#fb923c", "#7f1d1d")) + T(50, 18, 0, 1, O.flame()) + glow(50, 30, 14, "#ff6a00", 0.6),
    // A horn breathes out a dragon made entirely of fire.
    firedragonhorn: (s) => sky("#120404", "#3a0a05", "#6b1a0a") + T(24, 56, -20, 1, K.horn("#f5efe0", "#7c2d12"))
      + `<path d="M34 46Q56 30 72 34Q86 38 84 24Q80 12 70 16" stroke="#f97316" stroke-width="6" fill="none" stroke-linecap="round" filter="url(#rb-glow)"/>`
      + `<path d="M70 16L64 10L74 12Z" fill="#fde047"/><circle cx="74" cy="20" r="1.2" fill="#fef9c3"/>` + K.embers(s, 12),
    // A bag spills sparks that become a swarm of fireflies.
    sparkbag: (s) => sky("#0a0a14", "#1a1428", "#2a1a2a") + T(36, 56, -20, 1.4, K.bag("#c2410c", "#fde047")) + glow(40, 46, 10, "#fbbf24", 0.6) + K.embers(s, 34, "#fde047") + glow(50, 34, 20, "#fbbf24", 0.25),
    // A goblet overflows with fire that pours down like a waterfall.
    flamecup: (s) => BG.ember(s) + T(50, 34, 0, 1.2, K.cup("#c9a227", "#f97316")) + `<path d="M40 30Q36 50 40 80H60Q64 50 60 30Z" fill="#f97316" opacity=".75" filter="url(#rb-soft)"/>` + T(50, 22, 0, 0.7, O.flame()),
    // A storm cloud rains fire on a sleeping city.
    infernoshower: (s) => sky("#120404", "#2a0a05", "#4a1406") + T(50, 16, 0, 2.6, K.cloud("#3f1d14")) + K.rain(s, 40, "#fb923c", 0.85)
      + `<g fill="#0a0303">${[10, 20, 30, 44, 56, 70, 82, 92].map((x, i) => `<rect x="${x}" y="${62 - (i % 3) * 5}" width="7" height="${18 + (i % 3) * 5}"/>`).join("")}</g>`,
    // An axe with a solar flare for a blade.
    flareaxe: (s) => sky("#1a0505", "#6b1a0a", "#f59e0b") + `<path d="M46 76L52 18" stroke="#5b3a1e" stroke-width="2.6" stroke-linecap="round"/>`
      + T(62, 24, 0, 1, K.sun(10, "#fb923c")) + `<path d="M62 14Q80 6 86 18Q78 14 72 22" fill="#fde047" opacity=".7"/>`,

    // ----- Water -----
    // A water pistol shoots a cloud of fog with eyes in it.
    mistgun: (s) => BG.abyss(s) + T(30, 46, -10, 1, K.gun("#0e7490")) + `<rect x="46" y="24" width="50" height="34" rx="14" fill="#e2e8f0" opacity=".5" filter="url(#rb-blur)"/>`
      + `<circle cx="66" cy="38" r="1.6" fill="#0c4a6e"/><circle cx="74" cy="38" r="1.6" fill="#0c4a6e"/>`,
    // A hammer freezes a waterfall solid at the moment of impact.
    freezinghammer: (s) => BG.ice(s) + `<path d="M40 0H60V80H40Z" fill="#bae6fd" opacity=".7"/><path d="M44 0V80M50 0V80M56 0V80" stroke="#fff" stroke-width=".6" opacity=".6"/>`
      + T(32, 40, -30, 1.1, K.hammer("#7dd3fc", "#0c4a6e")) + `<g stroke="#fff" stroke-width=".8">${[[42, 36, 36, 30], [42, 44, 34, 48]].map(([a, b, c, d]) => `<path d="M${a} ${b}L${c} ${d}"/>`).join("")}</g>`,
    // A wand draws a ribbon of water in the air, and fish swim along it.
    magicwaterwand: (s) => BG.abyss(s) + `<path d="M30 60Q20 30 50 30Q80 30 70 56Q62 70 46 60" stroke="#38bdf8" stroke-width="4" fill="none" opacity=".8" filter="url(#rb-glow)"/>`
      + T(26, 66, 30, 1, K.wand("#0c4a6e", "#7dd3fc")) + T(50, 30, 0, 0.8, K.fish("#fbbf24")) + T(70, 52, 120, 0.7, K.fish("#f472b6")),
    // A horn pours out a coiling dragon of water.
    waterdragonhorn: (s) => BG.abyss(s) + T(24, 58, -20, 1, K.horn("#e0f2fe", "#0c4a6e"))
      + `<path d="M34 48Q56 30 72 36Q88 42 84 26Q80 14 70 18" stroke="#38bdf8" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9" filter="url(#rb-glow)"/>`
      + `<path d="M70 18L64 12L74 14Z" fill="#e0f2fe"/><circle cx="74" cy="22" r="1.2" fill="#fff"/>` + K.bubbles(s, 10),
    // A paper fan blows a fog that hides a crowd of watching eyes.
    mistfan: (s) => sky("#0b1a2a", "#2a4a6a", "#6a8aa0") + T(26, 46, 30, 1.2, K.fan("#bae6fd", "#0c4a6e"))
      + `<rect x="40" y="20" width="60" height="44" rx="18" fill="#e2e8f0" opacity=".45" filter="url(#rb-blur)"/>` + [[56, 34], [70, 44], [84, 30]].map(([x, y]) => T(x, y, 0, 0.25, O.eye("#0e7490"))).join(""),
    // A snowstorm swirls inside a goblet, a tiny mountain within.
    frostcup: (s) => sky("#0a1a2f", "#2a5a8a", "#a5d8f0") + T(50, 42, 0, 1.6, K.cup("#cbd5e1", "#e0f7ff")) + `<path d="M42 30L50 22L58 30Z" fill="#fff"/>` + K.snow(s, 30),
    // A giant snowball rolls downhill, houses and trees stuck to it.
    giantsnowball: (s) => BG.ice(s) + K.snow(s, 20) + `<circle cx="50" cy="44" r="20" fill="#f8fafc" ${ink}/>`
      + T(42, 34, -30, 0.4, K.tree("#14532d")) + T(58, 50, 20, 0.5, `<rect x="-5" y="-4" width="10" height="7" fill="#f5f0e6" ${ink}/><path d="M-6-4L0-9L6-4Z" fill="#b91c1c" ${ink}/>`) + `<path d="M26 62Q18 60 10 64" stroke="#cbd5e1" stroke-width="1.6" fill="none"/>`,
    // A sword whose blade is a waterfall pouring from a storm cloud.
    raingodblade: (s) => BG.storm(s) + T(50, 12, 0, 1.8, K.cloud("#64748b")) + `<path d="M46 18H54L53 60H47Z" fill="#7dd3fc" opacity=".85"/><path d="M48 18V60M51 18V60" stroke="#fff" stroke-width=".5" opacity=".6"/>`
      + T(50, 60, 0, 1, `<rect x="-9.5" y="0" width="19" height="3.2" rx="1.4" fill="#0e7490" ${ink}/><rect x="-1.7" y="3.2" width="3.4" height="9" fill="#164e63" ${ink}/>`) + K.rain(s, 26),

    // ----- Wood -----
    // A wooden sword sprouting leaves, planted like a sapling.
    woodensword: (s) => BG.grove(s) + T(50, 54, 0, 1.1, O.sword("#d6a65a", "#7c4a1f")) + T(46, 26, -30, 0.5, O.sprout()) + T(56, 38, 30, 0.4, O.sprout()) + `<path d="M40 74Q50 70 60 74" stroke="#3f2a14" stroke-width="2" fill="none"/>`,
    // Leaf shurikens spin through the air like a flock of green birds.
    leafshuriken: (s) => BG.grove(s) + T(50, 40, 20, 1.1, K.shuriken("#65a30d")) + T(24, 24, -10, 0.5, K.shuriken("#84cc16")) + T(78, 54, 40, 0.6, K.shuriken("#4d7c0f")) + K.leaves(s, 8, "#a3e635"),
    // A spiky burr nut the size of a boulder rests among tiny trees.
    burrnut: (s) => BG.grove(s) + T(50, 46, 0, 2, K.burr("#a16207")) + T(22, 66, 0, 0.5, K.tree("#14532d")) + T(80, 66, 0, 0.5, K.tree("#14532d")),
    // An old rubber bow sags and droops like it's melting in the heat.
    agedrubberbow: (s) => sky("#2a1a0a", "#8a5a2a", "#e0b070") + `<path d="M36 18Q60 30 48 50Q40 62 54 74" stroke="#7c4a1f" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
      + `<path d="M36 18Q42 46 54 74" stroke="#f5f5f4" stroke-width=".6" fill="none"/>` + T(48, 52, 0, 0.6, K.drips(8, "#7c4a1f", s)),
    // Vines shoot out of the earth, curling into a heart that pulses with stolen life.
    vineshoot: (s) => BG.grove(s) + `<path d="M20 80Q30 50 50 40Q70 30 60 16M80 80Q70 50 50 40" stroke="#166534" stroke-width="2" fill="none"/>`
      + T(50, 40, 0, 0.8, O.heart("#e11d48")) + glow(50, 40, 10, "#f43f5e", 0.6) + K.leaves(s, 8, "#4d7c0f"),
    // A cup with a whole forest growing out of it.
    plantcup: (s) => sky("#0a2010", "#2a5a30", "#a8d090") + T(50, 54, 0, 1.4, K.cup("#a16207", "#166534"))
      + T(42, 34, 0, 0.6, K.tree("#15803d")) + T(56, 30, 0, 0.7, K.tree("#166534")) + T(50, 26, 0, 0.5, K.tree("#4d7c0f")) + K.leaves(s, 6, "#84cc16"),
    // A wooden rocking horse with demon horns and burning red eyes.
    demonswoodenhorse: (s) => sky("#100505", "#2a0a0a", "#4a1a10") + T(50, 48, 0, 1.2, `
        <path d="M-20 18Q0 26 20 18" stroke="#7c4a1f" stroke-width="2.6" fill="none"/>
        <path d="M-14 0H10V8H-14Z" fill="#a16207" ${ink}/><path d="M-12 8L-14 18M-4 8L-4 18M4 8L4 18M8 8L12 18" stroke="#a16207" stroke-width="2"/>
        <path d="M6 0L10-14H18L16-4L10 0Z" fill="#a16207" ${ink}/><path d="M12-14L10-20M16-14L18-20" stroke="#1a0a0a" stroke-width="1.6"/>
        <circle cx="15" cy="-9" r="1.2" fill="#ef4444"/><path d="M-14 0Q-20 4-18 12" stroke="#3b2210" stroke-width="1.6" fill="none"/>`) + glow(68, 37, 4, "#ef4444", 0.9),

    // ----- Earth -----
    // Claw marks rip across a desert sky, letting a cold wind blow through.
    windclaw: (s) => sky("#2a2a3a", "#6a6a8a", "#c0c0d8") + `<path d="${DUNES}" fill="#5a4a3a"/><g stroke="#f1f5f9" stroke-width="2.4" stroke-linecap="round">${[0, 8, 16].map((d) => `<path d="M${30 + d} 10L${50 + d} 50"/>`).join("")}</g>`
      + `<g fill="none" stroke="#bae6fd" opacity=".6"><path d="M10 60Q30 54 46 62M20 68Q40 62 56 70"/></g>`,
    // A sword baked in a clay oven, steaming like fresh bread.
    swordbake: (s) => BG.market(s) + T(50, 50, 0, 1.3, `<path d="M-20 14V0Q-20-18 0-18Q20-18 20 0V14Z" fill="#a8552a" ${ink}/><path d="M-10 14V2Q-10-6 0-6Q10-6 10 2V14Z" fill="#1a0a04"/>`)
      + glow(50, 60, 8, "#f97316", 0.7) + T(50, 60, 90, 0.6, O.sword("#d6a65a", "#7c4a1f")) + `<path d="M46 24Q44 16 48 10M54 24Q56 16 52 8" stroke="#f5f5f4" stroke-width="1" fill="none" opacity=".6"/>`,
    // A javelin hunt painted on a cave wall comes alive in the torchlight.
    paleolithicjavelin: (s) => sky("#2a1a10", "#5a3a20", "#8a6040") + glow(16, 20, 14, "#fbbf24", 0.5)
      + `<g stroke="#7c2d12" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M50 40Q60 34 74 38Q80 42 74 46L66 48L54 48L48 44Z"/><path d="M56 48L54 56M70 48L72 56M74 38L80 32"/><path d="M28 46L30 56M30 50L26 54M30 50L34 54M30 46L28 40"/></g>`
      + T(42, 40, 70, 0.8, O.spear("#7c2d12")),
    // A stone circle under the stars; a tomahawk stands in the middle like a monument.
    neolithictomahawk: (s) => sky("#0a0a1a", "#2a2a4a", "#4a4a6a") + stars(s, 24) + `<path d="M0 66H100V80H0Z" fill="#1a1a14"/>`
      + `<g fill="#6b6b6b" ${ink}>${[14, 30, 70, 86].map((x) => `<rect x="${x - 4}" y="44" width="8" height="24"/>`).join("")}<rect x="10" y="40" width="24" height="5"/><rect x="66" y="40" width="24" height="5"/></g>` + T(50, 50, 0, 1, K.tomahawk()),
    // A sword grown out of raw diamond crystal in a cavern.
    diamondsword: (s) => sky("#050812", "#0f1f33", "#1b2d4a") + `<g fill="#a5f3fc" opacity=".35">${[[10, 70], [24, 76], [80, 72], [92, 64]].map(([x, y]) => `<path d="M${x} ${y}L${x + 4} ${y - 14}L${x + 8} ${y}Z"/>`).join("")}</g>`
      + T(50, 52, 0, 1.3, O.sword("#a5f3fc", "#e0fbff")) + glow(50, 30, 14, "#67e8f9", 0.5) + K.sparkles(s, 10, "#e0fbff"),
    // A stone cup overflowing with tumbling boulders.
    rockcup: (s) => BG.dune(s) + T(50, 36, 0, 1.3, K.cup("#78716c", "#57534e")) + [[36, 52, 4], [44, 62, 5], [58, 58, 4.5], [66, 68, 3.5], [30, 66, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#78716c" ${ink}/>`).join(""),
    // A hammer whose head is an entire cliff, waterfall and all.
    cliffhammer: (s) => sky("#1a2a3a", "#4a6a8a", "#a0c0d8") + `<path d="M50 80L54 46" stroke="#5b3a1e" stroke-width="3"/>`
      + T(54, 30, 0, 1.4, `<path d="M-18-12H18V12H-18Z" fill="#78716c" ${ink}/><path d="M-18-12L-10-18L4-14L18-16V-12Z" fill="#4d7c0f"/><path d="M6-12V12" stroke="#bae6fd" stroke-width="2"/>`) + K.birds(s, 4, "#1e293b"),
    // A tiny ringed planet falling onto a field, about to flatten it.
    petitsaturn: (s) => sky("#0a0a1a", "#2a1a3a", "#5a3a2a") + stars(s, 20) + `<path d="${HILLS}" fill="#1a1410"/>`
      + T(54, 34, -20, 1.2, K.planet(10, "#d97706", "#fde68a")) + `<path d="M30 6L46 24" stroke="#fde68a" stroke-width="4" opacity=".3" filter="url(#rb-soft)"/>`
      + T(54, 72, 0, 1, K.shadow(26, 0.5)),

    // ----- Light -----
    // A single shard of glass holding a whole sunrise inside it.
    shardofradiance: (s) => BG.void(s) + rays(50, 40, 16, 50, "#fef9c3", 0.25)
      + T(50, 40, 15, 1.4, `<path d="M0-18L10 4L0 18L-6 2Z" fill="#fef3c7" ${ink}/><path d="M-4 4Q0-2 6 4V10H-4Z" fill="#fb923c" opacity=".8"/><circle cx="1" cy="2" r="2" fill="#fde047"/>`) + glow(50, 40, 12, "#fde047", 0.5),
    // A staff topped with a fallen star, still twinkling.
    starstaff: (s) => sky("#0a0a24", "#1e1b4b", "#3730a3") + stars(s, 26) + `<path d="M50 76V30" stroke="#a16207" stroke-width="2.4"/>`
      + glow(50, 24, 12, "#fde047", 0.9) + K.sparkle(50, 24, 7, "#fef9c3") + `<path d="M50 24L60 6" stroke="#fef9c3" stroke-width=".6" opacity=".6"/>`,
    // A lance balancing the scales of justice on its tip.
    justicelance: (s) => BG.dawn(s) + T(50, 52, 0, 1.1, K.lance("#fde68a"))
      + T(50, 18, 0, 1, `<path d="M-16 0H16" stroke="#c9a227" stroke-width="1.6"/><path d="M-16 0L-20 10H-12ZM16 0L12 10H20Z" fill="none" stroke="#c9a227" stroke-width=".7"/><path d="M-21 10Q-16 14-11 10M11 10Q16 14 21 10" fill="#c9a227"/>`),
    // A holy sword sealed in a stone, a beam of light falling on it from a hole in the clouds.
    holysword: (s) => BG.grove(s) + `<path d="M44 0H56L62 80H38Z" fill="#fff7c2" opacity=".35" filter="url(#rb-soft)"/>` + `<path d="M34 76L40 58H60L66 76Z" fill="#78716c" ${ink}/>`
      + T(50, 50, 0, 1.2, O.sword("#fef9c3", "#c9a227")) + glow(50, 30, 12, "#fef9c3", 0.7),
    // A colossal pestle hangs over a tiny town, about to come down on someone.
    dangerouspestle: (s) => sky("#1a1a2a", "#4a4a6a", "#d0c0a0") + `<g fill="#2a2a3a">${[10, 20, 32, 46, 60, 72, 84].map((x, i) => `<rect x="${x}" y="${62 - (i % 3) * 4}" width="8" height="${18 + (i % 3) * 4}"/>`).join("")}</g>`
      + T(56, 26, -10, 1.6, K.pestle("#f5f0e6")) + T(56, 74, 0, 1, K.shadow(28, 0.5)) + glow(56, 10, 10, "#fef9c3", 0.5),
    // Little lightning children play tag across the clouds.
    lightningkids: (s) => BG.storm(s) + [[24, 30, -10], [50, 22, 5], [76, 32, 15]].map(([x, y, r]) => T(x, y, r, 0.45, O.bolt()) + `<circle cx="${x}" cy="${y - 14}" r="2" fill="#fef9c3"/>`).join("") + T(50, 62, 0, 2.6, K.cloud("#6b7280")),
    // A perfect orb of light rises over a sea, lighting it to the horizon.
    orboflight: (s) => sky("#0a0a1a", "#2a2a5a", "#6a6aa0") + K.sea("#0b1033", 60, "#fde68a") + `<path d="M46 60H54L60 80H40Z" fill="#fef9c3" opacity=".4"/>`
      + glow(50, 36, 22, "#fef9c3", 0.8) + disc(50, 36, 10, "#fffbeb") + rays(50, 36, 16, 34, "#fef9c3", 0.3),

    // ----- Dark (any damage is fatal) -----
    // A single black thorn on a dead branch, a drop of darkness at its tip.
    prickler: (s) => BG.void(s) + `<path d="M0 60Q40 50 60 40Q80 30 100 34" stroke="#1a0a14" stroke-width="3" fill="none"/>` + `<path d="M48 46L56 14L64 44Z" fill="#000" stroke="#a855f7" stroke-width=".8"/><path d="M38 52L42 40L46 50Z M70 40L74 30L78 38Z" fill="#000" stroke="#a855f7" stroke-width=".5"/>`
      + glow(56, 14, 6, "#a855f7", 0.9) + disc(56, 12, 1.6, "#e9d5ff"),
    // A cobra rears up out of a void, its hood patterned like an eye.
    cobra: (s) => BG.void(s) + T(50, 40, 0, 1.2, `<path d="M-4 30Q-10 10 0 0Q10 10 4 30Z" fill="#1a1a1a" ${ink}/><path d="M0-20Q-14-14-12 0Q-8 8 0 10Q8 8 12 0Q14-14 0-20Z" fill="#1a1a1a" ${ink}/>`)
      + T(50, 34, 0, 0.35, O.eye("#a855f7")) + `<path d="M48 26L50 30L52 26" stroke="#ef4444" stroke-width=".7" fill="none"/>`,
    // A sword waves goodbye with a white handkerchief in front of a closing door.
    farewellsword: (s) => sky("#05010d", "#1a0a24", "#2a0a2a") + T(70, 50, 0, 1.6, K.door("#a855f7", "#0a0408"))
      + T(36, 46, -10, 1, O.sword("#3f3f46", "#581c87")) + `<path d="M34 16Q28 12 22 16Q26 20 22 24Q30 22 34 26" fill="#f8fafc" opacity=".85"/>`,
    // A fork laid on a dinner plate; the "meal" is a skull.
    killerfork: (s) => sky("#0a0508", "#1a0a10", "#2a1018") + `<ellipse cx="50" cy="56" rx="30" ry="10" fill="#e7e5e4" ${ink}/><ellipse cx="50" cy="56" rx="22" ry="7" fill="#d6d3d1"/>`
      + T(50, 48, 0, 0.8, O.skull("#f5f0e6")) + T(80, 40, 30, 1, K.fork("#a1a1aa")),
    // An arrow shoots up out of a gate in the ground, trailing smoke from the underworld.
    underworldarrow: (s) => BG.void(s) + T(50, 70, 0, 1.4, K.arch("#3f3f46", "#7f1d1d")) + glow(50, 66, 10, "#dc2626", 0.6)
      + `<path d="M50 60V14" stroke="#18181b" stroke-width="1.6"/><path d="M50 8L46 16H54Z" fill="#a855f7"/><path d="M50 60Q44 46 50 34" stroke="#a855f7" stroke-width="3" opacity=".35" fill="none" filter="url(#rb-soft)"/>`,
    // Death's scythe leans against an hourglass whose sand has run out.
    deathsscythe: (s) => sky("#05010d", "#140a1e", "#24102e") + stars(s, 14, "#e9d5ff", 50) + T(64, 50, 0, 1.6, K.hourglass("#a855f7"))
      + T(38, 44, -10, 1.3, K.scythe("#e2e8f0", "#1c1917")),
    // Shadow hands reach up out of the ground towards everyone.
    shadowhand: (s) => sky("#0a0612", "#1a0a24", "#3a1a4a") + `<path d="M0 64H100V80H0Z" fill="#05010a"/>`
      + glow(50, 64, 30, "#7e22ce", 0.45) + [[20, 62, -15, 0.8], [50, 60, 0, 1], [80, 62, 15, 0.8]].map(([x, y, r, sc]) => T(x, y - 14 * sc, r, sc, O.hand("#3b0764"))).join("")
      + [[18, 38], [48, 30], [80, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#f0abfc"/>`).join(""),
  });
})();
