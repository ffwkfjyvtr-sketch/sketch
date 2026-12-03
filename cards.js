// =====================================================================
//  SKETCH — GAME DATA
//  Everything in this file is meant to be edited. Add cards, tweak
//  numbers, invent new effects and statuses. Reload the page to play.
// =====================================================================

// ---------- General settings ----------
window.GAME_CONFIG = {
  startHP: 40,
  maxHP: 99,
  startMP: 8,
  maxMP: 30,
  mpRegen: 1,            // MP gained at the start of each of your turns
  startGold: 10,
  startHand: 7,          // cards dealt at the start
  drawPerUsedCard: 1,    // base rule: every card you use (incl. combo add-ons and armor) is replaced
  drawPerTurn: 0,        // optional extra cards at the start of each turn (0 = off)
  maxHand: 10,
  merchantChance: 0.18,  // chance a merchant visits at the start of a turn
  merchantOffers: 3,
  aiDelay: 700,          // ms the AI "thinks"
  fxDelay: 900,          // ms a played card stays in focus before it resolves
  blockShowTime: 2200,   // ms the battlefield stays up after someone blocks with armor
  hitShowTime: 900,      // ms it stays up after an unblocked hit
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
//                 goes to 0. Dark armor can't stop that: the target dies anyway.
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
  poison: { icon: "☠️", label: "Poison", onTurnStart: (p, api) => api.dealDamage(p, 2, null, "poison") },
  regen:  { icon: "💚", label: "Regen",  onTurnStart: (p, api) => api.heal(p, 3) },
  freeze: { icon: "❄️", label: "Frozen", skipTurn: true },
  curse:  { icon: "🕯️", label: "Cursed", blocksSpells: true },
  fog:    { icon: "🌫️", label: "Fog",    misdirect: true },   // your single-target cards hit a random player
};

// ---------- Effects used by spells and items ----------
// Signature: (api, user, target, effect) — may be async.
// Add a new kind here, then use it in a card's `effects` list.
window.EFFECTS = {
  damage:     (api, u, t, e) => api.attack(u, t, e.amount, e.element || "none", { magic: true }),
  drain:      async (api, u, t, e) => { const dealt = await api.attack(u, t, e.amount, e.element || "dark", { magic: true }); api.heal(u, dealt); },
  heal:       (api, u, t, e) => api.heal(t, e.amount),
  mp:         (api, u, t, e) => api.gainMP(t, e.amount),
  gold:       (api, u, t, e) => api.gainGold(t, e.amount),
  draw:       (api, u, t, e) => api.draw(t, e.amount),
  status:     (api, u, t, e) => api.addStatus(t, e.status, e.turns),
  cleanse:    (api, u, t, e) => api.cleanse(t, e.status), // no e.status = remove all
  steal_gold: (api, u, t, e) => { const g = Math.min(t.gold, e.amount); t.gold -= g; u.gold += g; api.log(`${u.name} steals ${g} gold from ${t.name}.`); },
  steal_card: (api, u, t, e) => {
    for (let i = 0; i < (e.amount || 1) && t.hand.length; i++) {
      const c = t.hand.splice(Math.floor(Math.random() * t.hand.length), 1)[0];
      u.hand.push(c);
      api.log(`${u.name} snatches a card from ${t.name}.`);
    }
  },
};

// ---------- Cards ----------
// Common fields: id, name, type (weapon|armor|spell|item), weight (draw
// frequency, default 10), price (merchant cost), desc (optional).
//
// Optional on any card: art (an emoji or short text shown on the card).
//
// weapon: power, element, target ("enemy" | "all_enemies"),
//         pierce (ignores armor), onHit {status, turns, chance},
//         addon (can be stacked onto another weapon attack: powers add up,
//                elements combine as described under Elements above)
// armor:  defense, element, magic (can also block spells),
//         reflect (bounces the whole attack back at the attacker)
// spell:  mpCost, target ("enemy" | "self" | "all_enemies" | "any"), effects[]
// item:   target, effects[]
window.CARDS = [
  // ----- Weapons -----
  { id: "dagger",    name: "Rusty Dagger",   type: "weapon", power: 3, element: "none",  weight: 14, price: 3, addon: true, art: "🗡️" },
  { id: "whetstone", name: "Whetstone",      type: "weapon", power: 2, element: "none",  weight: 8,  price: 3, addon: true, art: "🔪" },
  { id: "emberoil",  name: "Ember Oil",      type: "weapon", power: 1, element: "fire",  weight: 5,  price: 4, addon: true, art: "🔥" },
  { id: "frostoil",  name: "Frost Oil",      type: "weapon", power: 1, element: "water", weight: 5,  price: 4, addon: true, art: "💧" },
  { id: "sword",     name: "Iron Sword",     type: "weapon", power: 5, element: "none",  weight: 12, price: 5 },
  { id: "axe",       name: "War Axe",        type: "weapon", power: 8, element: "none",  weight: 6,  price: 9 },
  { id: "flame",     name: "Flame Brand",    type: "weapon", power: 6, element: "fire",  weight: 7,  price: 7 },
  { id: "frost",     name: "Frost Spear",    type: "weapon", power: 5, element: "water", weight: 7,  price: 7,
    onHit: { status: "freeze", turns: 1, chance: 0.3 }, desc: "30% chance to freeze on hit." },
  { id: "maul",      name: "Stone Maul",     type: "weapon", power: 7, element: "earth", weight: 6,  price: 8 },
  { id: "bow",       name: "Yew Longbow",    type: "weapon", power: 5, element: "wood",  weight: 7,  price: 6 },
  { id: "fang",      name: "Venom Fang",     type: "weapon", power: 3, element: "dark",  weight: 3,  price: 6,
    onHit: { status: "poison", turns: 3, chance: 1 }, desc: "Poisons on hit (3 turns)." },
  { id: "ghost",     name: "Ghost Blade",    type: "weapon", power: 4, element: "none",  weight: 4,  price: 9,
    pierce: true, desc: "Passes through armor." },
  { id: "chakram",   name: "Twin Chakram",   type: "weapon", power: 3, element: "none",  weight: 4,  price: 8,
    target: "all_enemies", desc: "Hits every enemy." },
  { id: "sunlance",  name: "Sunlance",       type: "weapon", power: 10, element: "light", weight: 3, price: 14 },

  // ----- Armor -----
  { id: "buckler",   name: "Wooden Shield",  type: "armor", defense: 3, element: "none",  weight: 14, price: 3 },
  { id: "vest",      name: "Leather Vest",   type: "armor", defense: 2, element: "none",  weight: 12, price: 2 },
  { id: "plate",     name: "Iron Plate",     type: "armor", defense: 6, element: "none",  weight: 6,  price: 8 },
  { id: "tower",     name: "Tower Shield",   type: "armor", defense: 9, element: "none",  weight: 2,  price: 12 },
  { id: "cloak_f",   name: "Salamander Cloak", type: "armor", defense: 3, element: "fire",  weight: 5, price: 5 },
  { id: "cloak_w",   name: "Tide Buckler",   type: "armor", defense: 3, element: "water", weight: 5, price: 5 },
  { id: "cloak_e",   name: "Rootguard",      type: "armor", defense: 3, element: "earth", weight: 5, price: 5 },
  { id: "cloak_a",   name: "Barkskin Mantle", type: "armor", defense: 3, element: "wood",  weight: 5, price: 5 },
  { id: "rune",      name: "Rune Ward",      type: "armor", defense: 5, element: "none",  weight: 5, price: 8,
    magic: true, desc: "Also blocks spells." },
  { id: "mirror",    name: "Mirror Charm",   type: "armor", defense: 0, element: "light", weight: 3, price: 10, magic: true, reflect: true, art: "💠" },
  { id: "veil",      name: "Shadow Veil",    type: "armor", defense: 4, element: "dark",  weight: 4, price: 7, magic: true },

  // ----- Spells -----
  { id: "firebolt",  name: "Firebolt",       type: "spell", mpCost: 2, target: "enemy",       weight: 8, price: 6,
    effects: [{ kind: "damage", amount: 7, element: "fire" }] },
  { id: "iceshard",  name: "Ice Shard",      type: "spell", mpCost: 3, target: "enemy",       weight: 6, price: 6,
    effects: [{ kind: "damage", amount: 4, element: "water" }, { kind: "status", status: "freeze", turns: 1 }] },
  { id: "thunder",   name: "Thunderclap",    type: "spell", mpCost: 4, target: "all_enemies", weight: 4, price: 9,
    effects: [{ kind: "damage", amount: 5, element: "none" }] },
  { id: "leech",     name: "Life Leech",     type: "spell", mpCost: 3, target: "enemy",       weight: 5, price: 7,
    effects: [{ kind: "drain", amount: 5, element: "dark" }] },
  { id: "plague",    name: "Plague",         type: "spell", mpCost: 3, target: "enemy",       weight: 4, price: 6,
    effects: [{ kind: "status", status: "poison", turns: 4 }] },
  { id: "hex",       name: "Hex",            type: "spell", mpCost: 2, target: "enemy",       weight: 4, price: 5,
    effects: [{ kind: "status", status: "curse", turns: 3 }] },
  { id: "nova",      name: "Holy Nova",      type: "spell", mpCost: 6, target: "all_enemies", weight: 2, price: 14,
    effects: [{ kind: "damage", amount: 10, element: "light" }] },
  { id: "mist",      name: "Mist",           type: "spell", mpCost: 2, target: "enemy",       weight: 4, price: 5,
    effects: [{ kind: "status", status: "fog", turns: 2 }] },
  { id: "mend",      name: "Mend",          type: "spell", mpCost: 2, target: "self",        weight: 8, price: 5,
    effects: [{ kind: "heal", amount: 10 }] },
  { id: "rejuv",     name: "Rejuvenate",     type: "spell", mpCost: 3, target: "self",        weight: 4, price: 6,
    effects: [{ kind: "status", status: "regen", turns: 4 }] },
  { id: "purify",    name: "Purify",         type: "spell", mpCost: 1, target: "self",        weight: 4, price: 4,
    effects: [{ kind: "cleanse" }], desc: "Remove all statuses." },

  // ----- Items -----
  { id: "potion",    name: "Health Potion",  type: "item", target: "self",  weight: 10, price: 5,
    effects: [{ kind: "heal", amount: 8 }] },
  { id: "elixir",    name: "Elixir",         type: "item", target: "self",  weight: 3,  price: 12,
    effects: [{ kind: "heal", amount: 20 }, { kind: "mp", amount: 5 }] },
  { id: "crystal",   name: "Mana Crystal",   type: "item", target: "self",  weight: 7,  price: 5,
    effects: [{ kind: "mp", amount: 6 }] },
  { id: "pouch",     name: "Coin Pouch",     type: "item", target: "self",  weight: 7,  price: 0,
    effects: [{ kind: "gold", amount: 10 }] },
  { id: "gloves",    name: "Thief's Gloves", type: "item", target: "enemy", weight: 4,  price: 4,
    effects: [{ kind: "steal_gold", amount: 8 }] },
  { id: "hook",      name: "Grapple Hook",   type: "item", target: "enemy", weight: 3,  price: 6,
    effects: [{ kind: "steal_card", amount: 1 }], desc: "Grab it at random!" },
  { id: "scroll",    name: "Scroll of Insight", type: "item", target: "self", weight: 5, price: 5,
    effects: [{ kind: "draw", amount: 3 }] },
  { id: "antidote",  name: "Antidote",       type: "item", target: "self",  weight: 5,  price: 3,
    effects: [{ kind: "cleanse", status: "poison" }], desc: "Cure poison." },
];
