// =====================================================================
//  SKETCH — GUARDIAN PAINTINGS (one surreal scene per guardian)
//  Keyed "guardian_<id>" (the id in window.GUARDIANS). They show when you hover
//  a guardian under a player's name, and on the battlefield when it makes a move.
// =====================================================================
(() => {
  const { S, O, T, K, sky, glow, stars, rays, ink, rng } = window.ART;

  // A fox sitting and facing us with its eyes closed, drawn around 0,0; its bushy tail ends in fire.
  const fox = (fur = "#ea580c", white = "#fff3e0") => `
    <path d="M8 16Q30 18 28-2Q26-12 18-16Q24-2 14 8Z" fill="${fur}" ${ink}/>
    ${T(18, -18, 15, 0.75, O.flame())}
    <path d="M-10 17Q-12 0 0-4Q12 0 10 17Z" fill="${fur}" ${ink}/>
    <path d="M-5 17Q-6 4 0 0Q6 4 5 17Z" fill="${white}"/>
    <path d="M-12-14L-11-27L-3-17Z" fill="${fur}" ${ink}/><path d="M12-14L11-27L3-17Z" fill="${fur}" ${ink}/>
    <path d="M-10.5-16L-10-23L-5.5-17.5Z" fill="#3b0d02"/><path d="M10.5-16L10-23L5.5-17.5Z" fill="#3b0d02"/>
    <path d="M-13-14Q0-22 13-14L0 3Z" fill="${fur}" ${ink}/>
    <path d="M-12-13Q-5-9 0 3Q-6-4-12-13Z" fill="${white}"/><path d="M12-13Q5-9 0 3Q6-4 12-13Z" fill="${white}"/>
    <path d="M-7.5-11Q-5-9-2.5-11M7.5-11Q5-9 2.5-11" stroke="#111" stroke-width=".9" fill="none"/>
    <circle cx="0" cy="1.6" r="1.7" fill="#111"/>`;

  // A nerdy little man, drawn around 0,0: round glasses, side part, bow tie, pocket pens.
  const nerd = () => `
    <path d="M-14 30Q-14 8 0 8Q14 8 14 30Z" fill="#e5e7eb" ${ink}/>
    <path d="M-6 8L0 16L6 8" fill="#fff" ${ink}/>
    <path d="M-5 10L0 13L-5 16ZM5 10L0 13L5 16Z" fill="#dc2626" ${ink}/><circle cx="0" cy="13" r="1.3" fill="#991b1b"/>
    <rect x="5" y="18" width="6" height="7" fill="#fff" ${ink}/><path d="M6.5 15V19M8.5 14.5V19M10 15.5V19" stroke-width="1.1" stroke="#1d4ed8"/><path d="M8.5 14.5V16" stroke="#dc2626" stroke-width="1.1"/>
    <rect x="-3" y="3" width="6" height="6" fill="#f2c9a0"/>
    <ellipse cx="0" cy="-6" rx="10" ry="11" fill="#f2c9a0" ${ink}/>
    <path d="M-10-9Q-10-18 0-18Q11-18 10-8Q6-14-3-12Q-8-11-10-9Z" fill="#3b2a1a" ${ink}/>
    <circle cx="-4.5" cy="-6" r="4" fill="#e0f2fe" fill-opacity=".55" stroke="#111" stroke-width="1.3"/>
    <circle cx="4.5" cy="-6" r="4" fill="#e0f2fe" fill-opacity=".55" stroke="#111" stroke-width="1.3"/>
    <path d="M-.5-6H.5M-8.5-7L-10-8M8.5-7L10-8" stroke="#111" stroke-width="1.1"/>
    <circle cx="-4.5" cy="-5.5" r="1.4" fill="#111"/><circle cx="4.5" cy="-5.5" r="1.4" fill="#111"/>
    <circle cx="-5" cy="-6.2" r=".5" fill="#fff"/><circle cx="4" cy="-6.2" r=".5" fill="#fff"/>
    <path d="M-4 1Q0 4 4 1" stroke="#111" stroke-width=".9" fill="#fff"/><rect x="-1.4" y="1.2" width="2.8" height="2" fill="#fff" stroke="#111" stroke-width=".5"/>`;

  // A green banknote, drawn around 0,0.
  const bill = () => `<rect x="-9" y="-4.5" width="18" height="9" fill="#86efac" ${ink}/>
    <rect x="-7" y="-3" width="14" height="6" fill="none" stroke="#166534" stroke-width=".5"/>
    <circle r="2.3" fill="#bbf7d0" stroke="#166534" stroke-width=".5"/><text y="1.4" font-size="4" text-anchor="middle" fill="#166534" font-family="Georgia, serif" font-weight="bold">$</text>`;

  Object.assign(S, {
    // A fox made of embers sleeps on a floating island under a red moon; its tail is still burning.
    guardian_cinderfox: (s) => sky("#14060a", "#4a0f0f", "#8a2a0a") + stars(s, 18, "#fed7aa", 40) + K.embers(s, 16)
      + glow(76, 16, 12, "#ef4444", 0.6) + T(76, 16, 0, 0.8, O.moon(9, "#fca5a5"))
      + T(48, 56, 0, 1.25, K.island("#7c2d12", "#3f1d0b"))
      + glow(48, 44, 18, "#ff7a1a", 0.45) + T(46, 47, 0, 0.95, fox()),
    // Mr Elio stands in a bank vault while money rains up out of the floor and coins orbit his head.
    guardian_mrelio: (s) => {
      const R = rng(s);
      const notes = Array.from({ length: 7 }, (_, i) => T(8 + i * 14 + R() * 4, 10 + R() * 30, R() * 60 - 30, 0.55 + R() * 0.2, bill())).join("");
      const coins = Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return O.coin(50 + Math.cos(a) * 20, 24 + Math.sin(a) * 6, 2.4); }).join("");
      return sky("#052e16", "#14532d", "#1f6f3a") + K.floor(62, "#3f3f2a", "#a3a37a")
        + T(84, 40, 0, 1, `<circle r="14" fill="#9ca3af" ${ink}/><circle r="10" fill="#6b7280" ${ink}/><path d="M-10 0H10M0-10V10M-7-7L7 7M7-7L-7 7" stroke="#374151" stroke-width="1.2"/><circle r="3" fill="#d1d5db" ${ink}/>`)
        + rays(50, 40, 10, 40, "#fde68a", 0.18) + notes + glow(50, 42, 18, "#fde047", 0.35)
        + T(50, 44, 0, 1.05, nerd()) + coins;
    },
  });
})();
