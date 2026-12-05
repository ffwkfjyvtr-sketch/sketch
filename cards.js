// =====================================================================
//  SKETCH — GAME DATA
//  Everything in this file is meant to be edited. Add cards, tweak
//  numbers, invent new effects and statuses. Reload the page to play.
// =====================================================================

// ---------- General settings ----------
window.GAME_CONFIG = {
  startHP: 40,
  maxHP: 99,
  startMP: 10,
  maxMP: 99,
  maxGold: 99,           // most money (gold) a player can hold
  mpRegen: 0,            // MP gained at the start of each of your turns (0 = MP only comes from cards)
  startGold: 20,
  startHand: 7,          // cards dealt at the start
  // Relay servers for online play, for when two players' networks can't connect directly
  // (strict routers, mobile hotspots). Without one, those players can't play together.
  // Format: { urls: "turn:host:port", username: "...", credential: "..." }
  // Metered relay (dashboard.metered.ca, app "sketch-game", credential "sketch-game").
  turnServers: [
    { urls: "turn:global.relay.metered.ca:80", username: "f72daeaf1c83dc1857a16d48", credential: "ddYyS5S/rHwo7p0n" },
    { urls: "turn:global.relay.metered.ca:80?transport=tcp", username: "f72daeaf1c83dc1857a16d48", credential: "ddYyS5S/rHwo7p0n" },
    { urls: "turn:global.relay.metered.ca:443", username: "f72daeaf1c83dc1857a16d48", credential: "ddYyS5S/rHwo7p0n" },
    { urls: "turns:global.relay.metered.ca:443?transport=tcp", username: "f72daeaf1c83dc1857a16d48", credential: "ddYyS5S/rHwo7p0n" },
  ],
  turnSeconds: 60,       // time for each decision (your turn, defending, pop-ups); when it runs out the safe default is picked
  drawPerUsedCard: 1,    // base rule: every card you use (incl. +ATK cards and armor) is replaced
  drawPerTurn: 0,        // optional extra cards at the start of each turn (0 = off)
  maxHand: 16,           // most cards a player can hold; no card is received past this
  maxMiracles: 6,        // learned miracles you can know; learning one more forgets the oldest
  diseaseWorsenChance: 0.05, // chance per turn that a disease gets worse on its own
  apocalypseTurn: 0,     // default lobby setting: turn the Apocalypse starts (0 = off; the host picks 1/50/75/100/150 in the lobby)
  guardianActChance: 0.25,  // after each enemy turn, chance a guardian acts on its own
  guardianLeaveChance: 0.1, // each time its owner takes damage, chance the guardian leaves
  guardianMoveOdds: [30, 25, 20, 15, 10], // how often a guardian picks its 1st..5th move
  aiDelay: 700,          // ms the AI "thinks"
  fxDelay: 900,          // ms a played card stays in focus before it resolves
  blockShowTime: 2200,   // ms the battlefield stays up after someone blocks with armor
  hitShowTime: 900,      // ms it stays up after an unblocked hit
  demonRevealTime: 1700, // ms a demon shows (and laughs) before it strikes
  demonAfterTime: 900,   // ms pause after a demon strikes
  players: [
    // Players, bots and teams are set up in the lobby. The non-human names
    // below are used as bot names.
    { name: "You",  human: true, color: "#7dd3fc" },
    { name: "Bram", color: "#fca5a5" },
    { name: "Syl",  color: "#86efac" },
    { name: "Oro",  color: "#fcd34d" },
  ],
};

// ---------- Elements (attributes) ----------
// Weapons and armor both have one. Damage = attack - total defense, and only
// armor that can block the attack's element counts.
//   None attack:  any armor            Fire attack:  Water or Light armor
//   Water attack: Fire or Light armor  Wood attack:  Earth or Light armor
//   Earth attack: Wood or Light armor  Light attack: Light armor only
//   Dark attack:  any armor, but if even 1 damage gets through the target's HP
//                 goes to 0. (There is no Dark armor.) Anything that defends
//                 against a None attack (Stillwall, Wall, Ricochet Sword...)
//                 defends against Dark too.
// Combining "+" weapons: same element is kept; Light + Fire/Water/Wood/Earth
// becomes that element; any other mix (incl. Dark + anything) has no element.
// Stacking armor: mixed elements count as no element; Light fits with any.
// (The rules themselves live in game.js: blocksElement, comboElement, armorStackElement.)
window.ELEMENTS = {
  none:  { icon: "",   label: "None",  color: "#1a1a1a" },
  fire:  { icon: "🔥", label: "Fire",  color: "#d62828" },
  water: { icon: "💧", label: "Water", color: "#1f6fd1" },
  wood:  { icon: "🌳", label: "Wood",  color: "#e07b12" },
  earth: { icon: "⛰️", label: "Earth", color: "#7b7f86" },
  light: { icon: "✨", label: "Light", color: "#e9c81c" },
  dark:  { icon: "🌑", label: "Dark",  color: "#6f2fa8" },
};

// ---------- Status effects ----------
// Each status lasts N of the afflicted player's turns.
//   onTurnStart(player, api) runs at the start of each of their turns.
//   skipTurn: true      -> they can't act
//   blocksSpells: true  -> they can't cast spells
window.STATUSES = {
  poison: { icon: "☠️", label: "Poison", desc: "Takes 2 damage at the start of each turn.", onTurnStart: (p, api) => api.dealDamage(p, 2, null, "poison") },
  regen:  { icon: "💚", label: "Regen", good: true, desc: "Heals 3 HP at the start of each turn.", onTurnStart: (p, api) => api.heal(p, 3) },
  curse:  { icon: "🕯️", label: "Cursed", desc: "Can't cast miracles.", blocksSpells: true },
  fog:    { icon: "🌫️", label: "Fog", desc: "Can't see other players. Cards they use on an enemy hit a random player.", misdirect: true, blind: true }, // can't see other players; cards used on an enemy hit a random player
  flash:  { icon: "⚡", label: "Flash", desc: "Can use only one card when defending.", oneDefense: true },  // only one card (armor or miracle) when defending
  dream:  { icon: "💤", label: "Dream", desc: "Cards they're given may look like other cards.", dream: true },       // each card you're given has a 50% chance to look like another card
  darkcloud: { icon: "☁️", label: "Dark Cloud", desc: "Chance-based attacks on them always hit.", sureHit: true }, // chance-based (%ATK) effects aimed at you always hit
};

// ---------- Diseases ----------
// Four stages of one disease (a player has at most one). Each turn it has a
// small chance to worsen on its own (diseaseWorsenChance), and catching a
// disease while already sick also worsens it. Worsening Heaven drops HP to 0.
// Give one with the "disease" effect: { kind: "disease", stage: "cold" }.
// Cure it with { kind: "cleanse", status: "disease" } (or a full cleanse).
window.DISEASES = {
  cold:   { icon: "🤧", label: "Cold", desc: "1 damage per turn. Worsens into Fever.", next: "fever",  onTurnStart: (p, api) => api.dealDamage(p, 1, null, "Cold") },
  fever:  { icon: "🤒", label: "Fever", desc: "2 damage per turn. Worsens into Hell.", next: "hell",   onTurnStart: (p, api) => api.dealDamage(p, 2, null, "Fever") },
  hell:   { icon: "😈", label: "Hell", desc: "5 damage per turn. Worsens into Heaven.", next: "heaven", onTurnStart: (p, api) => api.dealDamage(p, 5, null, "Hell") },
  heaven: { icon: "😇", label: "Heaven", desc: "Heals 5 HP per turn, but if it worsens, HP drops to 0.", next: null,     onTurnStart: (p, api) => api.heal(p, 5) },
};

// ---------- Effects used by spells and items ----------
// Signature: (api, user, target, effect) — may be async.
// Add a new kind here, then use it in a card's `effects` list.
window.EFFECTS = {
  damage:     (api, u, t, e) => api.attack(u, t, e.amount, e.element || "none", { magic: true }),
  // drain: heals whoever actually dealt the damage (the reflector, if it was reflected)
  drain:      async (api, u, t, e) => { await api.attack(u, t, e.amount, e.element || "none", { magic: true }); const h = api.lastHit(); if (h && h.dealt > 0) api.heal(h.source, h.dealt); },
  heal:       (api, u, t, e) => api.heal(t, e.amount),
  // gamble: 50/50, heals e.heal or deals e.damage straight to the target (no armor)
  discardRandom: (api, u, t, e) => api.discardRandom(t, e.amount),  // { kind: "discardRandom", amount: 3 }
  forget:     (api, u, t, e) => api.forget(t, e.amount),             // { kind: "forget", amount: 2 } (learned miracles)
  fate:       (api, u, t, e) => api.fate(t),                         // a random supernatural event (demon)
  gamble:     (api, u, t, e) => (Math.random() < 0.5 ? api.heal(t, e.heal) : api.dealDamage(t, e.damage, u, "a gamble gone wrong")),
  mp:         (api, u, t, e) => api.gainMP(t, e.amount),
  gold:       (api, u, t, e) => api.gainGold(t, e.amount),
  // loseGold: the target loses a percent of their gold, rounded up ({ kind: "loseGold", percent: 90 })
  loseGold:   (api, u, t, e) => { const g = Math.ceil(t.gold * (e.percent ?? 100) / 100); if (g > 0) api.sound("losing_money"); t.gold -= g; api.log(`${t.name} loses ${g} gold.`); },
  draw:       (api, u, t, e) => api.draw(t, e.amount),
  status:     (api, u, t, e) => api.addStatus(t, e.status, e.turns),
  cleanse:    (api, u, t, e) => api.cleanse(t, e.status), // no e.status = remove all
  disease:    (api, u, t, e) => api.infect(t, e.stage || "cold"),
  exchange:   (api, u, t, e) => api.exchange(u),   // move points between HP, MP and gold (1:1:1)
  sell:       (api, u, t, e) => api.sell(u, t),    // make an enemy buy one of your cards
  buy:        (api, u, t, e) => api.buy(u, t),     // reveal a random card of theirs and maybe buy it
  summon:     (api, u, t, e) => api.summon(t, e.guardian || "random"), // { kind: "summon", guardian: "id" | "random" }
  fine:       (api, u, t, e) => api.fine(u, t, e.amount),              // they pay (gold, then MP, then HP), you receive
  cure:       (api, u, t, e) => api.cure(t, e.cures),                  // { kind: "cure", cures: ["fog", "cold", ...] } or cures: "all" (every harmful status + disease)
  passCard:   (api, u, t, e, card) => api.passCard(u, t, card),        // the played card goes into the target's hand
  slayGuardian: (api, u, t, e) => api.slayGuardian(u, t),             // kill the target's guardian (it can be summoned again later)
  selfDamage: (api, u, t, e) => api.dealDamage(u, e.amount, u, e.reason || "recoil"), // the user takes damage
  steal_gold: (api, u, t, e) => { const g = Math.min(t.gold, e.amount); if (g > 0) api.sound("losing_money"); t.gold -= g; u.gold = Math.min(window.GAME_CONFIG.maxGold ?? 99, u.gold + g); api.log(`${u.name} steals ${g} gold from ${t.name}.`); },
  steal_card: async (api, u, t, e) => {
    const taken = [];
    for (let i = 0; i < (e.amount || 1) && t.hand.length; i++) {
      const c = t.hand.splice(Math.floor(Math.random() * t.hand.length), 1)[0];
      api.sound("item_remove_or_random_target_through_fog");
      taken.push({ ...c });               // as it was in their hand
      api.receive(u, c);                  // (Dream can disguise it in the thief's hand)
      api.log(`${u.name} snatches ${c.name} from ${t.name}.`);
    }
    if (taken.length) await api.showStolen(u, t, taken); // the card flips up on the battlefield
    else api.log(`${t.name} has nothing to steal.`);
  },
};

// ---------- Cards ----------
// Common fields: id, name, type (weapon|armor|spell|item), weight, price (what it's worth
// when bought or sold), desc (optional).
//
// Drawing: weight = the card's chance out of 500 to be drawn (1 to 10). All weights add up to 500.
//   1/500  most cards, and every good or special card
//   2-4    everyday mid cards (plain weapons around 4-7 ATK, armor around 3-6 DEF, basic miracles)
//   5-10   only the weakest basics: 1-2 ATK weapons, 1-2 DEF armor, small potions
// Adding or removing a card changes the total, so take the difference from (or give it to)
// the common cards to keep it at 500. The game still works if it doesn't add up exactly; it just
// draws in proportion to the weights.
//
// Pricing (what a card costs to buy or sell):
//   armor:   $1 per point of defense
//   weapons: $1 per 2 attack, rounded up (they're harder to use well than armor)
//   extras:  Fire/Water/Wood/Earth +$1 (armor +$2), Light +$3 (armor +$5), Dark +$4 (armor +$2),
//            add-on +$1, pierce +$3, hits all enemies +$3, on-hit status +$2,
//            blocks miracles (magic) +$2, reflect +$5
// Optional on any card: art (an emoji or short text shown on the card).
// Optional on any card: shortDesc (a shorter text for the fixed-size cards on the battlefield,
//   for cards whose full text doesn't fit there; the full text still shows on hover).
// Optional on any card: explodeChance: 0..1 (each start of the holder's turn, chance it goes off for
//                       explodeDamage, default 1000, to the holder; the card is used up).
// target "random_enemy": the card hits a random enemy (no aiming).
// target "random_any": the card hits a random living player, allies and yourself included (no aiming).
// Optional on armor: neutralize: true (when used to defend, the attack loses its element).
// Optional on any card: needsGuardian: true (can only target a player who has a guardian).
// Optional on weapons: defense: N (it can also be used as armor that blocks N).
// Optional on weapons: blockVs: "miracle" (when hit by a miracle, use it to block it completely).
// Optional on any card: bounceVs: "miracle" (when hit by a miracle, use it to send the
//   attack at a random living player, which can be you or an ally).
// Optional on weapons: freeCast: true (while in hand, a miracle you can't afford can be cast
//   for free; the card is used up and replaced).
// Optional on weapons: mpPower: N (adds your MP × N to its ATK, then all your MP is used up).
// Optional on weapons: inevitable: true (no armor, miracle or reflect can stop it; the defender just takes it).
// Optional on add-ons: setsElement: "<element>" (the whole attack becomes that element).
// Optional on armor: wearerStatus: "<status or disease>" (using it to defend gives it to you).
// Optional on armor: redrawHand: true (using it to defend swaps your whole hand for new cards).
// Rings: type "armor" with ring: { ... }. They follow the element rules like armor (a Water ring only
//   joins a defense Water armor could make; it can also be added against miracles), any number of them,
//   used up like armor, and only work if you still take damage. ring.mpPerDamage: N -> gain N MP per damage;
//   ring.goldFromAttacker: N -> take N gold per damage from the attacker; ring.counter: chance -> strike back
//   at the attacker for the damage taken (ring's element), with that hit chance (counterMult: N multiplies it);
//   ring.attackerStatus: "<status>", turns: N -> the attacker gets that status.
// Optional on weapons: recoil: true (the attacker takes the same damage it dealt).
// Optional on weapons: lifesteal: true (the attacker heals by the damage dealt).
// Optional on weapons: reflectVs: "<element>" (when attacked by a weapon of that element,
//   it can be used to bounce the attack back, like Mirror armor), or reflectVs: "miracle"
//   (bounces any miracle attack back at the caster).
// Optional on weapons: lastShot: { power, hit } (if you die with it in hand, it fires
//   once at whoever killed you, or a random enemy, with that ATK and hit chance).
// Optional on items (they work while held): saveAt: N (when your HP would hit 0, it's used up and you're
//   left on N HP); mortarFor: "<card id>" (whenever anyone uses that card, the holder takes 99 damage).
// Optional on any card: noDiscard: true (can't be discarded or sacrificed; weapons never can),
//
//
// weapon: power, element, target ("enemy" | "all_enemies"),
//         pierce (ignores armor), onHit {status, turns, chance} (status can also be a disease stage, e.g. "cold"),
//         hit: 0..1 (a %ATK weapon: each target is hit only with this chance; Dark Cloud makes it certain),
//         addon (can be stacked onto another weapon attack: powers add up,
//                elements combine as described under Elements above)
// armor:  defense, element, magic (can also block spells),
//         reflect (bounces the whole attack back at the attacker)
// spell (a "miracle", shown as <Name>): mpCost, target ("enemy" | "self" | "all_enemies" | "any"), effects[]
//         hit: 0..1          -> chance to hit each enemy. "all_enemies" miracles NEED this:
//                               without a hit chance they only hit one enemy (you pick who).
//         Casting one learns it: it can be cast again on any later turn (MP permitting).
//         boost: N           -> weapon boost: add it to a weapon attack for +N ATK (your turn)
//         guard: {...}       -> defensive: used when you're attacked
//            { defense: N, vs: "none" }    blocks N against no-element attacks
//            { reflect: true, vs: "miracle" } bounces an attacking miracle back
// item:   target, effects[]
// Any effect can have chance: 0..1 (a %ATK effect), e.g. { kind: "status", status: "poison", turns: 2, chance: 0.4 }.
// Dark Cloud on the target makes it always hit.
// ---------- Guardians ----------
// A guardian is summoned by a card ({ kind: "summon", guardian: "id" or "random" })
// and attaches to whoever summoned it: one per player, a new one replaces the old.
// It's unique: while attached to someone (or after its owner is eliminated)
// nobody else can summon it. It has no HP and can't absorb hits.
// After each enemy turn it has a guardianActChance to act, picking a move with
// guardianMoveOdds (or a move's own chance). Each time its owner takes damage it
// has a guardianLeaveChance to leave.
//
// A move:  name, and any of
//   target: "enemy" (random enemy, default for attacks) | "all_enemies" | "owner" (default otherwise)
//           | "ally" (random teammate, incl. the owner) | "all" (everyone)
//           | "other" (a random player who isn't the owner, ally or enemy)
//   attack: N          an attack (goes through armor / element rules / reflection like a weapon)
//   element: "fire"... the attack's element (default: the guardian's element)
//   hit: 0..1          chance to hit each target (Dark Cloud makes it certain)
//   onHit: { status, turns }  status given on damage (or always, if the move has no attack)
//   drain: true        the owner heals by the damage dealt
//   effects: [...]     any card effects, used by the owner on each target (heal, mp, gold, fine, cleanse...)
//   kind: "drop"       the owner gets a random card (amount: N)
//   kind: "useCard"    uses a random weapon/item/miracle for free (it can backfire on the owner)
//   kind: "miracle"    casts a random miracle for free
// Example guardian below; add your own with your own names and numbers.
window.GUARDIANS = {
  cinderfox: { name: "Cinder Fox", icon: "🦊", element: "fire", moves: [
    { name: "Flicker",    attack: 2 },
    { name: "Hot Breath", attack: 3, hit: 0.75 },
    { name: "Ember Rain", attack: 2, target: "all_enemies", hit: 0.5 },
    { name: "Warm Glow",  target: "owner", effects: [{ kind: "heal", amount: 5 }] },
    { name: "Wildfire",   attack: 6, target: "all_enemies", hit: 0.25 },
  ] },
  mrelio: { name: "Mr Elio", icon: "🤓", element: "none", moves: [ // governs Money
    { name: "Money",         target: "owner", effects: [{ kind: "gold", amount: 10 }] },
    { name: "Bribe",         target: "enemy", effects: [{ kind: "gold", amount: 10 }] },
    { name: "Money Shower",  target: "all",   effects: [{ kind: "gold", amount: 5 }] },
    { name: "Levy",          target: "other", effects: [{ kind: "steal_gold", amount: 8 }] },
    { name: "Inflation",     target: "all",   effects: [{ kind: "loseGold", percent: 90 }] },
  ] },
};

// ---------- Demons (the Apocalypse) ----------
// During the Apocalypse every card a player receives may be a demon instead,
// each with its own chance (in %). A demon takes effect at once and can't be
// blocked; then the player receives another card (rolled again).
//   damage: N   unblockable damage     destroy: N  destroys N random cards / learned miracles
//   boost: N    +N to a random stat (HP, MP or gold)
window.DEMONS = [
  { id: "small",  name: "Small Demon",  icon: "👿", chance: 7, damage: 10, desc: "10 damage" },
  { id: "medium", name: "Medium Demon", icon: "👹", chance: 5, damage: 20, desc: "20 damage" },
  { id: "great",  name: "Great Demon",  icon: "👺", chance: 3, damage: 30, desc: "30 damage" },
  { id: "imp",    name: "Imp",          icon: "🦇", chance: 5, destroy: 2, desc: "Destroys 2 of your cards or learned miracles" },
  { id: "sprite", name: "Lucky Sprite", icon: "🧚", chance: 5, boost: 10, desc: "+10 to a random stat (HP, MP or gold)" },
];

window.CARDS = [
  // ----- Weapons -----
  { id: "dagger",    name: "Rusty Dagger",   type: "weapon", power: 3, element: "none",  weight: 7, price: 3, addon: true, art: "🗡️" },
  { id: "whetstone", name: "Whetstone",      type: "weapon", power: 2, element: "none",  weight: 9,  price: 2, addon: true, art: "🔪" },
  { id: "emberoil",  name: "Ember Oil",      type: "weapon", power: 1, element: "fire",  weight: 2,  price: 3, addon: true, art: "🔥" },
  { id: "frostoil",  name: "Frost Oil",      type: "weapon", power: 1, element: "water", weight: 2,  price: 3, addon: true, art: "💧" },
  { id: "copperclub", name: "Copper Club",   type: "weapon", power: 1, element: "none",  weight: 2, price: 1 },
  { id: "silverclub", name: "Silver Club",   type: "weapon", power: 1, element: "none",  weight: 1, price: 10 },
  { id: "diamondclub", name: "Diamond Club", type: "weapon", power: 1, element: "none",  weight: 1, price: 24 },
  { id: "sword",     name: "Iron Sword",     type: "weapon", power: 5, element: "none",  weight: 8, price: 3 },
  { id: "axe",       name: "War Axe",        type: "weapon", power: 8, element: "none",  weight: 5,  price: 4 },
  { id: "flame",     name: "Flame Brand",    type: "weapon", power: 6, element: "fire",  weight: 2,  price: 4 },
  { id: "maul",      name: "Stone Maul",     type: "weapon", power: 7, element: "earth", weight: 2,  price: 5 },
  { id: "bow",       name: "Yew Longbow",    type: "weapon", power: 5, element: "wood",  weight: 2,  price: 4 },
  { id: "fang",      name: "Venom Fang",     type: "weapon", power: 3, element: "none",  weight: 1,  price: 4,
    onHit: { status: "poison", turns: 3, chance: 1 }, desc: "Poisons on hit, until cured." },
  { id: "ghost",     name: "Ghost Blade",    type: "weapon", power: 4, element: "none",  weight: 1,  price: 5,
    pierce: true, desc: "Passes through armor." },
  { id: "chakram",   name: "Twin Chakram",   type: "weapon", power: 3, element: "none",  weight: 4,  price: 5,
    target: "all_enemies", desc: "Hits every enemy." },
  { id: "sunlance",  name: "Sunlance",       type: "weapon", power: 9, element: "light", weight: 1, price: 8 },

  // filler weapons: price ~ ATK, rarer as they get stronger
  { id: "stick",       name: "Walking Stick",    type: "weapon", power: 2,  element: "none",  weight: 10, price: 1 },
  { id: "shortsword",  name: "Short Sword",      type: "weapon", power: 4,  element: "none",  weight: 8, price: 2 },
  { id: "spikedclub",  name: "Spiked Club",      type: "weapon", power: 6,  element: "none",  weight: 7, price: 3 },
  { id: "longsword",   name: "Longsword",        type: "weapon", power: 7,  element: "none",  weight: 6, price: 4 },
  { id: "greatsword",  name: "Greatsword",       type: "weapon", power: 9,  element: "none",  weight: 1, price: 5 },
  { id: "warhammer",   name: "War Hammer",       type: "weapon", power: 11, element: "none",  weight: 1, price: 6 },
  { id: "cleaver",     name: "Giant's Cleaver",  type: "weapon", power: 13, element: "none",  weight: 1, price: 7 },
  { id: "coralknife",  name: "Coral Knife",      type: "weapon", power: 3,  element: "water", weight: 2, price: 3 },
  { id: "trident",     name: "Tide Trident",     type: "weapon", power: 6,  element: "water", weight: 1, price: 4 },
  { id: "thornspear",  name: "Thorn Spear",      type: "weapon", power: 6,  element: "wood",  weight: 1, price: 4 },
  { id: "dreamhammer", name: "Dream Hammer",   type: "weapon", power: 4,  element: "wood",  weight: 1, price: 15,
    onHit: { status: "dream", turns: 3 } },
  { id: "granitefist", name: "Granite Gauntlet", type: "weapon", power: 4,  element: "earth", weight: 2, price: 3 },
  { id: "glowstaff",   name: "Glow Staff",       type: "weapon", power: 4,  element: "light", weight: 1, price: 5 },
  { id: "lightningdagger", name: "Lightning Dagger", type: "weapon", power: 3, element: "light", weight: 1, price: 15,
    onHit: { status: "flash", turns: 3 }, desc: "Inflicts Flash on hit, until cured." },
  { id: "fuckyoubow", name: "Fuck You Bow", type: "weapon", power: 1, element: "light", hit: 0.3, weight: 1, price: 15,
    lastShot: { power: 30, hit: 0.75 },
    desc: "If you die with it in hand: one last shot, 75% to hit for 30 ATK Light at whoever killed you." },
  { id: "gamersword", name: "Gamer Sword", type: "weapon", power: 30, element: "none", weight: 1, price: 30 },
  { id: "spikedbelt", name: "Spiked Belt", type: "weapon", power: 4, element: "none", defense: 2, weight: 4, price: 3,
    desc: "Attack with it, or block 2 with it when attacked." },
  { id: "battleball", name: "Battle Ball", type: "weapon", power: 4, element: "none", weight: 6, price: 4, addon: true },
  { id: "strikingironplate", name: "Striking Iron Plate", type: "weapon", power: 5, element: "none", defense: 7, weight: 4, price: 3,
    desc: "Attack with it, or block 7 with it when attacked." },
  { id: "ricochetsword", name: "Ricochet Sword", type: "weapon", power: 5, element: "none", reflectVs: "none", weight: 1, price: 10,
    desc: "When attacked by a no-element or Dark weapon: use it to reflect the attack back." },
  { id: "warriorsbow", name: "Warrior's Bow", type: "weapon", power: 5, element: "none", weight: 5, price: 5, addon: true },
  { id: "elbowsack", name: "Elbow Sack", type: "weapon", power: 6, element: "none", defense: 3, weight: 4, price: 3,
    desc: "Attack with it, or block 3 with it when attacked." },
  { id: "jetyoyo", name: "Jet Yo-yo", type: "weapon", power: 6, element: "none", weight: 4, price: 6, addon: true },
  { id: "vampiricsword", name: "Vampiric Sword", type: "weapon", power: 7, element: "none", lifesteal: true, weight: 1, price: 10,
    desc: "Heals you by the damage it deals." },
  { id: "unknownfeather", name: "Unknown Feather", type: "weapon", power: 7, element: "none", weight: 4, price: 7, addon: true },
  { id: "hellscissors", name: "Hell Scissors", type: "weapon", power: 8, element: "none", weight: 1, price: 15,
    onHit: { status: "hell" }, desc: "Gives the target 😈 Hell disease on hit." },
  { id: "psychiccard", name: "Psychic Card", type: "weapon", power: 8, element: "none", weight: 1, price: 8, addon: true },
  { id: "skyharpoon", name: "Sky Harpoon", type: "weapon", power: 9, element: "none", weight: 1, price: 5, addon: true, bounceVs: "miracle",
    desc: "When hit by a miracle: bounce it at a random player (could be anyone, even you)." },
  { id: "galesword", name: "Gale Sword", type: "weapon", power: 9, element: "none", weight: 1, price: 10,
    onHit: { status: "cold" }, desc: "Gives the target 🤧 Cold on hit." },
  { id: "trickspear", name: "Trick Spear", type: "weapon", power: 10, element: "none", weight: 1, price: 10,
    onHit: { status: "dream", turns: 3 }, desc: "Gives the target Dream on hit, until cured." },
  { id: "swordshield", name: "Sword Shield", type: "weapon", power: 10, element: "none", defense: 10, weight: 1, price: 15,
    desc: "Attack with it, or block 10 with it when attacked." },
  { id: "reflectsword", name: "Reflect Sword", type: "weapon", power: 10, element: "none", reflectVs: "none", weight: 1, price: 5,
    desc: "When attacked by a no-element or Dark weapon: use it to reflect the attack back." },
  { id: "moonlightaxe", name: "Moonlight Axe", type: "weapon", power: 10, element: "none", reflectVs: "miracle", weight: 1, price: 10,
    desc: "When attacked by a miracle: use it to reflect the miracle back at the caster." },
  { id: "hexagonofdoom", name: "Hexagon of Doom", type: "weapon", power: 11, element: "none", weight: 1, price: 15,
    onHit: { status: "darkcloud", turns: 3 }, desc: "Gives the target ☁️ Dark Cloud on hit, until cured." },
  { id: "angelknife", name: "Angel Knife", type: "weapon", power: 11, element: "none", blockVs: "miracle", weight: 1, price: 15,
    desc: "When attacked by a miracle: use it to block the miracle completely." },
  { id: "wheelofterror", name: "Wheel of Terror", type: "weapon", power: 11, element: "none", weight: 1, price: 10, addon: true },
  { id: "smashaxe", name: "Smash Axe", type: "weapon", power: 12, element: "none", weight: 1, price: 4 },
  { id: "realvampiresword", name: "Real Vampire Sword", type: "weapon", power: 12, element: "none", lifesteal: true, weight: 1, price: 15,
    desc: "Heals you by the damage it deals." },
  { id: "spiritstaff", name: "Spirit Staff", type: "weapon", power: 12, element: "none", freeCast: true, weight: 1, price: 20,
    desc: "Attack with it, or: cast a miracle you don't have the MP for, for free (uses up the staff)." },
  { id: "spearinfineview", name: "Spear in Fine View", type: "weapon", power: 13, element: "none", weight: 1, price: 5 },
  { id: "fiercegalesword", name: "Fierce Gale Sword", type: "weapon", power: 13, element: "none", weight: 1, price: 15,
    onHit: { status: "cold" }, desc: "Gives the target 🤧 Cold on hit." },
  { id: "legendarysheath", name: "Legendary Sword's Sheath", type: "weapon", power: 13, element: "none", defense: 1, weight: 1, price: 3,
    desc: "Attack with it, or block 1 with it when attacked." },
  { id: "angelsword", name: "Angel Sword", type: "weapon", power: 13, element: "none", blockVs: "miracle", weight: 1, price: 15,
    desc: "When attacked by a miracle: use it to block the miracle completely." },
  { id: "combattop", name: "Combat Top", type: "weapon", power: 13, element: "none", weight: 1, price: 10, addon: true },
  { id: "wildflail", name: "Wild Flail", type: "weapon", power: 14, element: "none", weight: 1, price: 5 },
  { id: "ironmace", name: "Iron Mace", type: "weapon", power: 15, element: "none", weight: 1, price: 5 },
  { id: "evilgodsgreatsword", name: "Evil God's Greatsword", type: "weapon", power: 14, element: "none", recoil: true, weight: 1, price: 1,
    desc: "You take the same damage you deal." },
  { id: "angelaxe", name: "Angel Axe", type: "weapon", power: 15, element: "none", blockVs: "miracle", weight: 1, price: 15,
    desc: "When attacked by a miracle: use it to block the miracle completely." },
  { id: "angelbow", name: "Angel Bow", type: "weapon", power: 15, element: "none", addon: true, blockVs: "miracle", weight: 1, price: 15,
    desc: "When attacked by a miracle: use it to block the miracle completely." },
  { id: "magicalstick", name: "Magical Stick", type: "weapon", power: 0, mpPower: 2, element: "none", weight: 1, price: 10,
    desc: "ATK = your MP × 2. Uses up all your MP." },
  { id: "whip", name: "Whip", type: "weapon", power: 2, element: "none", inevitable: true, weight: 1, price: 1,
    desc: "Can't be blocked, stopped or reflected. It is inevitable." },
  { id: "hotknife", name: "Hot Knife", type: "weapon", power: 2, element: "fire", weight: 3, price: 2 },
  { id: "ignitionwand", name: "Ignition Wand", type: "weapon", power: 2, element: "fire", addon: true, setsElement: "fire", weight: 1, price: 15,
    desc: "Turns the whole attack into 🔥 Fire." },
  { id: "flamewrap", name: "Flame Wrap", type: "weapon", power: 4, element: "fire", defense: 4, weight: 1, price: 8,
    desc: "Attack with it, or block 4 with it as 🔥 Fire armor when attacked." },
  { id: "firecrossbow", name: "Fire Crossbow", type: "weapon", power: 4, element: "fire", addon: true, weight: 2, price: 8 },
  { id: "blazeblade", name: "Blaze Blade", type: "weapon", power: 5, element: "fire", weight: 2, price: 5 },
  { id: "firedragonhorn", name: "Fire Dragon Horn", type: "weapon", power: 8, element: "fire", weight: 1, price: 10 },
  { id: "sparkbag", name: "Spark Bag", type: "weapon", power: 1, element: "fire", target: "all_enemies", hit: 0.75, weight: 1, price: 2,
    desc: "Hits every enemy, 75% chance for each." },
  { id: "flamecup", name: "Flame Cup", type: "weapon", power: 4, element: "fire", target: "all_enemies", hit: 0.75, weight: 1, price: 6,
    desc: "Hits every enemy, 75% chance for each." },
  { id: "infernoshower", name: "Inferno Shower", type: "weapon", power: 7, element: "fire", target: "all_enemies", hit: 0.75, weight: 1, price: 10,
    desc: "Hits every enemy, 75% chance for each." },
  { id: "flareaxe", name: "Flare Axe", type: "weapon", power: 10, element: "fire", target: "all_enemies", hit: 0.5, weight: 1, price: 10,
    desc: "Hits every enemy, 50% chance for each." },
  { id: "mistgun", name: "Mist Gun", type: "weapon", power: 3, element: "water", weight: 1, price: 10,
    onHit: { status: "fog", turns: 2 }, desc: "Gives the target 🌫️ Fog on hit, until cured." },
  { id: "freezinghammer", name: "Freezing Hammer", type: "weapon", power: 4, element: "water", weight: 2, price: 4 },
  { id: "magicwaterwand", name: "Magic Water Wand", type: "weapon", power: 5, element: "water", addon: true, setsElement: "water", weight: 1, price: 15,
    desc: "Turns the whole attack into 💧 Water." },
  { id: "waterdragonhorn", name: "Water Dragon Horn", type: "weapon", power: 8, element: "water", weight: 1, price: 10 },
  { id: "mistfan", name: "Mist Fan", type: "weapon", power: 3, element: "water", target: "all_enemies", hit: 0.5, weight: 1, price: 8,
    onHit: { status: "fog", turns: 2 }, desc: "Hits every enemy, 50% chance for each. Gives 🌫️ Fog on hit, until cured." },
  { id: "frostcup", name: "Frost Cup", type: "weapon", power: 4, element: "water", target: "all_enemies", hit: 0.75, weight: 1, price: 6,
    desc: "Hits every enemy, 75% chance for each." },
  { id: "giantsnowball", name: "Giant Snowball", type: "weapon", power: 5, element: "water", target: "all_enemies", hit: 0.5, weight: 1, price: 5,
    desc: "Hits every enemy, 50% chance for each." },
  { id: "raingodblade", name: "Rain God Blade", type: "weapon", power: 9, element: "water", target: "all_enemies", hit: 0.5, weight: 1, price: 9,
    desc: "Hits every enemy, 50% chance for each." },
  // ----- Wood weapons -----
  { id: "woodensword", name: "Wooden Sword", type: "weapon", power: 1, element: "wood", weight: 3, price: 1 },
  { id: "leafshuriken", name: "Leaf Shuriken", type: "weapon", power: 2, element: "wood", addon: true, weight: 2, price: 4 },
  { id: "burrnut", name: "Burr Nut", type: "weapon", power: 3, element: "wood", weight: 2, price: 3 },
  { id: "agedrubberbow", name: "Aged Rubber Bow", type: "weapon", power: 3, element: "wood", addon: true, weight: 2, price: 3 },
  { id: "vineshoot", name: "Vine Shoot", type: "weapon", power: 3, element: "wood", lifesteal: true, weight: 1, price: 10,
    desc: "Heals you by the damage it deals." },
  { id: "plantcup", name: "Plant Cup", type: "weapon", power: 4, element: "wood", target: "all_enemies", hit: 0.75, weight: 1, price: 6,
    desc: "Hits every enemy, 75% chance for each." },
  { id: "demonswoodenhorse", name: "Demon's Wooden Horse", type: "weapon", power: 8, element: "wood", defense: 6, weight: 1, price: 15,
    desc: "Attack with it, or block 6 with it as 🌳 Wood armor when attacked." },
  // ----- Earth weapons -----
  { id: "windclaw", name: "Wind Claw", type: "weapon", power: 1, element: "earth", weight: 1, price: 10,
    onHit: { status: "cold" }, desc: "Gives the target 🤧 Cold on hit." },
  { id: "swordbake", name: "Sword Bake", type: "weapon", power: 2, element: "earth", weight: 3, price: 2 },
  { id: "paleolithicjavelin", name: "Paleolithic Javelin", type: "weapon", power: 5, element: "earth", addon: true, weight: 1, price: 10 },
  { id: "neolithictomahawk", name: "Neolithic Tomahawk", type: "weapon", power: 7, element: "earth", addon: true, weight: 1, price: 10 },
  { id: "diamondsword", name: "Diamond Sword", type: "weapon", power: 13, element: "earth", weight: 1, price: 25 },
  { id: "rockcup", name: "Rock Cup", type: "weapon", power: 4, element: "earth", target: "all_enemies", hit: 0.75, weight: 1, price: 6,
    desc: "Hits every enemy, 75% chance for each." },
  { id: "cliffhammer", name: "Cliff Hammer", type: "weapon", power: 6, element: "earth", target: "all_enemies", hit: 0.25, weight: 1, price: 10,
    desc: "Hits every enemy, 25% chance for each." },
  { id: "petitsaturn", name: "Petit Saturn", type: "weapon", power: 20, element: "earth", target: "all_enemies", hit: 0.25, weight: 1, price: 15,
    desc: "Hits every enemy, 25% chance for each." },
  // ----- Light weapons -----
  { id: "shardofradiance", name: "Shard of Radiance", type: "weapon", power: 1, element: "light", addon: true, weight: 1, price: 10 },
  { id: "starstaff", name: "Star Staff", type: "weapon", power: 3, element: "light", weight: 1, price: 3 },
  { id: "justicelance", name: "Justice Lance", type: "weapon", power: 5, element: "light", weight: 1, price: 5 },
  { id: "holysword", name: "Holy Sword", type: "weapon", power: 9, element: "light", weight: 1, price: 15 },
  { id: "dangerouspestle", name: "Dangerous Pestle", type: "weapon", power: 30, element: "light", target: "random_any", weight: 1, price: 5,
    desc: "Hits a random player. Could be anyone, even you." },
  { id: "lightningkids", name: "Lightning Kids", type: "weapon", power: 3, element: "light", target: "all_enemies", hit: 0.25, weight: 1, price: 2,
    desc: "Hits every enemy, 25% chance for each." },
  { id: "orboflight", name: "Orb of Light", type: "weapon", power: 6, element: "light", target: "all_enemies", hit: 0.75, weight: 1, price: 10,
    desc: "Hits every enemy, 75% chance for each." },
  // ----- Dark weapons (any damage = K.O.) -----
  { id: "prickler", name: "Prickler", type: "weapon", power: 1, element: "dark", weight: 1, price: 10 },
  { id: "cobra", name: "Cobra", type: "weapon", power: 3, element: "dark", weight: 1, price: 10 },
  { id: "farewellsword", name: "Farewell Sword", type: "weapon", power: 4, element: "dark", weight: 1, price: 10 },
  { id: "killerfork", name: "Killer Fork", type: "weapon", power: 5, element: "dark", weight: 1, price: 10 },
  { id: "underworldarrow", name: "Underworld Arrow", type: "weapon", power: 5, element: "dark", addon: true, weight: 1, price: 15 },
  { id: "deathsscythe", name: "Death's Scythe", type: "weapon", power: 10, element: "dark", weight: 1, price: 20 },
  { id: "shadowhand", name: "Shadow Hand", type: "weapon", power: 2, element: "dark", target: "all_enemies", hit: 0.5, weight: 1, price: 8,
    desc: "Hits every enemy, 50% chance for each." },

  // ----- Armor -----
  { id: "leathercap", name: "Leather Cap", type: "armor", defense: 1, element: "none", weight: 10, price: 1 },
  { id: "skyboots", name: "Sky Boots", type: "armor", defense: 1, element: "none", magic: true, bounceVs: "miracle", weight: 1, price: 5,
    desc: "Blocks 1. Against a miracle: bounces it at a random player (could be anyone, even you)." },
  { id: "leatherclothes", name: "Leather Clothes", type: "armor", defense: 2, element: "none", weight: 6, price: 2 },
  { id: "irongauntlets", name: "Iron Gauntlets", type: "armor", defense: 3, element: "none", weight: 4, price: 3 },
  { id: "ogreshoes", name: "Ogre Shoes", type: "weapon", power: 5, element: "none", addon: true, defense: 3, weight: 1, price: 10,
    desc: "Block 3 with it when attacked, or add it to a weapon attack for +5 ATK." },
  { id: "skygauntlets", name: "Sky Gauntlets", type: "armor", defense: 3, element: "none", magic: true, bounceVs: "miracle", weight: 1, price: 5,
    desc: "Blocks 3. Against a miracle: bounces it at a random player (could be anyone, even you)." },
  { id: "ironshield", name: "Iron Shield", type: "armor", defense: 4, element: "none", weight: 3, price: 4 },
  { id: "ironarmor", name: "Iron Armor", type: "armor", defense: 5, element: "none", weight: 2, price: 5 },
  { id: "skyhelm", name: "Sky Helm", type: "armor", defense: 5, element: "none", magic: true, bounceVs: "miracle", weight: 1, price: 5,
    desc: "Blocks 5. Against a miracle: bounces it at a random player (could be anyone, even you)." },
  { id: "ogrebracers", name: "Ogre Bracers", type: "weapon", power: 10, element: "none", addon: true, defense: 5, weight: 1, price: 15,
    desc: "Block 5 with it when attacked, or add it to a weapon attack for +10 ATK." },
  { id: "steelbracers", name: "Steel Bracers", type: "armor", defense: 6, element: "none", weight: 2, price: 6 },
  { id: "spiritsocks", name: "Spirit Socks", type: "armor", defense: 6, element: "none", freeCast: true, weight: 1, price: 20,
    desc: "Blocks 6. Or: cast a miracle you don't have the MP for, for free (uses up the socks)." },
  { id: "steelhelmet", name: "Steel Helmet", type: "armor", defense: 7, element: "none", weight: 2, price: 7 },
  { id: "skyshield", name: "Sky Shield", type: "armor", defense: 7, element: "none", magic: true, bounceVs: "miracle", weight: 1, price: 5,
    desc: "Blocks 7. Against a miracle: bounces it at a random player (could be anyone, even you)." },
  { id: "ogrehelmet", name: "Ogre Helmet", type: "weapon", power: 10, element: "none", addon: true, defense: 7, weight: 1, price: 15,
    desc: "Block 7 with it when attacked, or add it to a weapon attack for +10 ATK." },
  { id: "moonlighthelmet", name: "Moonlight Helmet", type: "armor", defense: 8, element: "none", magic: true, reflectVs: "miracle", weight: 1, price: 10,
    desc: "Blocks 8. Against a miracle: reflects it back at the caster." },
  { id: "steelarmor", name: "Steel Armor", type: "armor", defense: 9, element: "none", weight: 1, price: 9 },
  { id: "skyarmor", name: "Sky Armor", type: "armor", defense: 9, element: "none", magic: true, bounceVs: "miracle", weight: 1, price: 5,
    desc: "Blocks 9. Against a miracle: bounces it at a random player (could be anyone, even you)." },
  { id: "ogrearmor", name: "Ogre Armor", type: "weapon", power: 15, element: "none", addon: true, defense: 9, weight: 1, price: 20,
    desc: "Block 9 with it when attacked, or add it to a weapon attack for +15 ATK." },
  { id: "spirithood", name: "Spirit Hood", type: "armor", defense: 9, element: "none", freeCast: true, weight: 1, price: 20,
    desc: "Blocks 9. Or: cast a miracle you don't have the MP for, for free (uses up the hood)." },
  { id: "angelbracers", name: "Angel Bracers", type: "armor", defense: 9, element: "none", magic: true, blockVs: "miracle", weight: 1, price: 15,
    desc: "Blocks 9. Against a miracle: blocks it completely." },
  { id: "energyhelm", name: "Energy Helm", type: "armor", defense: 10, element: "none", weight: 1, price: 10 },
  { id: "moonlightshield", name: "Moonlight Shield", type: "armor", defense: 10, element: "none", magic: true, reflectVs: "miracle", weight: 1, price: 10,
    desc: "Blocks 10. Against a miracle: reflects it back at the caster." },
  { id: "energyarmor", name: "Energy Armor", type: "armor", defense: 11, element: "none", weight: 1, price: 10 },
  { id: "angelcap", name: "Angel Cap", type: "armor", defense: 11, element: "none", magic: true, blockVs: "miracle", weight: 1, price: 15,
    desc: "Blocks 11. Against a miracle: blocks it completely." },
  { id: "corebarrier", name: "Core Barrier", type: "armor", defense: 12, element: "none", weight: 1, price: 10 },
  { id: "spiritsash", name: "Spirit Sash", type: "armor", defense: 12, element: "none", freeCast: true, weight: 1, price: 20,
    desc: "Blocks 12. Or: cast a miracle you don't have the MP for, for free (uses up the sash)." },
  { id: "moonlightarmor", name: "Moonlight Armor", type: "armor", defense: 12, element: "none", magic: true, reflectVs: "miracle", weight: 1, price: 10,
    desc: "Blocks 12. Against a miracle: reflects it back at the caster." },
  { id: "coreprotector", name: "Core Protector", type: "armor", defense: 13, element: "none", weight: 1, price: 10 },
  { id: "angelshield", name: "Angel Shield", type: "armor", defense: 13, element: "none", magic: true, blockVs: "miracle", weight: 1, price: 15,
    desc: "Blocks 13. Against a miracle: blocks it completely." },
  { id: "angelarmor", name: "Angel Armor", type: "armor", defense: 15, element: "none", magic: true, blockVs: "miracle", weight: 1, price: 15,
    desc: "Blocks 15. Against a miracle: blocks it completely." },
  // ----- Rings (stackable defense items: add them to any defense; they only work if you take damage) -----
  { id: "neptunering", name: "Neptune Ring", type: "armor", defense: 0, element: "none", ring: { mpPerDamage: 2 }, weight: 1, price: 10,
    desc: "Ring: add it to your defense. If you take damage, gain MP equal to 2× the damage taken." },
  { id: "venusring", name: "Venus Ring", type: "armor", defense: 0, element: "none", ring: { goldFromAttacker: 1 }, weight: 1, price: 10,
    desc: "Ring: add it to your defense. If you take damage, take that much gold from the attacker." },
  { id: "rainbowcurtain", name: "Rainbow Curtain", type: "armor", defense: 0, element: "none", magic: true, neutralize: true, weight: 1, price: 15,
    desc: "When attacked: removes the attack's element, so any armor can block it." },
  { id: "supermirror", name: "Super Mirror", type: "armor", defense: 0, element: "none", magic: true, reflect: true, weight: 1, price: 10,
    desc: "When attacked: reflects anything back at its user." },
  // ----- Fire armor -----
  { id: "sparkgloves", name: "Spark Gloves", type: "armor", defense: 2, element: "fire", weight: 4, price: 4 },
  { id: "flameboots", name: "Flame Boots", type: "armor", defense: 3, element: "fire", weight: 3, price: 6 },
  { id: "flamehelm", name: "Flame Helm", type: "armor", defense: 4, element: "fire", weight: 2, price: 8 },
  { id: "flameshield", name: "Flame Shield", type: "armor", defense: 5, element: "fire", weight: 1, price: 10 },
  { id: "flamemail", name: "Flame Mail", type: "armor", defense: 6, element: "fire", weight: 1, price: 10 },
  { id: "burningshield", name: "Burning Shield", type: "armor", defense: 7, element: "fire", weight: 1, price: 10 },
  { id: "burningjacket", name: "Burning Jacket", type: "armor", defense: 8, element: "fire", weight: 1, price: 10 },
  { id: "frenzymask", name: "Frenzy Mask", type: "armor", defense: 10, element: "fire", wearerStatus: "fever", weight: 1, price: 10,
    desc: "Blocks 10, but the wearer catches 🤒 Fever." },
  { id: "heathazearmor", name: "Heat-Haze Armor", type: "armor", defense: 12, element: "fire", weight: 1, price: 15 },
  { id: "marsring", name: "Mars Ring", type: "armor", defense: 0, element: "fire", ring: { counter: 0.75 }, weight: 1, price: 10,
    desc: "Ring: add it to your defense. If you take damage, strike back at the attacker for that much (75% to hit, Fire).",
    shortDesc: "Ring: add to your defense. When hurt, 75% to strike back for that much (Fire)." },
  // ----- Water armor -----
  { id: "aquashoes", name: "Aqua Shoes", type: "armor", defense: 1, element: "water", weight: 5, price: 2 },
  { id: "aquagloves", name: "Aqua Gloves", type: "armor", defense: 2, element: "water", weight: 4, price: 4 },
  { id: "iceboots", name: "Ice Boots", type: "armor", defense: 3, element: "water", weight: 3, price: 6 },
  { id: "icehelm", name: "Ice Helm", type: "armor", defense: 4, element: "water", weight: 2, price: 8 },
  { id: "iceshield", name: "Ice Shield", type: "armor", defense: 5, element: "water", weight: 1, price: 10 },
  { id: "icearmor", name: "Ice Armor", type: "armor", defense: 6, element: "water", weight: 1, price: 10 },
  { id: "snowmittens", name: "Snow Mittens", type: "armor", defense: 7, element: "water", weight: 1, price: 10 },
  { id: "snowmask", name: "Snow Mask", type: "armor", defense: 8, element: "water", weight: 1, price: 10 },
  { id: "mercuryring", name: "Mercury Ring", type: "armor", defense: 0, element: "water", ring: { attackerStatus: "fog", turns: 2 }, weight: 1, price: 10,
    desc: "Ring: add it to your defense. If you take damage, the attacker gets 🌫️ Fog, until cured." },
  // ----- Wood armor -----
  { id: "grasscrown", name: "Grass Crown", type: "armor", defense: 1, element: "wood", weight: 5, price: 2 },
  { id: "woodenshield", name: "Wooden Shield", type: "armor", defense: 2, element: "wood", weight: 4, price: 4 },
  { id: "sacredtreebracers", name: "Sacred Tree Bracers", type: "armor", defense: 3, element: "wood", weight: 3, price: 6 },
  { id: "groveshield", name: "Grove Shield", type: "armor", defense: 4, element: "wood", weight: 2, price: 8 },
  { id: "resinwovenrobe", name: "Resin-Woven Robe", type: "armor", defense: 5, element: "wood", weight: 1, price: 10 },
  { id: "forestshield", name: "Forest Shield", type: "armor", defense: 6, element: "wood", weight: 1, price: 10 },
  { id: "steelshield", name: "Steel Shield", type: "armor", defense: 8, element: "wood", weight: 1, price: 10 },
  { id: "amberbreastplate", name: "Amber Breastplate", type: "armor", defense: 8, element: "wood", weight: 1, price: 10 },
  { id: "dreaminghat", name: "Dreaming Hat", type: "armor", defense: 14, element: "wood", wearerStatus: "dream", redrawHand: true, weight: 1, price: 15,
    desc: "Blocks 14, but the wearer falls into 💤 Dream and their whole hand is swapped for new cards." },
  { id: "jupiterring", name: "Jupiter Ring", type: "armor", defense: 0, element: "wood", ring: { attackerStatus: "dream", turns: 3 }, weight: 1, price: 10,
    desc: "Ring: add it to your defense. If you take damage, the attacker falls into 💤 Dream, until cured." },
  // ----- Earth armor -----
  { id: "stonetablet", name: "Stone Tablet", type: "armor", defense: 1, element: "earth", weight: 5, price: 2 },
  { id: "bedrock", name: "Bedrock", type: "armor", defense: 2, element: "earth", weight: 4, price: 4 },
  { id: "crystalplate", name: "Crystal Plate", type: "armor", defense: 3, element: "earth", weight: 3, price: 6 },
  { id: "earthenboots", name: "Earthen Boots", type: "armor", defense: 4, element: "earth", weight: 2, price: 8 },
  { id: "earthenbracers", name: "Earthen Bracers", type: "armor", defense: 5, element: "earth", weight: 1, price: 10 },
  { id: "earthenhelmet", name: "Earthen Helmet", type: "armor", defense: 6, element: "earth", weight: 1, price: 10 },
  { id: "beautifulglasswork", name: "Beautiful Glasswork", type: "armor", defense: 8, element: "none", weight: 1, price: 20 },
  { id: "earthenarmor", name: "Earthen Armor", type: "armor", defense: 8, element: "earth", weight: 1, price: 10 },
  { id: "saturnring", name: "Saturn Ring", type: "armor", defense: 0, element: "earth", ring: { counter: 1, counterMult: 2 }, weight: 1, price: 10,
    desc: "Ring: add it to your defense. If you take damage, strike back at the attacker for 2× that much (Earth)." },
  // ----- Light armor (blocks every element) -----
  { id: "shinyhighheels", name: "Shiny High Heels", type: "armor", defense: 6, element: "light", weight: 1, price: 15 },
  { id: "sparklingdress", name: "Sparkling Dress", type: "armor", defense: 10, element: "light", weight: 1, price: 15 },
  { id: "plutoring", name: "Pluto Ring", type: "armor", defense: 0, element: "dark", ring: { attackerStatus: "darkcloud", turns: 3 }, weight: 1, price: 10,
    desc: "Ring: add it to your defense. If you take damage, the attacker gets ☁️ Dark Cloud, until cured." },
  { id: "godsshield", name: "God's Shield", type: "armor", defense: 30, element: "none", weight: 1, price: 30 },
  { id: "cloak_f",   name: "Salamander Cloak", type: "armor", defense: 3, element: "fire",  weight: 2, price: 7, magic: true },
  { id: "cloak_w",   name: "Tide Buckler",   type: "armor", defense: 3, element: "water", weight: 2, price: 7, magic: true },
  { id: "cloak_e",   name: "Rootguard",      type: "armor", defense: 3, element: "earth", weight: 2, price: 7, magic: true },
  { id: "cloak_a",   name: "Barkskin Mantle", type: "armor", defense: 3, element: "wood",  weight: 2, price: 7, magic: true },
  { id: "rune",      name: "Rune Ward",      type: "armor", defense: 5, element: "none",  weight: 2, price: 7,
    magic: true, desc: "Also blocks miracles." },

  // filler armor: price ~ DEF (elemental a bit more, Light the most)
  { id: "haloward",     name: "Halo Ward",       type: "armor", defense: 3,  element: "light", weight: 1, price: 8 },

  // ----- Spells -----
  { id: "firebolt",  name: "Firebolt",       type: "spell", mpCost: 3, target: "enemy",       weight: 3, price: 6,
    effects: [{ kind: "damage", amount: 6, element: "fire" }] },
  { id: "thunder",   name: "Thunderclap",    type: "spell", mpCost: 5, target: "all_enemies", hit: 0.5, weight: 2, price: 9,
    effects: [{ kind: "damage", amount: 4, element: "none" }] },
  { id: "leech",     name: "Life Leech",     type: "spell", mpCost: 4, target: "enemy",       weight: 3, price: 7,
    effects: [{ kind: "drain", amount: 5, element: "none" }] },
  { id: "plague",    name: "Plague",         type: "spell", mpCost: 3, target: "enemy",       weight: 3, price: 6,
    effects: [{ kind: "status", status: "poison", turns: 3 }] },
  { id: "hex",       name: "Hex",            type: "spell", mpCost: 10, target: "enemy",       weight: 3, price: 5,
    effects: [{ kind: "status", status: "curse", turns: 3 }] },
  { id: "nova",      name: "Holy Nova",      type: "spell", mpCost: 8, target: "all_enemies", hit: 0.5, weight: 1, price: 14,
    effects: [{ kind: "damage", amount: 8, element: "light" }] },
  { id: "rejuv",     name: "Rejuvenate",     type: "spell", mpCost: 4, target: "self",        weight: 3, price: 6,
    effects: [{ kind: "status", status: "regen", turns: 4 }] },

  { id: "keenedge",  name: "Keen Edge",      type: "spell", mpCost: 3, boost: 4, weight: 3, price: 5,
    desc: "+4 ATK to a weapon attack." },
  { id: "stillwall", name: "Stillwall",      type: "spell", mpCost: 4, guard: { defense: 8, vs: "none" }, weight: 1, price: 5,
    desc: "When attacked: blocks 8 against no-element or Dark attacks." },
  { id: "turnabout", name: "Turnabout",      type: "spell", mpCost: 6, guard: { reflect: true, vs: "miracle" }, weight: 1, price: 8,
    desc: "When attacked by a miracle: bounce it back." },
  // ----- No-element miracles -----
  { id: "wind",        name: "Wind",            type: "spell", mpCost: 6,  target: "enemy", weight: 2, price: 6,
    effects: [{ kind: "disease", stage: "cold" }], desc: "Gives the target 🤧 Cold." },
  { id: "heavensickness", name: "Heaven Sickness", type: "spell", mpCost: 15, target: "enemy", weight: 1, price: 15,
    effects: [{ kind: "disease", stage: "heaven" }], desc: "Gives the target 😇 Heaven disease." },
  { id: "aura",        name: "Aura",            type: "spell", mpCost: 6,  boostMult: 2, weight: 1, price: 8,
    desc: "Add to a single-target weapon attack: doubles its ATK." },
  { id: "mirage",      name: "Mirage",          type: "spell", mpCost: 5,  makeArea: true, weight: 1, price: 7,
    desc: "Add to a single-target weapon attack: it hits every enemy, 100%." },
  { id: "wall",        name: "Wall",            type: "spell", mpCost: 6,  guard: { stop: true, vs: "none_weapon" }, weight: 1, price: 7,
    desc: "When attacked: stops any no-element or Dark attack that isn't a miracle." },
  { id: "turbulence",  name: "Turbulence",      type: "spell", mpCost: 5,  guard: { bounce: true, vs: "miracle" }, weight: 1, price: 7,
    desc: "When attacked by a miracle: bounces it at a random player (could be anyone, even you)." },
  { id: "spring",      name: "Spring",          type: "spell", mpCost: 7,  target: "self", weight: 1, price: 6,
    effects: [{ kind: "heal", amount: 10 }] },
  { id: "treasure",    name: "Treasure",        type: "spell", mpCost: 5,  target: "self", weight: 2, price: 5,
    effects: [{ kind: "gold", amount: 10 }] },
  { id: "melody",      name: "Melody",          type: "spell", mpCost: 2,  target: "self", weight: 3, price: 3,
    effects: [{ kind: "cure", cures: ["cold", "fever", "fog", "flash"] }], desc: "Cures Cold, Fever, Fog and Flash." },
  { id: "singingvoice", name: "Singing Voice",  type: "spell", mpCost: 5,  target: "self", weight: 2, price: 6,
    effects: [{ kind: "cure", cures: "all" }], desc: "Cures every affliction." },
  { id: "release",     name: "Release",         type: "spell", mpCost: 15, target: "self", weight: 1, price: 15,
    effects: [{ kind: "summon", guardian: "random" }], desc: "Summons a Guardian God." },
  // ----- Fire miracles -----
  { id: "fireball",    name: "Fireball",        type: "spell", mpCost: 2,  boost: 2, element: "fire", weight: 3, price: 3,
    desc: "+2 ATK to a weapon attack." },
  { id: "blaze",       name: "Blaze",           type: "spell", mpCost: 5,  target: "enemy", weight: 2, price: 7,
    effects: [{ kind: "damage", amount: 10, element: "fire" }] },
  { id: "smoke",       name: "Smoke",           type: "spell", mpCost: 4,  target: "all_enemies", hit: 0.75, weight: 3, price: 6,
    effects: [{ kind: "damage", amount: 5, element: "fire" }] },
  { id: "magma",       name: "Magma",           type: "spell", mpCost: 10, target: "all_enemies", hit: 0.75, weight: 1, price: 14,
    effects: [{ kind: "damage", amount: 15, element: "fire" }] },
  // ----- Water miracles -----
  { id: "ice",         name: "Ice",             type: "spell", mpCost: 2,  target: "enemy", weight: 3, price: 3,
    effects: [{ kind: "damage", amount: 4, element: "water" }] },
  { id: "waterfall",   name: "Waterfall",       type: "spell", mpCost: 12, target: "enemy", weight: 1, price: 15,
    effects: [{ kind: "damage", amount: 25, element: "water" }] },
  { id: "fog",         name: "Fog",             type: "spell", mpCost: 3,  target: "enemy", element: "water", weight: 3, price: 5,
    effects: [{ kind: "status", status: "fog", turns: 2 }] },
  { id: "avalanche",   name: "Avalanche",       type: "spell", mpCost: 6,  target: "all_enemies", hit: 0.75, weight: 2, price: 8,
    effects: [{ kind: "damage", amount: 8, element: "water" }] },
  { id: "iceage",      name: "Ice Age",         type: "spell", mpCost: 30, target: "all_enemies", hit: 0.75, weight: 1, price: 30,
    effects: [{ kind: "damage", amount: 30, element: "water" }] },
  // ----- Wood miracles -----
  { id: "greattree",   name: "Great Tree",      type: "spell", mpCost: 3,  target: "enemy", weight: 3, price: 5,
    effects: [{ kind: "damage", amount: 6, element: "wood" }] },
  { id: "dreamspell",  name: "Dream",           type: "spell", mpCost: 6,  target: "enemy", element: "wood", weight: 2, price: 7,
    effects: [{ kind: "status", status: "dream", turns: 3 }] },
  // ----- Earth miracles -----
  { id: "rock",        name: "Rock",            type: "spell", mpCost: 4,  target: "enemy", weight: 3, price: 6,
    effects: [{ kind: "damage", amount: 8, element: "earth" }] },
  { id: "mudslide",    name: "Mudslide",        type: "spell", mpCost: 6,  target: "all_enemies", hit: 0.5, weight: 2, price: 8,
    effects: [{ kind: "damage", amount: 12, element: "earth" }] },
  // ----- Light miracles -----
  { id: "absorb",      name: "Absorb",          type: "spell", mpCost: 10, target: "enemy", weight: 1, price: 12,
    effects: [{ kind: "drain", amount: 10, element: "light" }], desc: "10 damage, and you heal by the damage dealt." },
  { id: "meteor",      name: "Meteor",          type: "spell", mpCost: 7,  boost: 10, element: "light", weight: 1, price: 9,
    desc: "+10 ATK to a weapon attack. It takes on the weapon's element." },
  { id: "flashspell",  name: "Flash",           type: "spell", mpCost: 3,  target: "all_enemies", hit: 0.25, element: "light", weight: 3, price: 5,
    effects: [{ kind: "status", status: "flash", turns: 3 }], desc: "25% chance per enemy: they get ⚡ Flash, until cured." },
  { id: "lightning",   name: "Lightning",       type: "spell", mpCost: 4,  target: "all_enemies", hit: 0.25, weight: 3, price: 6,
    effects: [{ kind: "damage", amount: 10, element: "light" }] },
  // ----- Dark miracles -----
  { id: "darkness",    name: "Darkness",        type: "spell", mpCost: 5,  target: "enemy", weight: 2, price: 8,
    effects: [{ kind: "damage", amount: 5, element: "dark" }] },
  { id: "darkcloudspell", name: "Dark Cloud",   type: "spell", mpCost: 5,  target: "enemy", element: "dark", weight: 2, price: 6,
    effects: [{ kind: "status", status: "darkcloud", turns: 3 }] },

  // ----- Items -----
  { id: "bomba",     name: "BOMBA",         type: "item", target: "random_enemy", explodeChance: 0.01, explodeDamage: 1000,
    weight: 1, price: 5, art: "💣", effects: [{ kind: "passCard" }], noDiscard: true,
    desc: "In your hand: 1% chance each turn to explode for 1000 damage. Can't be discarded, and can't be handed back to whoever gave it to you for 5 turns.",
    shortDesc: "Give to a random enemy. 1% a turn to explode for 1000. Can't discard or pass back for 5 turns." },
  { id: "godkiller", name: "Godkiller",     type: "item", target: "enemy", needsGuardian: true, weight: 1, price: 20, art: "🗡️",
    effects: [{ kind: "slayGuardian" }, { kind: "selfDamage", amount: 10, reason: "the Godkiller" }] },
  { id: "spiritbell", name: "Spirit Bell",   type: "item", target: "self", selfOnly: true, weight: 2, price: 8, art: "🔔",
    effects: [{ kind: "summon", guardian: "random" }] },
  { id: "exchange",  name: "Exchange",       type: "item", target: "self", selfOnly: true, weight: 2, price: 5, art: "⚖️",
    effects: [{ kind: "exchange" }] },
  { id: "sell",      name: "Sell",           type: "item", target: "enemy", weight: 2, price: 5, art: "🏷️",
    effects: [{ kind: "sell" }] },
  { id: "buy",       name: "Buy",            type: "item", target: "enemy", weight: 2, price: 5, art: "🛍️",
    effects: [{ kind: "buy" }] },
  // HP / MP restoratives: 5 / 10 / 15 for $1 / $2 / $3
  { id: "honeydrop",     name: "Honey Drop",      type: "item", target: "self",  weight: 4,  price: 1,
    effects: [{ kind: "heal", amount: 5 }] },
  { id: "berrysyrup",     name: "Berry Syrup",      type: "item", target: "self",  weight: 3,  price: 3,
    effects: [{ kind: "heal", amount: 10 }] },
  { id: "rosehipbrew",  name: "Rosehip Brew",   type: "item", target: "self",  weight: 2,  price: 5,
    effects: [{ kind: "heal", amount: 15 }] },
  { id: "starlightdew", name: "Starlight Dew", type: "item", target: "self",  weight: 1,  price: 20,
    effects: [{ kind: "heal", amount: 20 }] },
  { id: "bluebell",    name: "Bluebell",    type: "item", target: "self",  weight: 4,  price: 1,
    effects: [{ kind: "mp", amount: 5 }] },
  { id: "moonlily",    name: "Moon Lily",    type: "item", target: "self",  weight: 3,  price: 3,
    effects: [{ kind: "mp", amount: 10 }] },
  { id: "lavendersmoke", name: "Lavender Smoke", type: "item", target: "self",  weight: 2,  price: 5,
    effects: [{ kind: "mp", amount: 15 }] },
  { id: "ghostcap",     name: "Ghostcap Mushroom",     type: "item", target: "self",  weight: 1,  price: 20,
    effects: [{ kind: "mp", amount: 20 }, { kind: "disease", stage: "heaven" }], desc: "Restores 20 MP, but gives you 😇 Heaven disease." },
  { id: "coinflipvial",   name: "Coin-Flip Vial",   type: "item", target: "any",   weight: 2,  price: 1,
    effects: [{ kind: "gamble", heal: 10, damage: 10 }], desc: "Use on any player: 50% heals 10 HP, 50% deals 10 damage." },
  { id: "brutedust",    name: "Brute Dust",    type: "item", addon: true, power: 10, weight: 1,  price: 15,
    desc: "Add it to a weapon attack: +10 ATK." },
  { id: "wishingdoll",    name: "Wishing Doll",    type: "item", freeCast: true, weight: 1,  price: 5,
    desc: "Cast a miracle you don't have the MP for, for free (uses up the doll)." },
  { id: "butterfingercharm",  name: "Butterfinger Charm", type: "item", target: "enemy", weight: 1,  price: 10,
    effects: [{ kind: "discardRandom", amount: 3 }], desc: "The target drops 3 random cards from their hand." },
  { id: "forgettingsalt",    name: "Forgetting Salt",    type: "item", target: "enemy", weight: 1,  price: 10,
    effects: [{ kind: "forget", amount: 2 }], desc: "The target forgets 2 random learned miracles." },
  { id: "cursedbone",   name: "Cursed Bone",  type: "item", target: "self",  weight: 2,  price: 3,
    effects: [{ kind: "fate" }], desc: "A random supernatural event befalls you (a demon may appear)." },
  // Placeholder names: the user will rename these two.
  { id: "lifesavercharm", name: "Lifesaver Charm", type: "item", saveAt: 10, noDiscard: true, weight: 1, price: 10,
    desc: "While held: when your HP would hit 0, it's used up and you're left on 10 HP. Can't be discarded." },
  { id: "stonemortar",    name: "Stone Mortar",    type: "item", mortarFor: "dangerouspestle", noDiscard: true, weight: 1, price: 1,
    desc: "While held: whenever anyone uses the Dangerous Pestle, you take 99 damage. Can't be discarded." },
  { id: "potion",    name: "Health Potion",  type: "item", target: "self",  weight: 4, price: 5,
    effects: [{ kind: "heal", amount: 8 }] },
  { id: "crystal",   name: "Mana Crystal",   type: "item", target: "self",  weight: 4,  price: 5,
    effects: [{ kind: "mp", amount: 6 }] },
  { id: "pouch",     name: "Coin Pouch",     type: "item", target: "self",  weight: 2,  price: 3,
    effects: [{ kind: "gold", amount: 10 }] },
  { id: "gloves",    name: "Thief's Gloves", type: "item", target: "enemy", weight: 2,  price: 4,
    effects: [{ kind: "steal_gold", amount: 8 }] },
  { id: "hook",      name: "Grapple Hook",   type: "item", target: "enemy", weight: 2,  price: 6,
    effects: [{ kind: "steal_card", amount: 1 }], desc: "Grab it at random!" },
  { id: "scroll",    name: "Scroll of Insight", type: "item", target: "self", weight: 2, price: 5,
    effects: [{ kind: "draw", amount: 3 }] },
  { id: "smileshell", name: "Smile Shell",    type: "item", target: "self",  weight: 2,  price: 5,
    effects: [{ kind: "cure", cures: ["fog", "flash", "cold", "fever"] }] },
  { id: "heartshell", name: "Heart Shell",    type: "item", target: "self",  weight: 1,  price: 15,
    effects: [{ kind: "cure", cures: "all" }] },
  { id: "antidote",  name: "Antidote",       type: "item", target: "self",  weight: 2,  price: 3,
    effects: [{ kind: "cleanse", status: "poison" }], desc: "Cure poison." },
];
// Taken out of the game for now (kept here to bring back later): the poison cards.
const DISABLED_CARDS = ["fang", "plague", "antidote"];
window.CARDS = window.CARDS.filter((c) => !DISABLED_CARDS.includes(c.id));
