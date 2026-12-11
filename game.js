// =====================================================================
//  SKETCH — ENGINE + ONLINE PLAY
//  The host's browser runs the game. Friends connect peer-to-peer with a
//  room code; they send their choices and receive the game state.
//  Content lives in cards.js.
// =====================================================================
(() => {
  const C = window.GAME_CONFIG;
  const CARDS = window.CARDS;
  const ELEMENTS = window.ELEMENTS;
  const STATUSES = window.STATUSES;
  const EFFECTS = window.EFFECTS;
  const DISEASES = window.DISEASES || {};
  const GUARDIANS = window.GUARDIANS || {};
  const DEMONS = window.DEMONS || [];

  const ROOM_PREFIX = "sketch-v1-";
  // This copy's version (version.js); players on different versions can't play together.
  const VERSION = window.SKETCH_VERSION || "dev";
  // How two browsers find a way to each other: public address lookups (STUN), plus any
  // relay servers (TURN) from cards.js for networks that can't connect directly.
  const PEER_OPTS = { config: { iceServers: [
    { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] },
    { urls: "stun:stun.cloudflare.com:3478" },
    ...(C.turnServers || []),
  ] } };
  const MAX_PLAYERS = 8;
  const COLORS = ["#0284c7", "#dc2626", "#16a34a", "#ca8a04", "#7c3aed", "#db2777", "#ea580c", "#0d9488"];
  const BOT_NAMES = C.players.filter((p) => !p.human).map((p) => p.name).concat(["Vex", "Mira", "Tok", "Ash", "Juno", "Kael"]);

  const $ = (s) => document.querySelector(s);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const cleanName = (n) => String(n || "").replace(/[<>&"'`]/g, "").trim().slice(0, 16);
  const TYPE_ICON = { weapon: "⚔️", armor: "🛡️", spell: "🔮", item: "🧪" };

  // =================================================================
  //  Shared rule helpers (work on full players and on snapshots)
  // =================================================================
  // A miracle only hits every enemy if it has a hit chance (hit: 0..1); without one it hits a single enemy.
  const cardTarget = (c) => (c.type === "spell" && c.target === "all_enemies" && c.hit == null ? "enemy"
    : c.target || (c.type === "weapon" ? "enemy" : "self"));
  const sameTeam = (a, b) => a.id === b.id || (a.team != null && a.team === b.team);
  const hasStatusFlag = (p, flag) => Object.keys(p.status || {}).some((k) => STATUSES[k]?.[flag]);
  const needsChosenTarget = (c) => ["enemy", "any"].includes(cardTarget(c));
  // "self" buffs go to you by default but may be handed to a teammate instead.
  const allowsChosenTarget = (c) => needsChosenTarget(c) || cardTarget(c) === "self";
  // ---- Miracles (spell cards): learned when cast, re-castable from the learned list ----
  const isMiracle = (c) => c.type === "spell";
  // Armor, or a weapon that can also block (it has a defense value, like Spiked Belt).
  const blocks = (c) => c.type === "armor" || (c.type === "weapon" && c.defense > 0);
  // Cards that turn an attack around instead of blocking it (Ricochet Sword, Moonlight Axe, Sky Harpoon).
  // Angel Knife (blockVs) fully stops a miracle; it skips the stacking check the same way.
  const turnsAttack = (c) => c.reflectVs != null || !!c.bounceVs || !!c.blockVs || !!c.reflect;
  // Rings: stackable defense items. They add to any defense (no element rules) and only do
  // something if you still take damage (Neptune Ring: +MP for the damage taken).
  const isRing = (c) => !!c.ring;
  // Does this card send the attack back? reflectVs "miracle" only does so against miracles (Sky Boots, Moonlight Axe).
  const reflectsVs = (c, magic) => !!c.reflect || (c.reflectVs === "miracle" ? !!magic : c.reflectVs != null);
  const isGuard = (c) => isMiracle(c) && !!c.guard;   // defensive: used when you're attacked
  const isBoost = (c) => isMiracle(c) && (c.boost > 0 || c.boostMult > 1 || !!c.makeArea); // weapon boost: added to a weapon combo
  // Aura / Mirage only work on a single-target weapon.
  const boostFits = (b, weapon) => !(b.boostMult || b.makeArea) || cardTarget(weapon) === "enemy";
  const cardName = (c) => (isMiracle(c) ? `<${c.name}>` : c.name);
  const mpCost = (list) => list.filter(isMiracle).reduce((s, c) => s + (c.mpCost || 0), 0);
  // A miracle that only gives afflictions (statuses / diseases), like Dream or Plague.
  const isAffliction = (c) => isMiracle(c) && !!c.effects?.length && c.effects.every((e) => e.kind === "status" || e.kind === "disease");
  const afflictionText = (c) => (c.effects || []).map((e) => { const i = e.kind === "disease" ? DISEASES[e.stage || "cold"] : STATUSES[e.status]; return i ? `${i.icon} ${i.label}` : e.status || e.kind; }).join(" + ");
  // Cards without damage (damage goes through the normal defend step) still stop on the
  // target's screen before they work: the target always answers or accepts first.
  const asksFirst = (c) => c.type !== "weapon" && !(c.effects || []).some((e) => e.kind === "damage" || e.kind === "drain");
  const effectText = (c) => (isAffliction(c) ? afflictionText(c) : (c.effects || []).map(describeEffect).join(", ") || c.name);
  const priceOf = (c) => (isMiracle(c) ? 0 : c.price ?? 5); // unlearned miracles trade at 0
  // Does a defensive miracle apply to this attack?
  function guardApplies(g, element, opts) {
    if (opts.pierce) return false;
    const ne = element === "none" || element === "dark";          // Dark is defended like no element
    if (g.vs === "none") return ne;                               // blocks no-attribute (and Dark) attacks
    if (g.vs === "none_weapon") return ne && !opts.magic;         // Wall: no-attribute or Dark, not a miracle
    if (g.vs === "miracle") return !!opts.magic && !opts.reflected; // deflects miracles
    return false;
  }
  // mp = the MP a Magical Stick (mpPower) turns into ATK.
  // Aura (boostMult) multiplies the whole total.
  const comboPower = (main, extras, mp = 0) => [main, ...extras].reduce((s, c) => s + (c.power || 0) + (c.boost || 0) + (c.mpPower ? Math.max(0, mp) * c.mpPower : 0), 0)
    * [main, ...extras].reduce((m, c) => m * (c.boostMult || 1), 1);
  const atkText = (c) => (c.mpPower ? `MP×${c.mpPower}` : `${c.power}`);
  // ---- Element rules (see the Elements notes in cards.js) ----
  const BASIC = ["fire", "water", "wood", "earth"];
  const COUNTER = { fire: "water", water: "fire", wood: "earth", earth: "wood" }; // attack -> armor that blocks it
  // Can armor of element `armor` block an attack of element `atk`?
  function blocksElement(armor = "none", atk = "none") {
    if (armor === "light") return true;                 // Light armor blocks everything
    if (atk === "none" || atk === "dark") return true;  // any armor blocks None and Dark
    if (atk === "light") return false;                  // Light: Light armor only
    return COUNTER[atk] === armor;                      // Fire<-Water, Water<-Fire, Wood<-Earth, Earth<-Wood
  }
  // Element of combined "+" weapons: same is kept, Light + one basic element
  // becomes that element, anything else (incl. Dark + anything) has none.
  function comboElement(main, extras) {
    // An add-on like Ignition Wand turns the whole attack into its element.
    const forced = [main, ...extras].find((c) => c.setsElement);
    if (forced) return forced.setsElement;
    const els = [...new Set([main, ...extras].filter((c) => c.type === "weapon").map((c) => c.element || "none"))];
    if (els.length === 1) return els[0];
    const rest = els.filter((e) => e !== "light");
    if (els.includes("light") && rest.length === 1 && BASIC.includes(rest[0])) return rest[0];
    return "none";
  }
  // Element of stacked armor: Light fits with anything, mixed elements = none.
  function armorStackElement(cards) {
    const els = [...new Set(cards.map((c) => c.element || "none").filter((e) => e !== "light"))];
    if (!els.length) return cards.length ? "light" : "none";
    return els.length === 1 ? els[0] : "none";
  }
  const canStack = (cards, atk) => !cards.length || blocksElement(armorStackElement(cards), atk);
  // Keep armor in the order picked, skipping any piece that would break the stack.
  function validArmor(cards, atk) {
    const out = [];
    for (const c of cards) if (canStack([...out, c], atk)) out.push(c);
    return out;
  }
  // Spirit Staff (freeCast) in hand: a miracle you can't afford can be cast for free, using up the staff.
  const hasFreeCast = (p) => (p.hand || []).some((c) => c.freeCast);
  // Add-ons: weapon add-ons, and items like Power Powder that only add ATK to a weapon attack.
  const isAddon = (c) => !!c.addon && (c.type === "weapon" || c.type === "item");
  // +ATK add-ons can't be added to a %-attack weapon (one with a hit chance).
  const addonFits = (addon, weapon) => isAddon(addon) && weapon?.hit == null;
  // A passed card (BOMBA) can't go straight back to whoever handed it over, for a few turns.
  const PASS_BACK_LOCK = 5;
  const curPlayers = () => (state.running ? state.players : view?.players || []);
  const curTurn = () => (state.running ? state.turnCount : view?.turnCount ?? 0);
  const recentGiver = (c) => (c.passedFrom != null && curTurn() - (c.passedAt ?? -99) < PASS_BACK_LOCK ? c.passedFrom : null);
  const passTargets = (p, c) => curPlayers().filter((x) => x.alive && !sameTeam(p, x) && x.id !== recentGiver(c));
  function canUse(p, c) {
    if (c.type === "armor") return false;
    if ((c.effects || []).some((e) => e.kind === "passCard") && !passTargets(p, c).length) return false; // nobody it may go to yet
    if (c.type === "item" && (c.addon || c.freeCast || c.saveAt || c.mortarFor)) return false; // work alongside something else / while held
    if (c.type === "spell") return !c.guard && !isBoost(c) && (p.mp >= (c.mpCost || 0) || hasFreeCast(p)) && !hasStatusFlag(p, "blocksSpells");
    return true;
  }
  function armorValue(a) { return a.defense || 0; }
  // Weapons (and cards marked noDiscard) can't be discarded or sacrificed.
  const canDiscard = (c) => c.type !== "weapon" && !c.noDiscard;
  // Praying is only allowed when you have no way to attack: no usable card
  // (hand or learned miracle) that can deal damage to an enemy.
  // Only cards that deal damage count as an attack (weapons, damage miracles); afflictions,
  // Sell / Buy, Grapple Hook and the like don't stop you from praying.
  const dealsDamage = (c) => c.type === "weapon" || (c.effects || []).some((e) => e.kind === "damage" || e.kind === "drain");
  function hasAttackOption(p, players = []) {
    return [...(p.hand || []), ...(p.miracles || [])].some((c) =>
      canUse(p, c) && dealsDamage(c) && (["enemy", "all_enemies", "any", "all"].includes(cardTarget(c))) &&
      (!c.needsGuardian || players.some((t) => isValidTarget(p, c, t))));
  }
  function cardElement(c) {
    if (c.element) return c.element;
    const e = (c.effects || []).find((x) => x.element || x.kind === "drain");
    return e ? e.element || "none" : "none";
  }
  // Coloured element badge, e.g. [🔥 Fire].
  function elChip(e = "none") {
    const info = ELEMENTS[e] || ELEMENTS.none;
    return `<span class="el-chip el-${esc(e)}" style="background:${info.color || "#1a1a1a"}">${info.icon ? info.icon + " " : ""}${esc(info.label)}</span>`;
  }
  // What can block an attack of this element.
  function blockHint(e, weapon) {
    if (e === "dark") return "🌑 Blocked like no element (any armor), but if even 1 damage gets through it's a K.O.!";
    if (e === "light") return "Only Light armor blocks it.";
    if (COUNTER[e]) return `Only ${ELEMENTS[COUNTER[e]].label} or Light armor blocks it.`;
    return "Any armor blocks it.";
  }
  function isValidTarget(user, card, t) {
    if (!user || !card || !t || !t.alive) return false;
    if (card.needsGuardian && !t.guardian) return false; // e.g. Godkiller: only someone with a guardian
    const k = cardTarget(card);
    if (k === "enemy") return !sameTeam(user, t);
    if (k === "self") return card.selfOnly ? t.id === user.id : sameTeam(user, t); // yourself (or a teammate)
    return k === "any";
  }
  function describeEffect(e) {
    const ei = e.element && e.element !== "none" ? ` ${ELEMENTS[e.element]?.icon || e.element}` : "";
    switch (e.kind) {
      case "damage": return `Deal ${e.amount}${ei} damage`;
      case "drain": return `Drain ${e.amount}${ei} HP`;
      case "heal": return `Heal ${e.amount}`;
      case "gamble": return `50%: heal ${e.heal}, 50%: ${e.damage} damage`;
      case "mp": return `+${e.amount} MP`;
      case "gold": return `+${e.amount} gold`;
      case "loseGold": return `Lose ${e.percent ?? 100}% of gold`;
      case "draw": return `Draw ${e.amount}`;
      case "status": return STATUSES[e.status]?.good ? `${STATUSES[e.status].label} (${e.turns})` : `${STATUSES[e.status]?.label || e.status} (until cured)`;
      case "cleanse": return e.status ? `Cure ${STATUSES[e.status]?.label || e.status}` : "Cleanse all";
      case "disease": return `Infect: ${DISEASES[e.stage || "cold"]?.label || e.stage}`;
      case "exchange": return "Move points between your HP, MP and gold (1:1:1)";
      case "summon": return e.guardian && e.guardian !== "random" ? `Summon ${GUARDIANS[e.guardian]?.name || e.guardian}` : "Summon a random guardian";
      case "fine": return `Fine ${e.amount} gold`;
      case "slayGuardian": return "Kill their guardian";
      case "passCard": return "Give it to a random enemy";
      case "cure": return e.cures === "all" ? "Cures all afflictions" : `Cures ${(e.cures || []).map((n) => (STATUSES[n] || DISEASES[n])?.label || n).join(", ")}`;
      case "selfDamage": return `You take ${e.amount} damage`;
      case "sell": return "Sell them one of your cards: they must pay its price";
      case "buy": return "See a random card in their hand and choose to buy it";
      case "steal_gold": return `Steal ${e.amount} gold`;
      case "steal_card": return `Steal ${e.amount || 1} card`;
      default: return e.kind;
    }
  }

  // =================================================================
  //  Network state
  // =================================================================
  const net = {
    role: null,        // "host" | "client"
    peer: null,
    hostConn: null,    // client → host connection
    myId: null,
    code: null,
    pending: new Map(),// host: request id → { res, conn, req, player }
    seq: 0,
    lobbyPlayers: [],  // client's copy of the lobby
  };
  let lobby = [];      // host: { id, name, color, team, kind: host|remote|ai, conn }
  let nextId = 1;
  let view = null;     // the snapshot this browser renders
  const ui = { req: null, done: null, mode: "idle", selected: null, combo: [], target: null, defend: null, discard: new Set() };

  // =================================================================
  //  HOST: game state & engine
  // =================================================================
  const state = { players: [], turn: 0, round: 1, over: false, current: null, running: false, gameId: 0, apocalypse: false, retiredGuardians: new Set(), turnCount: 0, apocalypseAt: 0, demonQueue: [], deathQueue: [] };
  // Host's lobby settings (sent to everyone in the lobby).
  const settings = { apocalypseTurn: C.apocalypseTurn ?? 0 };
  let uid = 0;

  // Weighted random pick from a list of cards.
  function weighted(list) {
    const total = list.reduce((s, c) => s + (c.weight ?? 10), 0);
    let r = Math.random() * total;
    for (const c of list) { r -= c.weight ?? 10; if (r <= 0) return c; }
    return list[0];
  }
  function drawCard() { return { ...weighted(CARDS), uid: ++uid }; }

  // ---- The Apocalypse (sudden death) ----
  // Starts on the turn the host picked in the lobby. From then on every card a
  // player receives may be a demon instead, and Discard becomes Sacrifice.
  function startApocalypse() {
    if (state.apocalypse) return;
    state.apocalypse = true;
    log("☄️ The Apocalypse begins! Every card you receive might be a demon. Discard becomes Sacrifice.", "big");
    sync();
  }
  // Roll for a demon: each demon has its own chance (in %), e.g. 7 + 5 + 3 + 5 + 5 = 25% in total.
  function rollDemon() {
    let r = Math.random() * 100;
    for (const d of DEMONS) { r -= d.chance || 0; if (r < 0) return d; }
    return null;
  }
  // A demon takes effect at once. Nothing can block or prevent it.
  // Demons are queued when a card is received, then played out one at a time
  // at the next safe moment so players can see what's happening.
  async function flushDemons() {
    while (state.deathQueue.length) {
      const { p, card, killer } = state.deathQueue.shift();
      if (!state.over) await lastShot(p, card, killer);
    }
    while (state.demonQueue.length) {
      const { p, d } = state.demonQueue.shift();
      if (!p.alive || state.over) continue;
      await resolveDemon(p, d);
      if (p.alive) give(p, 1); // then another card (which can be a demon too)
      sync();
    }
  }
  // A %-attack rolls against one target: shown on the battlefield (HIT!/MISS!) with a hit or whiff sound.
  // Returns true if it lands. Dark Cloud (sureHit) always lands.
  async function rollHit(t, chance) {
    const lands = chance == null || hasStatusFlag(t, "sureHit") || Math.random() < chance;
    if (chance == null) return true;
    fx("roll", { target: t.id, hit: lands });
    if (!lands) log(`${nm(t)} avoids it.`);
    await sleep(lands ? 450 : 800); // let everyone see the roll before moving on
    return lands;
  }
  // A dead player's last-shot weapon fires at their killer (or a random enemy if that's not possible).
  async function lastShot(p, card, killer) {
    const enemies = enemiesOf(p);
    const t = killer && killer !== p && killer.alive && !sameTeam(p, killer) ? killer : enemies.length ? pick(enemies) : null;
    if (!t) return;
    const { power, hit } = card.lastShot;
    log(`🏹 ${nm(p)} fires ${esc(cardName(card))} with their last breath!`, "big");
    fx("play", { player: p.id, targets: [t.id], cards: [strip(card)], power, element: card.element || "none", sound: "dying_attack" });
    sync();
    await sleep(C.fxDelay ?? 900);
    if (!(await rollHit(t, hit))) return;
    await attack(p, t, power, card.element || "none", { weapon: true, cards: [strip(card)] });
  }
  async function resolveDemon(p, d) {
    fx("demon", { target: p.id, demon: d.id }); // 1. it appears on the battlefield and laughs
    log(`${d.icon} A ${esc(d.name)} appears before ${nm(p)}!`, "big");
    sync();
    await sleep(C.demonRevealTime ?? 1700);       // 2. let everyone see it
    fx("status", { target: p.id, icon: d.icon });  // 3. then it strikes
    if (d.damage) dealDamage(p, d.damage, null, d.name);
    if (d.destroy && p.alive) {
      if (p.hand.length || p.miracles.length) sound("item_remove_or_random_target_through_fog");
      const pool = [...p.hand.map((c) => ({ c, learned: false })), ...p.miracles.map((c) => ({ c, learned: true }))];
      const gone = [];
      for (let i = 0; i < d.destroy && pool.length; i++) {
        const { c, learned } = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
        if (learned) p.miracles = p.miracles.filter((m) => m.uid !== c.uid); else removeCard(p, c);
        gone.push(esc(cardName(c)));
      }
      log(gone.length ? `${nm(p)} loses ${gone.join(" and ")}!` : `${nm(p)} has nothing to lose.`);
    }
    if (d.boost && p.alive) {
      const k = pick(["hp", "mp", "gold"]);
      const cap = { hp: C.maxHP, mp: C.maxMP, gold: C.maxGold ?? 99 }[k];
      const before = p[k]; p[k] = Math.min(cap, p[k] + d.boost);
      log(`${nm(p)} gains ${p[k] - before} ${{ hp: "HP", mp: "MP", gold: "gold" }[k]}.`);
    }
    sync();
    await sleep(C.demonAfterTime ?? 900);
  }
  // A card is given to a player. Dream: 50% chance it looks like a different
  // card (it still works as itself).
  function receive(p, c) {
    // Apocalypse: the card may be a demon instead. It takes effect, then you
    // receive another card (rolled again, so demons can chain).
    if (state.apocalypse && p.alive) {
      const d = rollDemon();
      if (d) { state.demonQueue.push({ p, d }); return; } // played out by flushDemons()
    }
    // Hand limit: a full hand can't take more (the card is discarded).
    if (p.hand.length >= C.maxHand) { log(`${nm(p)}'s hand is full, so ${esc(cardName(c))} is discarded.`); return; }
    delete c.disguise; delete c.dreamt; delete c.passedFrom; delete c.passedAt;
    if (hasStatusFlag(p, "dream")) {
      c.dreamt = true; // given while dreaming: shown in a haze, it may or may not be what it looks like
      if (Math.random() < 0.5) {
        // The disguise is always a card of the same kind: one that could be played in exactly the
        // same situations, so playing it never gives the trick away until the battlefield reveals it.
        const kind = playKind(c);
        const other = CARDS.filter((x) => x.id !== c.id && !x.demon && playKind(x) === kind);
        if (other.length) c.disguise = { ...pick(other) };
      }
    }
    p.hand.push(c);
  }
  // What situations a card can be played in. Two cards with the same kind are interchangeable for Dream.
  function playKind(c) {
    const yes = (v) => (v ? 1 : 0);
    if (c.type === "weapon") return ["weapon", isAddon(c) ? "addon" : "main", cardTarget(c), yes(c.needsGuardian),
      blocks(c) ? `def:${c.element || "none"}:${yes(c.magic)}` : "", turnsAttack(c) ? `turn:${c.reflectVs ?? ""}:${c.bounceVs ?? ""}:${c.blockVs ?? ""}` : ""].join("|");
    if (c.type === "armor") return ["armor", c.element || "none", yes(c.magic), yes(isRing(c)), yes(c.neutralize), yes(c.reflect),
      `${c.reflectVs ?? ""}:${c.bounceVs ?? ""}:${c.blockVs ?? ""}`].join("|");
    if (c.type === "spell") {
      if (c.guard) return ["spell", "guard", c.guard.vs, c.mpCost || 0].join("|");
      if (isBoost(c)) return ["spell", "boost", yes(c.boostMult || c.makeArea), c.mpCost || 0].join("|");
      return ["spell", "cast", cardTarget(c), c.mpCost || 0].join("|");
    }
    return [c.type, cardTarget(c), yes(c.addon), yes(c.freeCast), yes(c.saveAt), yes(c.mortarFor), yes(c.needsGuardian),
      yes((c.effects || []).some((e) => e.kind === "passCard"))].join("|");
  }
  function give(p, n) {
    for (let i = 0; i < n && p.hand.length < C.maxHand; i++) {
      const c = drawCard();
      receive(p, c);
    }
  }
  // Base draw rule: for every card used, draw a new one.
  function replaceUsed(p, n) { if (p.alive && n > 0) give(p, n * (C.drawPerUsedCard ?? 1)); }
  function removeCard(p, card) { const i = p.hand.findIndex((c) => c.uid === card.uid); if (i >= 0) p.hand.splice(i, 1); }
  const inHand = (p, u) => p.hand.find((c) => c.uid === u);
  const findCard = (p, u) => inHand(p, u) || (p.miracles || []).find((c) => c.uid === u); // hand or learned
  // Casting a miracle learns it (max 6; a 7th makes you forget the oldest).
  function learn(p, c) {
    if (!isMiracle(c) || p.miracles.some((m) => m.id === c.id)) return;
    p.miracles.push(c);
    log(`✨ ${nm(p)} learns ${esc(cardName(c))}.`);
    while (p.miracles.length > (C.maxMiracles ?? 6)) {
      const old = p.miracles.shift();
      log(`${nm(p)} forgets ${esc(cardName(old))}.`);
    }
  }
  const enemiesOf = (p) => state.players.filter((x) => x.alive && !sameTeam(p, x));
  const nm = (p) => `<b style="color:${p.color}">${esc(p.name)}</b>`;

  function log(msg, cls = "") {
    appendLog(msg, cls);
    broadcast({ t: "log", html: msg, cls });
  }
  // Visual effect: plays here and on every connected screen.
  function fx(kind, data) {
    playFx(kind, data);
    broadcast({ t: "fx", kind, data });
  }
  // A sound everyone hears (no visual): see SFX.play in sfx.js for the names.
  const sound = (name) => fx("sound", { sound: name });
  const strip = (c) => ({ ...c }); // cards are plain data, safe to send

  function snapshot(forId) {
    return {
      round: state.round, over: state.over, apocalypse: state.apocalypse, turnCount: state.turnCount, apocalypseAt: state.apocalypseAt, current: state.current ? state.current.id : null,
      players: state.players.map((p) => ({
        id: p.id, name: p.name, color: p.color, team: p.team, kind: p.kind,
        hp: p.hp, mp: p.mp, gold: p.gold, status: { ...p.status }, disease: p.disease, guardian: p.guardian, alive: p.alive,
        handCount: p.id === forId ? p.hand.length : null, hand: p.id === forId ? p.hand : null, // others can't see your hand size
        miracleCount: p.miracles.length, miracles: p.miracles, // learned miracles were cast in the open, so everyone sees them
      })),
    };
  }
  function sync() {
    for (const p of state.players) if (p.kind === "remote") send(p.conn, { t: "state", s: snapshot(p.id) });
    view = snapshot(net.myId);
    renderGame();
  }

  // Ask a player for a decision. Bots decide instantly, the host uses the
  // local UI, and remote players get a message and answer back.
  async function ask(p, req) {
    if (p.kind === "ai") {
      if (req.kind === "turn") await sleep(C.aiDelay);
      return aiDecide(p, req);
    }
    sync();
    if (p.kind === "host") return new Promise((res) => showRequest(req, res));
    return new Promise((res) => {
      const id = ++net.seq;
      net.pending.set(id, { res, conn: p.conn, req, player: p });
      send(p.conn, { t: "ask", id, req });
    });
  }

  // ---- Core actions (also exposed to cards.js as `api`) ----
  function dealDamage(t, amount, source, reason = "") {
    if (!t.alive || amount <= 0) return;
    t.hp -= amount;
    fx("damage", { target: t.id, amount });
    log(`${nm(t)} takes <span class="dmg">${amount}</span> damage${reason ? " from " + esc(reason) : ""}.`);
    // Every instance of damage: the owner's guardian may leave.
    if (t.guardian && t.hp > 0 && Math.random() < (C.guardianLeaveChance ?? 0.1)) guardianLeaves(t, "leaves.");
    // A held life-saver card: used up, and you're back on its HP instead of falling.
    const saver = t.hp <= 0 && t.hand.find((c) => c.saveAt);
    if (saver) {
      removeCard(t, saver); t.hp = saver.saveAt;
      fx("heal", { target: t.id, amount: saver.saveAt, sound: "revive" });
      log(`✨ ${esc(cardName(saver))} shatters and saves ${nm(t)}! (${t.hp} HP)`, "big");
    }
    if (t.hp <= 0) kill(t, source);
    sync();
  }
  function kill(t, src) {
    t.hp = 0; t.alive = false; t.status = {}; t.disease = null;
    if (t.guardian) { state.retiredGuardians.add(t.guardian); t.guardian = null; } // gone for the rest of the game
    fx("ko", { target: t.id });
    log(`💀 ${nm(t)} has fallen!`, "big");
    // Last-shot weapons (Fuck You Bow) fire once from beyond the grave, at the next safe moment.
    for (const c of t.hand) if (c.lastShot) state.deathQueue.push({ p: t, card: c, killer: src });
    if (src && src !== t && src.alive && t.gold > 0) {
      log(`${nm(src)} loots ${t.gold} gold.`);
      src.gold += t.gold; t.gold = 0;
    }
    t.hand = [];
  }
  function heal(t, n) {
    if (!t.alive || n <= 0) return;
    const before = t.hp;
    t.hp = Math.min(C.maxHP, t.hp + n);
    fx("heal", { target: t.id, amount: t.hp - before });
    log(`${nm(t)} recovers <span class="heal">${t.hp - before}</span> HP.`);
    sync();
  }
  function gainMP(t, n) { t.mp = Math.min(C.maxMP, t.mp + n); if (n > 0) sound("mp_gain"); log(`${nm(t)} gains ${n} MP.`); }
  function gainGold(t, n) { t.gold = Math.min(C.maxGold ?? 99, t.gold + n); log(`${nm(t)} gains ${n} gold.`); }
  // snd: play this instead of the usual sound (e.g. armor with a downside).
  function addStatus(t, s, turns, snd) {
    if (DISEASES[s]) return infect(t, s, snd); // a disease stage given as a status: use the disease rules
    if (!t.alive || !STATUSES[s] || !(turns > 0)) return;
    // Stacking: getting a status you already have adds its turns (up to 99).
    const had = t.status[s] || 0;
    t.status[s] = Math.min(99, had + turns);
    // Gained during your own turn: it doesn't count down until your next turn.
    if (state.current === t) (t.statusFresh = t.statusFresh || {})[s] = true;
    fx("status", { target: t.id, icon: STATUSES[s].icon, sound: snd || (STATUSES[s].good ? undefined : "debuff_add") });
    log(had ? `${nm(t)}'s ${STATUSES[s].icon} ${STATUSES[s].label} is extended to ${t.status[s]} turns.`
            : `${nm(t)} is afflicted: ${STATUSES[s].icon} ${STATUSES[s].label}.`);
  }
  function cleanse(t, s) {
    if (!s || s === "disease") t.disease = null;
    if (s && s !== "disease") delete t.status[s]; else if (!s) t.status = {};
    sound("debuff_remove");
    log(`${nm(t)} is cleansed.`);
  }
  // Cure specific afflictions: statuses by name, and the disease only if it's at one of the listed stages.
  function cure(t, names = []) {
    if (names === "all") names = [...Object.keys(STATUSES).filter((k) => !STATUSES[k].good), ...Object.keys(DISEASES)];
    const cured = [];
    for (const n of names) {
      if (STATUSES[n] && t.status[n]) { delete t.status[n]; cured.push(`${STATUSES[n].icon} ${STATUSES[n].label}`); }
      if (DISEASES[n] && t.disease === n) { t.disease = null; cured.push(`${DISEASES[n].icon} ${DISEASES[n].label}`); }
    }
    sound(cured.length ? "debuff_remove" : "no_effect");
    log(cured.length ? `${nm(t)} is cured of ${cured.join(", ")}.` : `${nm(t)} had nothing to cure.`);
    sync();
  }
  // Catch a disease. Catching one while already sick makes the current one worse.
  function infect(t, stage = "cold", snd) {
    if (!t.alive || !DISEASES[stage]) return;
    if (t.disease) return worsen(t, snd);
    t.disease = stage;
    fx("status", { target: t.id, icon: DISEASES[stage].icon, sound: snd || "disease_proc" });
    log(`${nm(t)} catches ${DISEASES[stage].icon} ${DISEASES[stage].label}.`);
  }
  // Move the disease to its next stage; worsening the last stage drops HP to 0.
  function worsen(t, snd) {
    const d = DISEASES[t.disease];
    if (!t.alive || !d) return;
    if (!d.next) {
      sound("seizure"); // Heaven worsens: a seizure, and HP drops to 0
      log(`${d.icon} ${nm(t)}'s ${d.label} takes them away...`, "big");
      return dealDamage(t, t.hp, null, d.label);
    }
    t.disease = d.next;
    fx("status", { target: t.id, icon: DISEASES[d.next].icon, sound: snd || "disease_worsen" });
    log(`${nm(t)}'s ${d.label} worsens into ${DISEASES[d.next].icon} ${DISEASES[d.next].label}!`);
  }

  // Result of the most recent attack, after any reflection:
  //   victim = who actually took the hit, source = who dealt it, dealt = damage, reflected = it bounced.
  // Cards use it so their on-hit statuses, drain, etc. follow a reflected attack.
  let lastHit = null;
  async function attack(att, def, power, element, opts = {}) {
    if (!def.alive) { lastHit = { victim: def, source: att, dealt: 0, reflected: !!opts.reflected }; return 0; }
    const elIcon = ELEMENTS[element]?.icon || "";
    log(opts.statusOnly ? `${nm(att)} → ${nm(def)}: ${esc(opts.affliction || "affliction")}`
      : `${nm(att)} → ${nm(def)}: ${power}${elIcon} ${opts.magic ? "magic" : "attack"}${opts.pierce ? " (piercing)" : ""}`);
    let chosen = [];
    const atkCards = (opts.cards || state.playing || []).map(strip);
    // Every attack stops on the defender's screen, even when they have
    // nothing to block with: they block or click "Accept" to take the hit.
    // Holding a Null Ward (neutralize) means any armor might become usable once it strips the element.
    // Rings follow the element rules like armor, but may join a defense against miracles too.
    const canArmor = (c) => blocks(c) && (!opts.magic || c.magic || isRing(c));
    const holdsNull = element !== "none" && def.hand.some((c) => canArmor(c) && c.neutralize);
    // Deflecting weapons (Ricochet Sword) can bounce back a weapon attack of their element.
    const deflects = (c) => (c.reflectVs === "miracle" && opts.magic)          // Moonlight Axe: miracles go back
      || (c.type === "weapon" && c.reflectVs != null && c.reflectVs !== "miracle" && opts.weapon && !opts.magic && (element === c.reflectVs || (c.reflectVs === "none" && element === "dark")))
      || (c.bounceVs === "miracle" && opts.magic) // Sky Harpoon: knock a miracle off at a random player
      || (c.blockVs === "miracle" && opts.magic);  // Angel Knife: stop a miracle completely
    // A card without damage (statusOnly): no armor to block with. Only anti-miracle cards answer a miracle; an item can only be accepted.
    const usable = opts.pierce ? [] : opts.statusOnly ? def.hand.filter(deflects) : def.hand.filter((c) =>
      deflects(c) || (c.reflect && canArmor(c)) || (canArmor(c) && (c.neutralize || holdsNull || blocksElement(c.element, element))));
    // Defensive miracles (from hand or learned) that apply to this attack.
    const guardsAvail = hasStatusFlag(def, "blocksSpells") || opts.inevitable ? [] // inevitable: not even miracles stop it
      : [...def.hand, ...def.miracles].filter((c) => isGuard(c) && guardApplies(c.guard, element, opts) && (!opts.statusOnly || c.guard.vs === "miracle"));
    const ans = await ask(def, {
      kind: "defend", attacker: att.id, power, element, magic: !!opts.magic, pierce: !!opts.pierce, weapon: !!opts.weapon,
      reflected: !!opts.reflected, counter: !!opts.counter, bounced: !!opts.bounced, cards: atkCards, usable: [...usable, ...guardsAvail].map((c) => c.uid),
      oneDefense: hasStatusFlag(def, "oneDefense"),
      guardian: opts.guardian || null, // the attack comes from this guardian of the attacker
      statusOnly: !!opts.statusOnly, affliction: opts.affliction || null, // an affliction miracle: what it gives
      guards: guardsAvail.map((c) => c.uid),
    });
    let picked = [...new Set(Array.isArray(ans?.armor) ? ans.armor : [])];
    if (hasStatusFlag(def, "oneDefense")) picked = picked.slice(0, 1); // Flash: only one card
    const pickedArmorCards = picked.map((u) => usable.find((c) => c.uid === u)).filter(Boolean); // in click order
    if (element !== "none" && pickedArmorCards.some((c) => c.neutralize)) {
      log(`⚪ ${nm(def)} strips the attack's element!`);
      element = "none"; // now any armor blocks it, and a Dark hit loses its instant kill
    }
    // Reflecting / bouncing cards don't need to match the element, so they skip the stacking check.
    const turners = pickedArmorCards.filter(turnsAttack);
    const bouncer = turners.find((c) => c.bounceVs);
    chosen = [...validArmor(pickedArmorCards.filter((c) => !turnsAttack(c)), element), ...turners]; // rings stack by element like armor
    const guards = []; let mpLeft = def.mp;
    for (const u of picked) {
      const g = guardsAvail.find((c) => c.uid === u);
      if (g && mpLeft >= (g.mpCost || 0)) { guards.push(g); mpLeft -= g.mpCost || 0; }
    }
    let block = 0;
    for (const a of chosen) { block += armorValue(a); removeCard(def, a); }
    if (chosen.some((a) => a.blockVs === "miracle") && opts.magic) block = Math.max(block, power); // fully blocked
    for (const g of guards) {
      def.mp -= g.mpCost || 0;
      block += g.guard.defense || 0;
      if (g.guard.stop) block = Math.max(block, power); // Wall: stops it completely
      if (inHand(def, g.uid)) removeCard(def, g);
      learn(def, g);
    }
    const reflects = !opts.reflected && att.alive && (chosen.some((a) => reflectsVs(a, opts.magic)) || guards.some((g) => g.guard.reflect));
    const shown = [...chosen, ...guards];

    // 1. Reveal the defender's cards on the battlefield, one after another.
    fx("defend", { target: def.id, cards: shown.map(strip), amount: block, reflected: reflects, accepted: !!opts.statusOnly });
    sync();
    await sleep(shown.length ? 450 + shown.length * (C.revealStep ?? 380) + 350 : 600);

    // 2. Then the hit lands and the block / damage plays out.
    fx("strike", { from: att.id, to: def.id, icon: ELEMENTS[element]?.icon || (opts.magic ? "✨" : "⚔️") });
    await sleep(450);
    replaceUsed(def, shown.length);
    await flushDemons();
    if (shown.length && !opts.statusOnly) {
      fx("block", { target: def.id, amount: block });
      log(`${nm(def)} blocks ${block} with ${shown.map((a) => esc(cardName(a))).join(", ")}.`);
    }
    const bounceBy = bouncer || guards.find((g) => g.guard.bounce); // Turbulence bounces too
    if (!reflects && bounceBy) {
      // Bounce: the miracle flies off at a random player. Could be anyone, even you or your allies.
      const to = pick(state.players.filter((x) => x.alive));
      fx("bounce", { from: def.id, to: to.id });
      log(`🎯 ${nm(def)} bounces the miracle away... it flies at ${to === def ? "themselves" : nm(to)}!`);
      await sleep(500);
      const dealt = await attack(att, to, power, element, { ...opts, cards: atkCards, bounced: true });
      lastHit = { victim: to, source: att, dealt, reflected: true, blocked: !!lastHit?.blocked }; // the rest of the miracle follows it
      return 0;
    }
    if (reflects) {
      fx("reflect", { from: def.id, to: att.id });
      log(`💠 ${nm(def)} reflects the attack back at ${nm(att)}!`);
      await sleep(500);
      await attack(def, att, power, element, { ...opts, cards: atkCards, reflected: true });
      return 0;
    }
    // An affliction that wasn't reflected or bounced: stopped if they answered it, otherwise it lands.
    if (opts.statusOnly) {
      if (shown.length) { fx("block", { target: def.id, amount: 0 }); log(`${nm(def)} stops it with ${shown.map((a) => esc(cardName(a))).join(", ")}!`); }
      lastHit = { victim: def, source: att, dealt: 0, reflected: !!opts.reflected, blocked: shown.length > 0 };
      sync();
      await sleep(shown.length ? (C.blockShowTime ?? 2200) : 600);
      return 0;
    }
    let dmg = Math.max(0, power - block);
    // Dark attack: any damage at all (or blocking with Dark armor) drops HP to 0.
    if (element === "dark" && (dmg > 0 || chosen.some((a) => a.element === "dark" && !isRing(a))) && def.alive) { // a ring's element is just for looks
      // Darkness falls over the whole screen with an ominous cue, then the blow lands.
      fx("darkko", { target: def.id });
      sync();
      await sleep(C.darkKoTime ?? 1800);
      log(`🌑 Dark strike! ${nm(def)} is struck down.`, "big");
      dmg = Math.max(dmg, def.hp);
    }
    if (dmg === 0) { fx("nodmg", { target: def.id }); log(`${nm(def)} takes no damage!`); }
    dealDamage(def, dmg, att);
    // Armor with a price (Frenzy Mask): wearing it gives you a status or disease.
    for (const a of chosen) if (a.wearerStatus && def.alive) { log(`${esc(cardName(a))} takes its toll on ${nm(def)}.`); addStatus(def, a.wearerStatus, a.wearerTurns || 3, "defense_with_downside"); }
    // Dreaming Hat: the wearer's whole hand is swapped for new cards (dreamt, if they're dreaming).
    if (chosen.some((a) => a.redrawHand) && def.alive) {
      const n = def.hand.length;
      def.hand = [];
      log(`💤 ${nm(def)}'s cards melt away and ${n} new ones appear.`);
      give(def, n);
    }
    // Rings only work if you took damage.
    const counters = [];
    for (const r of chosen.filter(isRing)) {
      if (dmg <= 0 || !def.alive) continue;
      if (r.ring.mpPerDamage) {
        const n = Math.min(dmg * r.ring.mpPerDamage, C.maxMP - def.mp);
        log(`💍 ${esc(cardName(r))} glows: ${nm(def)} gains ${n} MP.`);
        if (n > 0) gainMP(def, n);
      }
      // Mars Ring: strike back at the attacker with the damage you took (it can miss).
      if (r.ring.counter != null && att.alive && att !== def) counters.push(r); // after this hit has been shown
      // Mercury Ring: the attacker gets a status (Fog).
      if (r.ring.attackerStatus && att.alive && att !== def) {
        log(`💍 ${esc(cardName(r))} glows at ${nm(att)}.`);
        addStatus(att, r.ring.attackerStatus, r.ring.turns || 2);
      }
      if (r.ring.goldFromAttacker && att.alive && att !== def) {
        const n = Math.min(dmg * r.ring.goldFromAttacker, att.gold, (C.maxGold ?? 99) - def.gold);
        log(`💍 ${esc(cardName(r))} glows: ${nm(def)} takes ${n} gold from ${nm(att)}.`);
        if (n > 0) { att.gold -= n; def.gold += n; sound("losing_money"); }
      }
    }
    sync();
    lastHit = { victim: def, source: att, dealt: dmg, reflected: !!opts.reflected };
    // Leave the battlefield up so everyone can see what was played and blocked.
    await sleep(shown.length ? (C.blockShowTime ?? 2200) : (C.hitShowTime ?? 900));
    if (counters.length) {
      const hit = lastHit; // the counter-attack mustn't change what the original attack did
      for (const r of counters) {
        if (!att.alive || !def.alive) break;
        log(`💍 ${esc(cardName(r))} flares: ${nm(def)} strikes back!`);
        if (!(await rollHit(att, r.ring.counter >= 1 ? null : r.ring.counter))) continue;
        await attack(def, att, dmg * (r.ring.counterMult || 1), r.element || "none", { weapon: true, counter: true, cards: [strip(r)] });
      }
      lastHit = hit;
    }
    return dmg;
  }

  // ---- Trading cards: Exchange, Sell, Buy ----
  const STAT = { hp: "HP", mp: "MP", gold: "gold" };
  const statCap = (k) => ({ hp: C.maxHP, mp: C.maxMP, gold: C.maxGold ?? 99 })[k];

  // Exchange: redistribute points between HP, MP and gold at 1:1:1. The answer is the new
  // { hp, mp, gold }: same total, each within 0..its cap, HP at least 1.
  // The stats then change one after another (HP, MP, gold), each with the exchange sound.
  async function exchange(p) {
    const ans = await ask(p, { kind: "exchange", hp: p.hp, mp: p.mp, gold: p.gold, caps: { hp: statCap("hp"), mp: statCap("mp"), gold: statCap("gold") } });
    const want = {};
    for (const k of ["hp", "mp", "gold"]) want[k] = Math.floor(Number(ans?.[k]));
    const ok = ["hp", "mp", "gold"].every((k) => Number.isFinite(want[k]) && want[k] >= (k === "hp" ? 1 : 0) && want[k] <= statCap(k))
      && want.hp + want.mp + want.gold === p.hp + p.mp + p.gold;
    const changed = ok ? ["hp", "mp", "gold"].filter((k) => want[k] !== p[k]) : [];
    if (!changed.length) { sound("no_effect"); return log(`${nm(p)} exchanges nothing.`); }
    const was = { hp: p.hp, mp: p.mp, gold: p.gold };
    for (const k of changed) {
      const d = want[k] - p[k];
      p[k] = want[k];
      fx("stat", { target: p.id, text: `${d > 0 ? "+" : ""}${d} ${STAT[k]}`, cls: d > 0 ? "heal" : "dmg", sound: "exchange" });
      sync();
      await sleep(C.exchangeStepTime ?? 400);
    }
    log(`⚖️ ${nm(p)} exchanges: ${changed.map((k) => `${STAT[k]} ${was[k]} → ${p[k]}`).join(", ")}.`);
  }

  // Sell: the enemy must take one of your cards and pay its price:
  // money first, then MP, then HP (HP 0 if they can't cover it all).
  async function sell(p, t) {
    if (!p.hand.length) { sound("no_effect"); return log(`${nm(p)} has nothing to sell.`); }
    const ans = await ask(p, { kind: "pickCard", title: `Sell a card to ${t.name}`, cards: p.hand.map((c) => c.uid) });
    const c = inHand(p, ans?.card) || p.hand[0];
    const price = priceOf(c);
    removeCard(p, c);
    receive(t, c); // they have to take it
    p.gold = Math.min(statCap("gold"), p.gold + price);
    log(`🏷️ ${nm(p)} sells ${esc(cardName(c))} to ${nm(t)} for ${price} gold.`);
    fx("trade", { buyer: t.id, seller: p.id, card: strip(c), price, status: "forced", shownOn: t.id });
    charge(t, price, p, "paying the bill");
    sync();
    await sleep(C.tradeShowTime ?? 1800);
  }

  // Make someone pay: money first, then MP, then HP (HP 0 if they can't cover it).
  function charge(t, amount, src, why) {
    let due = amount;
    if (amount > 0) sound("losing_money");
    const g = Math.min(t.gold, due); t.gold -= g; due -= g;
    const m = Math.min(t.mp, due); t.mp -= m; due -= m;
    if (due > 0) dealDamage(t, due, src, why);
  }
  // Fine: an enemy pays, the user receives.
  function fine(p, t, amount) {
    log(`💸 ${nm(t)} is fined ${amount} gold.`);
    p.gold = Math.min(statCap("gold"), p.gold + amount);
    charge(t, amount, p, "the fine");
    sync();
  }

  // Buy: reveal a random card from the enemy's hand; buy it at its price if you like.
  async function buy(p, t) {
    if (!t.hand.length) { sound("no_effect"); return log(`${nm(t)} has nothing to buy.`); }
    const c = pick(t.hand), price = priceOf(c);
    // The deal plays out on the battlefield so everyone can see it.
    const show = async (status) => { fx("trade", { buyer: p.id, seller: t.id, card: strip(c), price, status }); sync(); if (status !== "offer") await sleep(C.tradeShowTime ?? 1800); };
    await show("offer");
    const ans = await ask(p, { kind: "buyOffer", card: strip(c), price, seller: t.id });
    if (!ans?.buy) { log(`🛍️ ${nm(p)} decides not to buy.`); return show("declined"); }
    if (p.gold < price || p.hand.length >= C.maxHand || !inHand(t, c.uid)) { log(`🛍️ ${nm(p)} can't afford it. The purchase fails.`); return show("failed"); }
    p.gold -= price;
    t.gold = Math.min(statCap("gold"), t.gold + price);
    removeCard(t, c); delete c.disguise; delete c.dreamt; p.hand.push(c); // you saw what you bought
    give(t, 1); // they draw a replacement
    log(`🛍️ ${nm(p)} buys ${esc(cardName(c))} from ${nm(t)} for ${price} gold.`);
    await show("bought");
  }

  // ---- Guardians ----
  // A guardian is "taken" while attached to someone, or for good once its owner was eliminated.
  const guardianTaken = (id) => state.players.some((x) => x.guardian === id) || state.retiredGuardians.has(id);
  function summon(p, id = "random") {
    if (!p.alive) return;
    const free = Object.keys(GUARDIANS).filter((g) => !guardianTaken(g));
    const gid = id === "random" ? (free.length ? pick(free) : null) : id;
    if (!gid || !GUARDIANS[gid]) { sound("no_effect"); return log(`${nm(p)} calls out, but no guardian answers.`); }
    if (guardianTaken(gid)) { sound("no_effect"); return log(`${esc(GUARDIANS[gid].name)} is bound elsewhere. The summon fails.`); }
    if (p.guardian) guardianLeaves(p, "departs."); // one guardian per player
    p.guardian = gid;
    fx("status", { target: p.id, icon: GUARDIANS[gid].icon, sound: "guardian_spawn" });
    log(`${GUARDIANS[gid].icon} ${nm(p)} summons ${esc(GUARDIANS[gid].name)}!`, "big");
    sync();
  }
  // Hand the card being played over to the target (e.g. BOMBA).
  function passCard(p, t, card) {
    if (!card || !t.alive) return;
    const passed = { ...card, uid: ++uid };
    receive(t, passed);
    passed.passedFrom = p.id; passed.passedAt = state.turnCount; // remembered: it can't come straight back
    log(`🎁 ${nm(p)} hands ${esc(cardName(card))} to ${nm(t)}!`);
    sync();
  }
  // Kill someone's guardian. It's gone from them, but it can be summoned again later.
  function slayGuardian(p, t) {
    const g = GUARDIANS[t.guardian];
    if (!g) { sound("no_effect"); return log(`${nm(t)} has no guardian.`); }
    t.guardian = null;
    fx("status", { target: t.id, icon: "💀", sound: "guardian_dies" });
    log(`${nm(p)} slays ${nm(t)}'s ${esc(g.name)}!`, "big");
    sync();
  }
  function guardianLeaves(p, why) {
    const g = GUARDIANS[p.guardian];
    p.guardian = null;
    if (g) log(`${g.icon} ${nm(p)}'s ${esc(g.name)} ${why}`);
  }
  // Pick a move with the 30/25/20/15/10 odds (or a move's own chance).
  function guardianMove(g) {
    const moves = g.moves || [];
    const odds = C.guardianMoveOdds || [30, 25, 20, 15, 10];
    const w = moves.map((m, i) => m.chance ?? odds[i] ?? 10);
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < moves.length; i++) { r -= w[i]; if (r <= 0) return moves[i]; }
    return moves[0];
  }
  // The guardian acts on its own: random move, random targets, never its owner's team (for attacks).
  async function guardianAct(owner) {
    const g = GUARDIANS[owner.guardian];
    if (!g || !owner.alive) return;
    const move = guardianMove(g);
    if (!move) return;
    log(`${g.icon} ${nm(owner)}'s ${esc(g.name)} uses <b>${esc(move.name)}</b>!`);
    if (move.kind === "drop") { give(owner, move.amount || 1); log(`${nm(owner)} receives ${move.amount || 1} card.`); sync(); return sleep(C.fxDelay ?? 900); }
    if (move.kind === "useCard" || move.kind === "miracle") return guardianUseRandom(owner, move.kind);

    const enemies = enemiesOf(owner), team = state.players.filter((x) => x.alive && sameTeam(owner, x));
    const kind = move.target || (move.attack ? "enemy" : "owner");
    const targets = kind === "enemy" ? (enemies.length ? [pick(enemies)] : [])
      : kind === "all_enemies" ? enemies
      : kind === "all" ? state.players.filter((x) => x.alive)
      : kind === "ally" ? [pick(team)]
      : kind === "other" ? (() => { const o = state.players.filter((x) => x.alive && x !== owner); return o.length ? [pick(o)] : []; })()
      : [owner];
    const card = {
      id: "guardian-move", artId: "guardian_" + owner.guardian, name: move.name, type: "guardian", element: move.element ?? g.element ?? "none",
      power: move.attack ?? null, moveHit: move.hit, art: g.icon, uid: ++uid, // moveHit: shown only
      desc: move.desc || (move.effects || []).map(describeEffect).join(", "),
    };
    // guardian: the battlefield names the guardian (not its owner) as the one making the move.
    fx("play", { player: owner.id, targets: targets.map((t) => t.id), cards: [strip(card)], power: card.power, element: card.element,
      guardian: owner.guardian, guardianAttack: !!move.attack });
    await sleep(C.fxDelay ?? 900);
    for (const t of targets) {
      if (!t.alive || !owner.alive) continue;
      if (!(await rollHit(t, move.hit))) continue;
      let dealt = 0, by = owner, to = t;
      // Attacks go through the normal defend step: armor, element rules, reflection (a reflected move hits the owner).
      if (move.attack) {
        await attack(owner, t, move.attack, card.element, { weapon: true, cards: [strip(card)], guardian: owner.guardian });
        dealt = lastHit?.dealt || 0;
        if (lastHit?.reflected) { by = lastHit.source; to = lastHit.victim; } // the rest of the move follows the reflection
      }
      if (move.onHit && to.alive && (!move.attack || dealt > 0)) addStatus(to, move.onHit.status, move.onHit.turns);
      if (move.drain && dealt > 0) heal(by, dealt); // whoever dealt the damage absorbs it as HP
      for (const e of move.effects || []) { const fn = EFFECTS[e.kind]; if (fn && to.alive) await fn(api, by, to, e); }
    }
    sync();
  }
  // Use a random card / cast a random miracle for free (it can backfire on the owner).
  async function guardianUseRandom(owner, kind) {
    const pool = CARDS.filter((c) => !c.demon && !c.guard && !c.boost && (kind === "miracle" ? isMiracle(c) : c.type !== "armor"));
    if (!pool.length) return;
    const card = { ...weighted(pool), uid: ++uid };
    let target = null;
    if (needsChosenTarget(card)) {
      const pool2 = cardTarget(card) === "any" ? state.players.filter((x) => x.alive) : enemiesOf(owner);
      if (!pool2.length) return;
      target = pick(pool2);
    }
    await useCard(owner, card, resolveTargets(owner, card, target), [], { free: true });
  }
  // After someone's turn, each of their enemies' guardians may act. Returns true if the game ended.
  async function guardiansReact(actor) {
    for (const q of state.players) {
      if (state.over) return true;
      if (!q.alive || !q.guardian || sameTeam(q, actor)) continue;
      if (Math.random() < (C.guardianActChance ?? 0.25)) {
        await guardianAct(q);
        if (checkWin()) return true;
      }
    }
    return false;
  }

  const api = {
    exchange, sell, buy, startApocalypse, summon, fine, slayGuardian, passCard, receive, cure, sound,
    lastHit: () => lastHit, // result of the latest attack (see attack())
    attack, dealDamage, heal, gainMP, gainGold, addStatus, cleanse, infect, worsen, log,
    draw: (p, n) => { give(p, n); log(`${nm(p)} draws ${n}.`); },
    // Night-Sky Broom: the target throws away n random cards from their hand.
    discardRandom: (t, n) => {
      if (!t.alive) return;
      const gone = [];
      for (let i = 0; i < n && t.hand.length; i++) gone.push(t.hand.splice(Math.floor(Math.random() * t.hand.length), 1)[0]);
      sound(gone.length ? "item_remove_or_random_target_through_fog" : "no_effect");
      log(gone.length ? `${nm(t)} drops ${gone.map((c) => esc(cardName(c))).join(", ")}.` : `${nm(t)} has nothing to drop.`);
      sync();
    },
    // Goddess Soap: the target forgets n random learned miracles.
    forget: (t, n) => {
      if (!t.alive) return;
      const gone = [];
      for (let i = 0; i < n && t.miracles.length; i++) gone.push(t.miracles.splice(Math.floor(Math.random() * t.miracles.length), 1)[0]);
      sound(gone.length ? "item_remove_or_random_target_through_fog" : "no_effect");
      log(gone.length ? `${nm(t)} forgets ${gone.map((c) => esc(cardName(c))).join(", ")}.` : `${nm(t)} has no miracles to forget.`);
      sync();
    },
    // String of Fate: a random supernatural event (one of the demons) befalls the target.
    fate: async (t) => { const d = rollDemon() || pick(DEMONS); if (t.alive) { sound("something_random_happens"); await resolveDemon(t, d); } },
    players: () => state.players,
    // Grapple Hook etc.: show the stolen cards on the victim's side of the battlefield for a moment.
    showStolen: async (u, t, cards) => {
      fx("steal", { target: t.id, by: u.id, cards: cards.map(strip) });
      sync();
      await sleep(C.tradeShowTime ?? 1800);
    },
  };

  function resolveTargets(p, card, chosen) {
    const t = cardTarget(card);
    if (t === "self") return [chosen || p];
    if (t === "all_enemies") return enemiesOf(p);
    if (t === "all") return state.players.filter((x) => x.alive);
    if (t === "random_enemy") { const e = (card.effects || []).some((x) => x.kind === "passCard") ? passTargets(p, card) : enemiesOf(p); return e.length ? [pick(e)] : []; }
    // Dangerous Pestle: any living player at all, allies and yourself included.
    if (t === "random_any") { const o = state.players.filter((x) => x.alive); return o.length ? [pick(o)] : []; }
    return chosen ? [chosen] : [];
  }

  async function useCard(p, card, targets, extras = [], opts = {}) {
    const all = [card, ...extras];
    // Using the pestle hurts whoever holds its mortar.
    for (const h of state.players) {
      const m = h.alive && h.hand.find((c) => c.mortarFor === card.id);
      if (m) { log(`💥 ${esc(cardName(card))} is used: ${nm(h)}'s ${esc(cardName(m))} cracks!`, "big"); dealDamage(h, 99, null, cardName(m)); }
    }
    let staffUsed = 0;
    if (!opts.free) { // free = used by a guardian: no MP, nothing learned or drawn
      const staff = isMiracle(card) && p.mp < mpCost(all) && p.hand.find((c) => c.freeCast);
      if (staff) {
        removeCard(p, staff); staffUsed = 1;
        log(`🪄 ${nm(p)} channels ${esc(cardName(staff))}: the miracle costs no MP!`);
      } else p.mp -= mpCost(all);
      for (const x of all) { if (inHand(p, x.uid)) removeCard(p, x); learn(p, x); } // cast miracles are learned
    }
    // Magical Stick: the MP left after paying for boosts becomes ATK, and it's all used up.
    const stickMp = p.mp;
    if (all.some((c) => c.mpPower) && !opts.free) {
      log(`🔮 ${nm(p)} pours ${stickMp} MP into ${esc(cardName(all.find((c) => c.mpPower)))}!`);
      p.mp = 0;
    }
    log(`${nm(p)} uses <b>${card.type === "weapon" || card.type === "armor" ? "" : TYPE_ICON[card.type] + " "}${esc(cardName(card))}</b>${extras.length ? " + " + extras.map((x) => esc(cardName(x))).join(" + ") : ""}.`);
    // Mirage: the weapon hits every enemy, with no hit chance to roll.
    const area = card.type === "weapon" && extras.some((c) => c.makeArea);
    if (area) { targets = enemiesOf(p); log(`🌀 Mirage! The attack spreads to every enemy.`); }
    if (!area && needsChosenTarget(card) && hasStatusFlag(p, "misdirect") && targets.some((t) => !sameTeam(p, t))) {
      const pool = state.players.filter((x) => x.alive && x !== p);
      if (pool.length) { targets = [pick(pool)]; sound("item_remove_or_random_target_through_fog"); log(`🌫️ ${nm(p)} is lost in the fog and hits ${nm(targets[0])}!`); }
    }
    state.playing = [card, ...extras];
    sync();
    fx("play", {
      player: p.id, targets: targets.map((t) => t.id), cards: state.playing.map(strip),
      power: card.type === "weapon" ? comboPower(card, extras, stickMp) : null,
      element: card.type === "weapon" ? comboElement(card, extras) : null,
    });
    await sleep((C.fxDelay ?? 900) + (state.playing.length - 1) * (C.revealStep ?? 380));
    if (card.type === "weapon") {
      const power = comboPower(card, extras, stickMp);
      const element = comboElement(card, extras);
      const pierce = all.some((c) => c.pierce || c.inevitable);
      const inevitable = all.some((c) => c.inevitable);
      for (const t of targets) {
        // %ATK weapon: each target is hit only with the card's chance (always, with Dark Cloud).
        if (!area && !(await rollHit(t, card.hit))) continue;
        await attack(p, t, power, element, { pierce, inevitable, weapon: true });
        const hit = lastHit, h = card.onHit; // after a reflection, the victim is the attacker
        // Life-stealing weapon: the attacker heals by the damage it dealt (not when it bounced back).
        if (all.some((c) => c.lifesteal) && hit && !hit.reflected && hit.dealt > 0 && p.alive) heal(p, hit.dealt);
        // Recoil weapon (Evil God's Greatsword): the attacker takes the same damage it dealt.
        const rc = all.find((c) => c.recoil);
        if (rc && hit && !hit.reflected && hit.dealt > 0 && p.alive) dealDamage(p, hit.dealt, null, cardName(rc));
        if (h && hit && hit.dealt > 0 && hit.victim.alive && (hasStatusFlag(hit.victim, "sureHit") || Math.random() < (h.chance ?? 1)))
          addStatus(hit.victim, h.status, h.turns);
        else if (h && hit && hit.dealt === 0 && hit.victim.alive) {
          const info = STATUSES[h.status] || DISEASES[h.status];
          log(`No damage got through, so ${nm(hit.victim)} avoids ${info ? info.icon + " " + info.label : h.status}.`);
        }
      }
    } else {
      for (const target of targets) {
        // Miracles that hit every enemy land on each one only with their chance (always, with Dark Cloud).
        if (target.alive && !(await rollHit(target, card.hit))) continue;
        let by = p, t = target; // who the card works from / on
        // A card used on someone else: they answer it (or accept) before it works.
        if (asksFirst(card) && target !== p) {
          lastHit = null;
          await attack(p, target, 0, card.element || "none", { magic: isMiracle(card), statusOnly: true, affliction: effectText(card), cards: state.playing.map(strip) });
          if (lastHit?.blocked) continue; // stopped
          if (lastHit?.reflected) { by = lastHit.source; t = lastHit.victim; } // reflected / bounced: it lands on someone else
        }
        for (const e of card.effects || []) {
          const fn = EFFECTS[e.kind];
          if (!fn) { log(`(unknown effect "${esc(e.kind)}")`); continue; }
          if (!t.alive) continue;
          // %ATK effects only land with their chance (always, if the target has Dark Cloud).
          if (!(await rollHit(t, e.chance))) continue;
          lastHit = null;
          await fn(api, by, t, e, card);
          // Reflected: the rest of the card (statuses etc.) now goes from the reflector onto the caster.
          if (lastHit?.reflected) { by = lastHit.source; t = lastHit.victim; }
        }
      }
      // Used on yourself or a teammate (Health Potion, Smile Shell...): nobody had to answer it,
      // so keep it on the battlefield with what it did, long enough for everyone to see.
      if (targets.every((t) => t === p || sameTeam(p, t))) {
        fx("result", { text: effectText(card) });
        sync();
        await sleep(C.selfShowTime ?? 1800);
      }
    }
    state.playing = null;
    if (!opts.free) replaceUsed(p, 1 + extras.length + staffUsed);
    sync();
    await flushDemons();
  }

  // A dreamed card that turns out to be unusable: revealed on the battlefield, used up, nothing happens.
  async function fizzle(p, card) {
    removeCard(p, card);
    fx("play", { player: p.id, targets: [], cards: [strip(card)], power: null, element: null, sound: "no_effect" });
    log(`💤 ${nm(p)} reaches for a card in their dream... it was really ${esc(cardName(card))}. Nothing happens.`);
    sync();
    await sleep(C.fxDelay ?? 900);
    replaceUsed(p, 1);
    sync();
  }

  // Validate and carry out a player's chosen action.
  async function doAction(p, a) {
    const pray = () => { give(p, 1); log(`🙏 ${nm(p)} prays and receives a card.`); };
    if (a?.type === "timeout") return log(`⏰ ${nm(p)} ran out of time.`); // the turn timer (turnSeconds) ran out
    if (a?.type === "pray" && hasAttackOption(p, state.players)) return log(`${nm(p)} can't pray while they can still attack.`);
    if (!a || typeof a !== "object" || a.type === "pray") return pray();
    if (a.type === "discard") {
      // Discard: throw away chosen cards, nothing in return.
      // Sacrifice (during the Apocalypse): same, but draw as many new ones.
      const ids = Array.isArray(a.cards) ? a.cards : a.card != null ? [a.card] : [];
      const cards = [...new Set(ids)].map((u) => inHand(p, u)).filter((c) => c && canDiscard(c));
      if (!cards.length) return log(`${nm(p)} discards nothing.`);
      for (const c of cards) removeCard(p, c);
      const n = cards.length, word = n === 1 ? "card" : "cards";
      if (state.apocalypse) { give(p, n); return log(`🔥 ${nm(p)} sacrifices ${n} ${word} and draws ${n} new.`); }
      return log(`${nm(p)} discards ${n} ${word}.`);
    }
    if (a.type === "use") {
      const card = findCard(p, a.card);
      if (!card) return pray();
      // Dream: you played what the card looked like. It's played as what it really is.
      const dreamt = card.dreamt && hasStatusFlag(p, "dream") && inHand(p, card.uid);
      if (!canUse(p, card)) return dreamt ? fizzle(p, card) : pray();
      let target = null;
      if (needsChosenTarget(card)) {
        target = state.players.find((x) => x.id === a.target);
        if (!isValidTarget(p, card, target)) {
          if (!dreamt) return pray();
          const ok = state.players.filter((x) => isValidTarget(p, card, x));
          if (!ok.length) return fizzle(p, card);
          target = pick(ok); // the dream's aim was wrong for the real card: it finds a target of its own
        }
      } else if (cardTarget(card) === "self" && a.target != null) {
        const t = state.players.find((x) => x.id === a.target);
        if (isValidTarget(p, card, t)) target = t; // handed to a teammate
      }
      let extras = [];
      if (card.type === "weapon" && Array.isArray(a.extras)) {
        const seen = new Set([card.uid]);
        let mp = p.mp;
        for (const u of a.extras) {
          const c = findCard(p, u);
          if (!c || seen.has(u)) continue;
          if (addonFits(c, card) && inHand(p, u)) { seen.add(u); extras.push(c); }
          else if (isBoost(c) && boostFits(c, card) && mp >= (c.mpCost || 0) && !hasStatusFlag(p, "blocksSpells")) { seen.add(u); extras.push(c); mp -= c.mpCost || 0; }
          else if (c.dreamt && !isAddon(c) && hasStatusFlag(p, "dream") && inHand(p, u)) {
            // A dreamed add-on that's really something else: used up for nothing (and replaced).
            seen.add(u); removeCard(p, c); replaceUsed(p, 1); sound("no_effect");
            log(`💤 ${nm(p)}'s ${esc(cardName(c))} was only a dream of an add-on. It fades away.`);
          }
        }
      }
      return useCard(p, card, resolveTargets(p, card, target), extras);
    }
    return pray();
  }

  async function playTurn(p) {
    log(`— ${nm(p)}'s turn (round ${state.round}) —`, "turn");
    for (const k of Object.keys(p.status)) {
      STATUSES[k]?.onTurnStart?.(p, api);
      if (!p.alive) return;
    }
    // Bombs in hand: each has a chance to go off at the start of your turn.
    for (const b of p.hand.filter((x) => x.explodeChance)) {
      if (Math.random() < b.explodeChance) {
        removeCard(p, b);
        sync();
        fx("bomba", { target: p.id, name: b.name });           // the big explosion, on every screen
        await sleep(C.bombaShowTime ?? 1400);                  // let the fireball hit before the damage
        log(`💣 ${nm(p)}'s ${esc(b.name)} explodes!`, "big");
        dealDamage(p, b.explodeDamage ?? 1000, null, b.name);
        sync();
        await sleep(C.bombaAfterTime ?? 1600);
        if (!p.alive) return;
      }
    }
    if (p.disease) {
      DISEASES[p.disease]?.onTurnStart?.(p, api);
      if (!p.alive) return;
      if (Math.random() < (C.diseaseWorsenChance ?? 0.05)) worsen(p); // gets worse on its own
      if (!p.alive) return;
    }
    if (C.drawPerTurn > 0) give(p, C.drawPerTurn);
    if (C.mpRegen > 0) p.mp = Math.min(C.maxMP, p.mp + C.mpRegen);
    sync();

    if (hasStatusFlag(p, "skipTurn")) {
      log(`${nm(p)} cannot act!`);
      await sleep(C.aiDelay);
    } else {
      const a = await ask(p, { kind: "turn" });
      await doAction(p, a);
      await flushDemons();
    }
    for (const k of Object.keys(p.status)) {
      if (!STATUSES[k]?.good) continue; // afflictions (Fog, Dream, Poison...) stay until something cures them
      if (p.statusFresh?.[k]) continue; // gained this turn: starts counting next turn
      if (--p.status[k] <= 0) { delete p.status[k]; log(`${nm(p)}'s ${STATUSES[k]?.label || k} wears off.`); }
    }
    p.statusFresh = {};
    sync();
  }

  function checkWin() {
    const alive = state.players.filter((p) => p.alive);
    if (alive.length > 1 && !alive.every((p) => sameTeam(alive[0], p))) return false;
    state.over = true;
    const msg = alive.length ? `🏆 ${alive.map(nm).join(" & ")} win${alive.length > 1 ? "" : "s"}!` : "Everyone fell. It's a draw!";
    log(msg, "big");
    sync();
    broadcast({ t: "over", msg });
    showGameOver(msg);
    return true;
  }

  async function gameLoop(id) {
    const n = state.players.length;
    while (!state.over && id === state.gameId) {
      const p = state.players[state.turn];
      if (p.alive) {
        // The Apocalypse begins on the chosen turn (counting every player's turn).
        if (state.apocalypseAt && !state.apocalypse && state.turnCount + 1 >= state.apocalypseAt) startApocalypse();
        state.current = p;
        sync();
        await playTurn(p);
        state.turnCount++;
        if (checkWin()) break;
        if (await guardiansReact(p)) break;
        await flushDemons();
        if (checkWin()) break;
      }
      state.turn = (state.turn + 1) % n;
      if (state.turn === 0) state.round++;
    }
  }

  function startGame() {
    if (lobby.length < 2) return setLobbyStatus("You need at least 2 players (add a bot or invite a friend).");
    const sides = new Set(lobby.map((p) => (p.team == null ? "solo" + p.id : "team" + p.team)));
    if (sides.size < 2) return setLobbyStatus("Everyone is on the same team. Put someone on another side.");
    setLobbyStatus("");
    state.gameId++;
    state.players = lobby.map((b) => ({
      id: b.id, name: b.name, color: b.color, team: b.team, kind: b.kind, conn: b.conn || null, token: b.token || null,
      hp: C.startHP, mp: C.startMP, gold: C.startGold, hand: [], miracles: [], status: {}, disease: null, guardian: null, alive: true,
    }));
    state.apocalypse = false; // reset before dealing, so starting hands are never demons
    state.players.forEach((p) => give(p, C.startHand));
    state.turn = Math.floor(Math.random() * state.players.length);
    state.round = 1; state.over = false; state.current = null; state.running = true; state.apocalypse = false; state.retiredGuardians = new Set();
    state.turnCount = 0; state.apocalypseAt = settings.apocalypseTurn || 0; state.demonQueue = []; state.deathQueue = [];
    broadcast({ t: "start" });
    onGameStart();
    log("A new brawl begins!", "big");
    sync();
    gameLoop(state.gameId);
  }

  function backToLobby() {
    state.running = false;
    resetUi(); hideModal();
    showScreen("lobby");
    broadcastLobby();
  }

  // =================================================================
  //  AI
  // =================================================================
  function offenseScore(c, enemyCount = 2, mp = 0) {
    let s = 0;
    if (c.type === "weapon") s = (c.power || 0) + (c.mpPower ? mp * c.mpPower : 0) + (c.pierce ? 3 : 0) + (c.onHit ? 2 : 0);
    else for (const e of c.effects || []) s += e.kind === "damage" || e.kind === "drain" ? e.amount : e.kind === "status" ? 4 : 2;
    // Hits every enemy: worth the expected number of hits (enemies × hit chance).
    if (c.lastShot) s -= 5; // bots hold on to it for the last shot
    if (cardTarget(c) === "random_any") s *= 0.5; // might hit a friend, or yourself
    if (c.recoil) s -= 6; // it hurts them too, so bots only swing it when there is nothing better
    if (cardTarget(c) === "all_enemies") s *= c.hit != null ? Math.max(1, enemyCount) * c.hit : 1.8;
    return s;
  }
  const healAmount = (c) => (c.effects || []).filter((e) => e.kind === "heal").reduce((s, e) => s + e.amount, 0);

  function aiDecide(p, req) {
    if (req.kind === "turn") return aiTurnAction(p);
    if (req.kind === "defend") {
      if (req.statusOnly) { // a card without damage: from a teammate accept it, otherwise use an anti-miracle card if offered
        const from = state.players.find((x) => x.id === req.attacker);
        if (from && sameTeam(p, from)) return { armor: [] };
        const g = [...p.hand, ...p.miracles].find((c) => req.usable.includes(c.uid) && (!isGuard(c) || p.mp >= (c.mpCost || 0)));
        return { armor: g ? [g.uid] : [] };
      }
      // A deflecting weapon offered against this attack: bounce anything that hurts.
      const rico = p.hand.find((c) => req.usable.includes(c.uid) && turnsAttack(c) && (c.type !== "armor" || req.magic));
      if (rico && req.power >= 4 && !req.reflected) return { armor: [rico.uid] };
      const ringIds = p.hand.filter((c) => req.usable.includes(c.uid) && isRing(c)).map((c) => c.uid);
      let usable = p.hand.filter((c) => req.usable.includes(c.uid) && blocks(c) && !isRing(c));
      // Null Ward: use it when the element would otherwise get through (or it's a Dark hit).
      const nul = usable.find((c) => c.neutralize);
      if (nul && req.element !== "none") {
        const fits = usable.filter((c) => !c.neutralize && blocksElement(c.element, req.element));
        const enough = fits.reduce((n, c) => n + armorValue(c), 0) >= req.power;
        if (req.element === "dark" || !enough) {
          const rest = aiDefend(p, req.power, "none", usable.filter((c) => !c.neutralize));
          return { armor: [nul.uid, ...rest.map((c) => c.uid)] };
        }
      }
      usable = usable.filter((c) => !c.neutralize && blocksElement(c.element, req.element));
      const guards = [...p.hand, ...p.miracles].filter((c) => (req.guards || []).includes(c.uid) && p.mp >= (c.mpCost || 0));
      const bounce = guards.find((g) => g.guard.reflect || g.guard.bounce || g.guard.stop);
      if (bounce && req.power >= 4) return { armor: [bounce.uid] };
      const pickedCards = aiDefend(p, req.power, req.element, usable);
      const picked = pickedCards.map((c) => c.uid);
      const wall = guards.find((g) => g.guard.defense);
      if (wall && req.power >= 4) picked.unshift(wall.uid);
      // Still going to get hurt? Put the rings on too.
      const blocked = pickedCards.reduce((n, c) => n + armorValue(c), 0) + (wall && req.power >= 4 ? wall.guard.defense : 0);
      if (blocked < req.power && !req.oneDefense) picked.push(...ringIds);
      return { armor: picked };
    }
    if (req.kind === "exchange") {
      // Pick a move, then turn it into the new { hp, mp, gold } (kept within the caps, HP at least 1).
      const [from, to, amount] = p.hp < 15 && p.mp > 6 ? ["mp", "hp", p.mp - 3]
        : p.hp < 15 && p.gold > 5 ? ["gold", "hp", p.gold]
        : p.mp < 5 && p.hp > 30 ? ["hp", "mp", 8]
        : ["gold", "mp", Math.min(p.gold, 6)];
      const n = Math.max(0, Math.min(amount, from === "hp" ? p.hp - 1 : p[from], req.caps[to] - p[to]));
      const out = { hp: p.hp, mp: p.mp, gold: p.gold };
      out[from] -= n; out[to] += n;
      return out;
    }
    if (req.kind === "pickCard") { // sell the priciest card
      const cards = p.hand.filter((c) => req.cards.includes(c.uid)).sort((a, b) => priceOf(b) - priceOf(a));
      return { card: cards[0]?.uid };
    }
    if (req.kind === "buyOffer") return { buy: req.price <= p.gold && Math.random() < 0.75 };
    return null;
  }

  function aiTurnAction(p) {
    const enemies = enemiesOf(p);
    const usable = [...p.hand, ...p.miracles].filter((c) => canUse(p, c)); // hand + learned miracles
    const use = (card, target, extras = []) => ({ type: "use", card: card.uid, target: target?.id, extras: extras.map((c) => c.uid) });

    const bomb = usable.find((c) => c.explodeChance);
    if (bomb && enemies.length) return use(bomb); // get rid of it!
    const heals = usable.filter((c) => cardTarget(c) === "self" && healAmount(c) > 0).sort((a, b) => healAmount(b) - healAmount(a));
    if (p.hp < C.startHP * 0.45 && heals.length) return use(heals[0]);

    const helps = (e) => (e.kind === "cleanse" && (!e.status || p.status[e.status]) && (p.status.poison || p.status.curse || p.status.fog || p.disease))
      || (e.kind === "cure" && (e.cures === "all" ? Object.keys(p.status).some((k) => !STATUSES[k]?.good) || p.disease : (e.cures || []).some((n) => p.status[n] || p.disease === n)));
    const remedy = usable.find((c) => cardTarget(c) === "self" && (c.effects || []).some(helps));
    if (remedy) return use(remedy);

    const offensive = usable.filter((c) => cardTarget(c) !== "self" && (!c.needsGuardian || enemies.some((e) => e.guardian)))
      .sort((a, b) => offenseScore(b, enemies.length, p.mp) - offenseScore(a, enemies.length, p.mp));
    if (offensive.length && enemies.length) {
      const card = offensive[0];
      let target = null;
      if (needsChosenTarget(card)) {
        target = Math.random() < 0.65 ? [...enemies].sort((a, b) => a.hp - b.hp)[0] : pick(enemies);
        if (card.effects?.some((e) => e.kind === "steal_gold")) target = [...enemies].sort((a, b) => b.gold - a.gold)[0];
        if (card.needsGuardian) target = pick(enemies.filter((e) => e.guardian));
      }
      const extras = card.type === "weapon"
        ? p.hand.filter((c) => addonFits(c, card) && c.uid !== card.uid && Math.random() < 0.6)
        : [];
      if (card.type === "weapon") {
        let mp = p.mp;
        for (const b of [...p.hand, ...p.miracles].filter((x) => isBoost(x) && boostFits(x, card))) {
          if (mp >= (b.mpCost || 0) && Math.random() < 0.6) { extras.push(b); mp -= b.mpCost || 0; }
        }
      }
      return use(card, target, extras);
    }

    const selfUse = usable.find((c) => cardTarget(c) === "self" && (healAmount(c) === 0 || p.hp < C.startHP - healAmount(c)) &&
      !(c.effects || []).some((e) => e.kind === "cleanse"));
    if (selfUse) return use(selfUse);

    // Hand (nearly) full and nothing to attack with: Pray would give nothing, so throw away
    // junk — spare low armor first, then cards that can't be used right now.
    if (p.hand.length >= C.maxHand - 1) {
      const armors = p.hand.filter((c) => c.type === "armor" && canDiscard(c)).sort((a, b) => armorValue(a) - armorValue(b));
      const stuck = p.hand.filter((c) => c.type !== "armor" && canDiscard(c) && !canUse(p, c));
      const junk = [...armors.slice(0, Math.max(0, armors.length - 2)), ...stuck].slice(0, 3);
      if (junk.length) return { type: "discard", cards: junk.map((c) => c.uid) };
    }
    return { type: "pray" };
  }

  function aiDefend(p, power, element, usable) {
    if (element === "dark") usable = usable.filter((c) => c.element !== "dark"); // Dark armor can't save you from Dark
    else if (power <= 2 && p.hp > 15) return [];
    const mirror = usable.find((c) => c.reflect);
    if (mirror && power >= 5) return [mirror];
    const scored = usable.filter((c) => !c.reflect).map((c) => ({ c, v: armorValue(c) })).sort((a, b) => a.v - b.v);
    const single = scored.find((s) => s.v >= power);
    if (single) return [single.c];
    const chosen = []; let total = 0;
    for (const s of [...scored].reverse()) { if (total >= power) break; chosen.push(s.c); total += s.v; }
    return chosen;
  }

  // =================================================================
  //  Networking: host side
  // =================================================================
  function send(conn, msg) { try { if (conn && conn.open) conn.send(msg); } catch (e) { /* ignore */ } }
  function broadcast(msg) { if (net.role === "host") for (const p of lobby) if (p.kind === "remote") send(p.conn, msg); }
  const lobbyView = () => lobby.map((p) => ({ id: p.id, name: p.name, color: p.color, team: p.team, kind: p.kind }));
  function broadcastLobby() {
    broadcast({ t: "lobby", players: lobbyView(), code: net.code, settings });
    renderLobby(lobbyView());
  }
  function nextColor() { return COLORS.find((c) => !lobby.some((p) => p.color === c)) || pick(COLORS); }

  function makeCode() {
    const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    return Array.from({ length: 5 }, () => a[Math.floor(Math.random() * a.length)]).join("");
  }

  function startHosting(name) {
    net.role = "host"; net.myId = 0;
    lobby = [{ id: 0, name, color: COLORS[0], team: null, kind: "host" }];
    nextId = 1;
    clearChat();
    showScreen("lobby");
    broadcastLobby();
    if (!window.Peer) { setLobbyStatus("Online play is unavailable (couldn't load PeerJS). You can still play against bots."); return; }
    const open = (attempt) => {
      net.code = makeCode();
      const peer = new Peer(ROOM_PREFIX + net.code, PEER_OPTS);
      net.peer = peer;
      setLobbyStatus("Creating room…");
      peer.on("open", () => { setLobbyStatus(""); broadcastLobby(); });
      peer.on("connection", hostAccept);
      peer.on("disconnected", () => { try { peer.reconnect(); } catch (e) { /* ignore */ } });
      peer.on("error", (err) => {
        if (err.type === "unavailable-id" && attempt < 3) { peer.destroy(); open(attempt + 1); }
        else if (!net.code || err.type !== "peer-unavailable") setLobbyStatus(`Network problem (${err.type}). Bots still work.`);
      });
    };
    open(0);
  }

  // Heartbeat: closed tabs don't always fire "close", so both sides ping
  // every 2s and treat silence as a disconnect.
  const PING_MS = 2000, TIMEOUT_MS = 8000;
  setInterval(() => {
    if (net.role === "host") {
      const now = Date.now();
      for (const p of [...lobby]) {
        if (p.kind !== "remote") continue;
        if (now - (p.conn._seen || now) > TIMEOUT_MS) { onHostDisconnect(p.conn); try { p.conn.close(); } catch (e) { /* ignore */ } }
        else send(p.conn, { t: "ping" });
      }
    } else if (net.role === "client" && net.myId != null) {
      send(net.hostConn, { t: "ping" });
      if (Date.now() - (net.hostSeen || Date.now()) > TIMEOUT_MS + 2000) hostGone();
    }
  }, PING_MS);

  function hostAccept(conn) {
    conn._seen = Date.now();
    conn.on("data", (msg) => { conn._seen = Date.now(); onHostData(conn, msg); });
    conn.on("close", () => onHostDisconnect(conn));
    conn.on("error", () => onHostDisconnect(conn));
  }

  function onHostData(conn, msg) {
    if (!msg || typeof msg !== "object") return;
    if (msg.t === "hello") {
      if (conn._player) return;
      const reject = (reason) => { send(conn, { t: "reject", reason }); setTimeout(() => conn.close(), 500); };
      if (msg.version !== VERSION) return reject(`Different game versions: the host has v${VERSION}, you have v${msg.version || "?"}. Both of you reload the page (Ctrl+Shift+R, or Cmd+Shift+R on a Mac).`);
      if (msg.rejoin && rejoinPlayer(conn, msg.rejoin)) return; // someone coming back after a crash / closed tab
      if (state.running) return reject("That game has already started.");
      if (lobby.length >= MAX_PLAYERS) return reject("That room is full.");
      const p = { id: nextId++, name: cleanName(msg.name) || "Player", color: nextColor(), team: null, kind: "remote", conn, token: makeToken() };
      conn._player = p;
      lobby.push(p);
      send(conn, { t: "welcome", id: p.id, code: net.code, token: p.token });
      broadcastLobby();
    } else if (msg.t === "chat") {
      const now = Date.now();
      if (!conn._player || now - (conn._chatAt || 0) < 400) return; // tiny flood guard
      conn._chatAt = now;
      hostChat(conn._player.id, msg.room, msg.text);
    } else if (msg.t === "answer") {
      const pend = net.pending.get(msg.id);
      if (!pend || pend.conn !== conn) return;
      net.pending.delete(msg.id);
      pend.res(msg.ans);
    }
  }

  // Secret per player, kept in their browser, so only they can take their seat back.
  function makeToken() {
    const a = new Uint32Array(4);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.from(a, (n) => n.toString(36)).join("");
  }

  // A player reconnecting (closed tab, crash, lost connection) gets their seat
  // back: same id, team and cards. The bot that stood in for them steps aside.
  function rejoinPlayer(conn, r) {
    const id = Number(r.id), token = String(r.token || "");
    if (!token) return false;
    let lp = lobby.find((x) => x.id === id && x.kind === "remote" && x.token === token);
    const gp = state.running ? state.players.find((x) => x.id === id && x.token === token) : null;
    if (!lp && !gp) return false;
    if (lp) {
      // Still listed under the old connection (the drop wasn't noticed yet): swap it.
      const old = lp.conn;
      if (old && old !== conn) { old._player = null; try { old.close(); } catch (e) { /* ignore */ } }
      lp.conn = conn;
    } else {
      lp = { id: gp.id, name: gp.name, color: gp.color, team: gp.team, kind: "remote", conn, token };
      lobby.push(lp);
    }
    conn._player = lp;
    if (!state.running) {
      send(conn, { t: "welcome", id, code: net.code, token });
      broadcastLobby();
      return true;
    }
    const wasBot = gp.kind === "ai";
    gp.kind = "remote"; gp.conn = conn;
    send(conn, { t: "welcome", id, code: net.code, token, rejoined: true });
    send(conn, { t: "start" });
    log(`🔌 ${nm(gp)} reconnected${wasBot ? " and takes over from the bot" : ""}.`);
    sync();
    // Anything they were being asked (their turn, a block) goes to the new connection.
    for (const [pid, pend] of net.pending) {
      if (pend.player === gp) { pend.conn = conn; send(conn, { t: "ask", id: pid, req: pend.req }); }
    }
    return true;
  }

  function onHostDisconnect(conn) {
    const lp = conn._player;
    if (!lp || lp.gone) return;
    lp.gone = true;
    lobby = lobby.filter((x) => x !== lp);
    if (!state.running) return broadcastLobby();
    const gp = state.players.find((x) => x.id === lp.id);
    if (gp) {
      gp.kind = "ai"; gp.conn = null;
      log(`🔌 ${nm(gp)} disconnected. A bot takes over.`);
      for (const [id, pend] of net.pending) {
        if (pend.conn === conn) { net.pending.delete(id); pend.res(aiDecide(gp, pend.req)); }
      }
      sync();
    }
  }

  // =================================================================
  //  Networking: client side
  // =================================================================
  // rejoin = { id, token } to take back your seat; onFail = called if it doesn't connect.
  function joinGame(name, code, rejoin = null, onFail = null) {
    if (!window.Peer) return setStartStatus("Couldn't load PeerJS. Check your internet connection.");
    if (!/^[A-Z0-9]{5}$/.test(code)) return setStartStatus("Enter the 5-character room code.");
    net.role = "client"; net.myName = name; net.rejoining = !!rejoin;
    setStartStatus(rejoin ? "Rejoining…" : "Connecting…");
    const attempt = { done: false };
    net.joinAttempt = attempt;
    const peer = new Peer(PEER_OPTS);
    net.peer = peer;
    const fail = (text) => {
      if (attempt.done || net.joinAttempt !== attempt) return;
      attempt.done = true;
      try { peer.destroy(); } catch (e) { /* ignore */ }
      if (onFail) return onFail();
      net.role = null;
      setStartStatus(text);
    };
    // Out of time: say which step failed, so it's clear what to fix.
    setTimeout(() => fail(
      !attempt.online ? "Couldn't reach the game server. Check your internet connection."
      : !attempt.linked ? "Found the room, but couldn't connect to the host. Your networks may be blocking a direct connection (see turnServers in cards.js)."
      : "Connected, but the host didn't answer. Make sure you're both on the same version (bottom of the page)."), 20000);
    peer.on("open", () => {
      attempt.online = true;
      const conn = peer.connect(ROOM_PREFIX + code, { reliable: true });
      net.hostConn = conn;
      conn.on("open", () => { attempt.linked = true; send(conn, { t: "hello", name, rejoin, version: VERSION }); });
      conn.on("data", onClientData);
      conn.on("close", () => {
        if (net.hostConn !== conn) return;
        if (!attempt.done) fail("Couldn't reach that game.");
        else hostGone();
      });
    });
    peer.on("error", (err) => {
      if (attempt.done) return;
      fail(err.type === "peer-unavailable" ? "No game found with that code." : `Connection error (${err.type}).`);
    });
  }

  // Your seat in the last game you joined, so you can get back in after a crash.
  const SESSION_KEY = "sketch-session", SESSION_MAX_AGE = 3 * 3600 * 1000;
  function saveSession(s) { try { localStorage.setItem(SESSION_KEY, JSON.stringify({ ...s, at: Date.now() })); } catch (e) { /* ignore */ } }
  function loadSession() {
    try {
      const s = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
      return s && s.token && Date.now() - s.at < SESSION_MAX_AGE ? s : null;
    } catch (e) { return null; }
  }
  function clearSession() { try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* ignore */ } showRejoinButton(); }
  function touchSession() {
    const s = loadSession();
    if (s && Date.now() - s.at > 15000) saveSession(s);
  }
  function showRejoinButton() {
    const s = loadSession(), btn = $("#rejoin-btn");
    if (!btn) return;
    btn.classList.toggle("hidden", !s);
    if (s) btn.textContent = `Rejoin room ${s.code} as ${s.name}`;
  }
  function rejoinSaved() {
    const s = loadSession();
    if (!s) return showRejoinButton();
    joinGame(s.name, s.code, { id: s.id, token: s.token });
  }

  function onClientData(msg) {
    net.hostSeen = Date.now();
    if (!msg || typeof msg !== "object") return;
    switch (msg.t) {
      case "welcome":
        if (net.joinAttempt) net.joinAttempt.done = true;
        net.myId = msg.id; net.code = msg.code; net.hostLost = false; net.hostSeen = Date.now();
        if (msg.token) saveSession({ code: msg.code, id: msg.id, token: msg.token, name: net.myName });
        hideModal(); setStartStatus("");
        if (msg.rejoined) resetUi(); // back in a running game: the host sends the board next
        else { clearChat(); showScreen("lobby"); }
        break;
      case "reject":
        if (net.joinAttempt) net.joinAttempt.done = true;
        if (net.rejoining) clearSession(); // that seat is gone
        net.role = null; net.myId = null;
        try { net.peer.destroy(); } catch (e) { /* ignore */ }
        resetUi(); hideModal(); setStartStatus(msg.reason); showScreen("start"); break;
      case "lobby":
        net.code = msg.code; net.lobbyPlayers = msg.players;
        if (msg.settings) Object.assign(settings, msg.settings);
        resetUi(); hideModal(); showScreen("lobby"); renderLobby(msg.players); break;
      case "start": onGameStart(); break;
      case "state": view = msg.s; renderGame(); touchSession(); break;
      case "log": appendLog(msg.html, msg.cls); break;
      case "fx": playFx(msg.kind, msg.data || {}); break;
      case "ask": showRequest(msg.req, (ans) => send(net.hostConn, { t: "answer", id: msg.id, ans })); break;
      case "over": showGameOver(msg.msg); break;
      case "chat": addChat(msg); break;
    }
  }

  // =================================================================
  //  Chat: two rooms, "all" (everyone) and "team" (your teammates).
  //  The host relays every message, so a client can't send team chat
  //  to the other team.
  // =================================================================
  const chat = { room: "all", lines: [], unread: { all: false, team: false } };
  function hostChat(fromId, room, text) {
    const from = lobby.find((x) => x.id === fromId);
    text = String(text ?? "").replace(/\s+/g, " ").trim().slice(0, 200);
    if (!from || !text) return;
    room = room === "team" ? "team" : "all";
    if (room === "team" && from.team == null) return; // free-for-all: no team to talk to
    const msg = { t: "chat", room, from: { id: from.id, name: from.name, color: from.color }, text };
    for (const p of lobby) {
      if (room === "team" && p.team !== from.team) continue;
      if (p.kind === "remote") send(p.conn, msg);
      else if (p.kind === "host") addChat(msg);
    }
  }
  function sendChat(text) {
    text = String(text ?? "").trim();
    if (!text) return;
    if (net.role === "host") hostChat(net.myId, chat.room, text);
    else send(net.hostConn, { t: "chat", room: chat.room, text });
  }
  function addChat(msg) {
    chat.lines.push(msg);
    if (chat.lines.length > 300) chat.lines.shift();
    if (msg.room !== chat.room) chat.unread[msg.room] = true;
    if (!chatOpen()) { chat.unseen = (chat.unseen || 0) + 1; }
    floatChat(msg);
    renderChat();
  }
  // A new message floats up from the bottom of the screen and fades away.
  function floatChat(msg) {
    const layer = $("#chat-floats"); if (!layer) return;
    const d = el("div", "chat-float" + (msg.room === "team" ? " team" : "") + (msg.from.id === net.myId ? " mine" : ""),
      `${msg.room === "team" ? "<i>[team]</i> " : ""}<b style="color:${esc(msg.from.color)}">${esc(msg.from.name)}</b>: ${esc(msg.text)}`);
    d.style.animationDuration = `${16 + Math.min(6, msg.text.length / 30)}s`; // slow, longer messages slower still
    // Tied to the page, not the window: it starts at the bottom of what you're looking at and scrolls with the site.
    layer.style.height = `${document.documentElement.scrollHeight}px`;
    d.style.top = `${window.scrollY + window.innerHeight - 10}px`;
    d.addEventListener("animationend", () => d.remove());
    layer.appendChild(d);
  }
  const chatOpen = () => !$("#chat-panel")?.classList.contains("hidden");
  function setChatOpen(open) {
    $("#chat-panel").classList.toggle("hidden", !open);
    if (open) { chat.unseen = 0; renderChat(); const box = $("#chat-lines"); box.scrollTop = box.scrollHeight; $("#chat-input").focus(); }
    else renderChat();
  }
  function clearChat() { chat.lines = []; chat.unread = { all: false, team: false }; chat.room = "all"; chat.unseen = 0; renderChat(); }
  function renderChat() {
    const box = $("#chat-lines"); if (!box) return;
    const badge = $("#chat-badge");
    badge.textContent = chat.unseen > 99 ? "99+" : String(chat.unseen || 0);
    badge.classList.toggle("hidden", !chat.unseen);
    const myTeam = me()?.team ?? (net.lobbyPlayers || []).find((p) => p.id === net.myId)?.team ?? lobby.find((p) => p.id === net.myId)?.team ?? null;
    if (myTeam == null && chat.room === "team") chat.room = "all";
    for (const b of document.querySelectorAll(".chat-tab")) {
      const r = b.dataset.room;
      b.classList.toggle("active", r === chat.room);
      b.classList.toggle("unread", !!chat.unread[r] && r !== chat.room);
      if (r === "team") {
        b.disabled = myTeam == null;
        b.title = myTeam == null ? "No teams in this game" : "Only your team sees these";
      }
    }
    chat.unread[chat.room] = false;
    $("#chat-input").placeholder = chat.room === "team" ? "Say something to ur team..." : "Say something to everyone...";
    const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 20;
    box.innerHTML = "";
    const lines = chat.lines.filter((m) => m.room === chat.room);
    if (!lines.length) box.append(el("div", "chat-empty", chat.room === "team" ? "No team messages yet." : "No messages yet."));
    for (const m of lines) {
      box.append(el("div", "chat-line" + (m.from.id === net.myId ? " mine" : ""),
        `<b style="color:${esc(m.from.color)}">${esc(m.from.name)}</b>: ${esc(m.text)}`));
    }
    if (atBottom || lines[lines.length - 1]?.from.id === net.myId) box.scrollTop = box.scrollHeight;
  }

  function hostGone() {
    if (net.role !== "client" || net.hostLost) return;
    net.hostLost = true;
    const s = loadSession();
    if (!s || s.code !== net.code) return showHostLeft();
    net.myId = null; // no heartbeat while reconnecting
    reconnectLoop(s, 0);
  }
  // Lost the host: try to get back in a few times before giving up.
  const RECONNECT_TRIES = 8;
  function reconnectLoop(s, n) {
    if (n >= RECONNECT_TRIES) return showHostLeft();
    const box = openModal("Connection lost");
    box.append(el("div", "modal-title", "🔌 Connection lost"),
      el("div", "modal-sub", `Reconnecting… (try ${n + 1} of ${RECONNECT_TRIES})`));
    try { net.peer?.destroy(); } catch (e) { /* ignore */ }
    joinGame(s.name, s.code, { id: s.id, token: s.token }, () => setTimeout(() => reconnectLoop(s, n + 1), 3000));
  }
  function showHostLeft() {
    const box = openModal("Connection lost");
    const btn = el("button", "btn", "Back to start");
    btn.onclick = () => location.reload();
    box.append(el("div", "modal-title", "😢 Lost the connection to the host."),
      el("div", "modal-sub", "If the game is still going, you can rejoin from the start screen."), btn);
  }

  // =================================================================
  //  UI: requests from the engine (turn / defend / pop-ups)
  // =================================================================
  // ---- Turn timer: every decision (your turn, defending, pop-ups) has turnSeconds (60). ----
  // With 5 seconds left the countdown sound plays; at 0 the safe default is sent for you.
  const TURN_SECONDS = C.turnSeconds ?? 30;
  const timer = { id: null, end: 0, warned: false };
  function startTurnTimer(req) {
    stopTurnTimer();
    timer.end = Date.now() + TURN_SECONDS * 1000; timer.warned = false;
    timer.id = setInterval(() => tickTurnTimer(req), 200);
  }
  function stopTurnTimer() {
    if (timer.id) clearInterval(timer.id);
    timer.id = null;
    $("#hint .turn-timer")?.remove();
  }
  function tickTurnTimer(req) {
    if (!ui.done || ui.req !== req) return stopTurnTimer();
    const ms = timer.end - Date.now();
    if (ms <= 5000 && !timer.warned) { timer.warned = true; try { window.SFX?.play("countdown_timer"); } catch (e) {} }
    if (ms <= 0) return turnTimedOut(req);
    showTurnTimer();
  }
  // Out of time: the turn passes, an attack is taken unblocked, pop-ups get their "do nothing" answer.
  function turnTimedOut(req) {
    stopTurnTimer();
    const ans = req.kind === "turn" ? { type: "timeout" }
      : req.kind === "defend" ? { armor: [] }
      : req.kind === "exchange" ? { hp: req.hp, mp: req.mp, gold: req.gold }
      : req.kind === "pickCard" ? { card: req.cards?.[0] }
      : req.kind === "buyOffer" ? { buy: false }
      : {};
    ui.done?.(ans);
  }
  // Seconds left, shown at the end of the bar under the battlefield.
  function showTurnTimer() {
    if (!timer.id) return;
    const h = $("#hint");
    let s = h.querySelector(".turn-timer");
    if (!s) { s = el("span", "turn-timer"); h.append(s); }
    const left = Math.max(0, Math.ceil((timer.end - Date.now()) / 1000));
    s.textContent = `⏱ ${left}s`;
    s.classList.toggle("low", left <= 5);
  }

  function resetUi() { stopTurnTimer(); ui.req = null; ui.done = null; ui.mode = "idle"; ui.selected = null; ui.combo = []; ui.target = null; ui.defend = null; ui.discard = new Set(); }

  function showRequest(req, respond) {
    ui.req = req;
    ui.done = (ans) => { resetUi(); hideModal(); renderGame(); respond(ans); };
    ui.selected = null; ui.combo = [];
    startTurnTimer(req);
    if (req.kind === "turn") { ui.mode = "pick"; renderGame(); }
    else if (req.kind === "defend") {
      ui.mode = "defend"; ui.defend = { req, chosen: new Set(), seq: ++defendSeq };
      try { window.SFX?.play("your_turn_alert"); } catch (e) {} // you're under attack: your move
      renderGame();
    }
    else if (req.kind === "exchange") showExchangeModal(req);
    else if (req.kind === "pickCard") showPickCardModal(req);
    else if (req.kind === "buyOffer") showBuyModal(req);
  }

  const me = () => view?.players.find((p) => p.id === net.myId);
  const inMyHand = (c) => (me()?.hand || []).some((x) => x.uid === c.uid);
  const viewPlayer = (id) => view?.players.find((p) => p.id === id);

  function cardRow(cards, animate, step = 0.12, sound = false) {
    const row = el("div", "stage-cards");
    if (sound) cards.forEach((_, i) => setTimeout(() => window.SFX?.cardSound(), (i * step + 0.2) * 1000));
    cards.forEach((c, i) => {
      if (i) row.append(el("span", "plus", "+"));
      const ce = stageCardEl(c);
      // Battlefield cards are a fixed size with their text cut short: hover for all of it.
      ce.onmouseenter = () => showCardDetail(c);
      ce.onmouseleave = () => showCardDetail(null);
      if (animate) { ce.classList.add("deal-in"); ce.style.animationDelay = `${i * step}s`; }
      row.append(ce);
    });
    return row;
  }

  // Exchange: the card on the left; HP, MP and $ in one bar, with +10/+1 above and -1/-10 below MP and $.
  // HP takes up the difference (1 HP = 1 MP = $1), so the total never changes and HP stays at least 1.
  function showExchangeModal(req) {
    const box = openModal("Exchange");
    const total = req.hp + req.mp + req.gold;
    const v = { mp: req.mp, gold: req.gold };
    const hpOf = () => total - v.mp - v.gold;
    // The value stat k can be moved to, keeping the others fixed and HP between 1 and its cap.
    const clampFor = (k, want) => {
      const other = k === "mp" ? v.gold : v.mp;
      const lo = Math.max(0, total - other - req.caps.hp), hi = Math.min(req.caps[k], total - other - 1);
      return Math.max(lo, Math.min(hi, want));
    };
    const grid = el("div", "xchg-grid");
    const cells = {}, btns = [];
    const stepBtn = (k, d) => {
      const b = el("button", "xchg-step", (d > 0 ? "+" : "−") + Math.abs(d));
      b.type = "button";
      b.onclick = () => { v[k] = clampFor(k, v[k] + d); upd(); };
      btns.push({ b, k, d });
      return b;
    };
    // rows: +10, +1, the bar, -1, -10; columns: HP (no buttons), MP, $
    for (const d of [10, 1]) grid.append(el("div"), stepBtn("mp", d), stepBtn("gold", d));
    for (const [k, label] of [["hp", "HP"], ["mp", "MP"], ["gold", "$"]]) {
      const c = el("div", `xchg-stat xchg-${k}`, `<span class="xchg-label">${label}</span><span class="xchg-val"></span>`);
      cells[k] = c.querySelector(".xchg-val");
      grid.append(c);
    }
    for (const d of [-1, -10]) grid.append(el("div"), stepBtn("mp", d), stepBtn("gold", d));

    const card = CARDS.find((c) => c.id === "exchange");
    const body = el("div", "xchg");
    if (card) body.append(cardEl({ ...card, uid: -1 }, false));
    body.append(grid);
    const ok = el("button", "btn big", "Exchange");
    ok.onclick = () => ui.done({ hp: hpOf(), mp: v.mp, gold: v.gold });
    const reset = el("button", "btn", "Reset");
    reset.onclick = () => { v.mp = req.mp; v.gold = req.gold; upd(); };
    const row = el("div", "exchange-row"); row.append(ok, reset);
    const upd = () => {
      const now = { hp: hpOf(), mp: v.mp, gold: v.gold };
      for (const k of ["hp", "mp", "gold"]) {
        cells[k].textContent = now[k];
        cells[k].className = "xchg-val" + (now[k] > req[k] ? " up" : now[k] < req[k] ? " down" : "");
      }
      for (const { b, k, d } of btns) b.disabled = clampFor(k, v[k] + d) === v[k];
      ok.disabled = now.mp === req.mp && now.gold === req.gold;
    };
    box.append(el("div", "modal-sub", "1 HP = 1 MP = $1 · HP makes up the difference"), body, row);
    upd();
  }

  // Pick one of your cards (used by Sell).
  function showPickCardModal(req) {
    const self = me();
    const box = openModal(req.title || "Pick a card");
    const row = el("div", "hand"); row.style.minHeight = "auto"; row.style.justifyContent = "center";
    let chosen = null;
    const btn = el("button", "btn big", "Sell"); btn.disabled = true;
    for (const c of (self?.hand || []).filter((x) => req.cards.includes(x.uid))) {
      const ce = cardEl(c, true);
      ce.appendChild(el("div", "price", `💰 ${priceOf(c)} gold`));
      ce.onclick = () => { row.querySelectorAll(".selected").forEach((x) => x.classList.remove("selected")); ce.classList.add("selected"); chosen = c.uid; btn.disabled = false; };
      row.appendChild(ce);
    }
    btn.onclick = () => chosen != null && ui.done({ card: chosen });
    box.append(el("div", "modal-sub", "They must take it and pay its price."), row, btn);
  }

  // Buy: a random card from the enemy's hand, revealed to you only.
  function showBuyModal(req) {
    const self = me(), seller = viewPlayer(req.seller);
    const box = openModal("Buy");
    const ce = cardEl(req.card, true);
    ce.appendChild(el("div", "price", `💰 ${req.price} gold`));
    const row = el("div", "hand"); row.style.minHeight = "auto"; row.style.justifyContent = "center"; row.append(ce);
    const yes = el("button", "btn big", `Buy for ${req.price} gold`);
    yes.onclick = () => ui.done({ buy: true });
    const no = el("button", "btn", "Don't buy");
    no.onclick = () => ui.done({ buy: false });
    const btns = el("div", "exchange-row"); btns.append(yes, no);
    box.append(el("div", "modal-sub", `${seller ? esc(seller.name) : "They"} could sell you this. You have ${self?.gold ?? 0} gold.`), row, btns);
  }

  function onHandClick(card) {
    const self = me();
    if (ui.mode === "defend" && ui.defend) {
      if (!ui.defend.req.usable.includes(card.uid)) return flash();
      const ch = ui.defend.chosen;
      if (ch.has(card.uid)) {
        ch.delete(card.uid);
        // Took the Null Ward back: drop armor that only fit because the element was gone.
        if (card.neutralize) {
          const keep = new Set(validArmor(pickedArmor(), defElement()).map((c) => c.uid));
          for (const c of pickedArmor()) if (!keep.has(c.uid)) ch.delete(c.uid);
        }
      }
      else if (ui.defend.req.oneDefense && ch.size >= 1) return flash(); // Flash: only one card
      else if (isGuard(card)) {
        if (mpCost([...pickedGuards(), card]) > (self?.mp ?? 0)) return flash(); // not enough MP
        ch.add(card.uid);
      } else if (turnsAttack(card)) {
        if (pickedTurners().length) return flash(); // one reflect / bounce is enough
        ch.add(card.uid);
      } else if (canStack([...pickedArmor(), card], card.neutralize ? "none" : defElement())) ch.add(card.uid);
      else {
        // Armor that only works once the element is stripped: pick a held Null Ward with it.
        const nul = nullHelper(card);
        if (!nul) return flash(); // mixed elements can't be stacked against this attack
        ch.add(nul.uid); ch.add(card.uid);
      }
      return renderGame();
    }
    if (!ui.req || ui.req.kind !== "turn" || !self) return;
    if (ui.mode === "discard") {
      if (!canDiscard(card) || !inMyHand(card)) return flash();
      ui.discard.has(card.uid) ? ui.discard.delete(card.uid) : ui.discard.add(card.uid);
      return renderGame();
    }
    if (ui.mode === "target" && ui.selected?.uid === card.uid) { ui.mode = "pick"; ui.selected = null; ui.combo = []; ui.target = null; return renderGame(); }
    if (ui.mode === "target" && ui.selected?.type === "weapon" && (isAddon(card) || isBoost(card))) {
      const i = ui.combo.findIndex((c) => c.uid === card.uid);
      if (i >= 0) ui.combo.splice(i, 1);
      else if (isAddon(card) && !addonFits(card, ui.selected)) return flash(); // +ATK add-ons don't go on %-attack weapons
      else if (isBoost(card) && !boostFits(card, ui.selected)) return flash(); // Aura / Mirage: single-target weapons only
      else if (isBoost(card) && mpCost([...ui.combo, card]) > self.mp) return flash(); // not enough MP
      else ui.combo.push(card);
      return renderGame();
    }
    if (!canUse(self, card)) return flash(card.type === "armor" ? "Armor is used when you're attacked." : "You can't use that right now.");
    // Select the card and aim it straight away: attacks at a random enemy,
    // buffs at yourself. Click another player to re-aim, then click your side
    // of the battlefield (or the aimed player) to go.
    ui.combo = [];
    ui.mode = "target"; ui.selected = card;
    ui.target = defaultTarget(self, card);
    if (ui.target != null) { try { window.SFX?.play("target"); } catch (e) {} } // aimed automatically: same sound as aiming by hand
    renderGame();
  }

  function defaultTarget(self, card) {
    if (cardTarget(card) === "self") return self.id;
    if (!needsChosenTarget(card)) return null; // hits everyone / all enemies: no single aim
    const pool = view.players.filter((p) => isValidTarget(self, card, p) && !sameTeam(self, p));
    const fallback = view.players.filter((p) => isValidTarget(self, card, p));
    return pick(pool.length ? pool : fallback)?.id ?? null;
  }

  function onPlayerClick(t) {
    if (ui.mode !== "target" || !isValidTarget(me(), ui.selected, t)) return;
    if (ui.target === t.id) return confirmPlay(); // clicking the aimed player again = go
    ui.target = t.id;
    renderGame();
  }

  // Lock in the chosen armor (none = take the hit).
  function confirmDefend() {
    if (ui.mode !== "defend" || !ui.defend) return;
    ui.done({ armor: [...ui.defend.chosen] });
  }

  // What the chosen armor would do against the incoming attack.
  // Picked armor / defensive miracles, in the order clicked.
  // Dream: as they *look* (dreamView), so the preview ("DEF 5: you take 2", "FULLY BLOCKED!")
  // never gives a disguise away. The real values only show when the hit lands.
  function pickedCards() {
    const mine = [...(me()?.hand || []), ...(me()?.miracles || [])];
    return [...ui.defend.chosen].map((u) => mine.find((c) => c.uid === u)).filter(Boolean).map(dreamView);
  }
  const pickedArmor = () => pickedCards().filter((c) => blocks(c) && !turnsAttack(c));
  const pickedTurners = () => pickedCards().filter(turnsAttack);
  // The attack's element as you'll face it (none, once you've picked a Null Ward).
  const defElement = () => (pickedArmor().some((c) => c.neutralize) ? "none" : ui.defend.req.element);
  const pickedGuards = () => pickedCards().filter(isGuard);
  // An unpicked Null Ward in your hand that would let `card` join your defense, if any.
  function nullHelper(card) {
    if (ui.defend.req.oneDefense || !blocks(card) || card.neutralize) return null;
    const nul = (me()?.hand || []).find((c) => c.neutralize && ui.defend.req.usable.includes(c.uid) && !ui.defend.chosen.has(c.uid));
    return nul && canStack([...pickedArmor(), nul, card], "none") ? nul : null;
  }
  function defendSummary() {
    const { req } = ui.defend;
    const guards = pickedGuards();
    const turners = pickedTurners();
    const cards = [...validArmor(pickedArmor(), defElement()), ...turners, ...guards];
    if (req.statusOnly && !cards.length) return { cards, html: `➜ ${esc(req.affliction || "it")}` };
    if (req.statusOnly && guards.some((g) => g.guard.stop)) return { cards, html: "DEF: BLOCKS THE MIRACLE!" };
    if (turners.some((c) => c.blockVs) && !turners.some((c) => reflectsVs(c, req.magic) || c.bounceVs)) return { cards, html: "DEF: BLOCKS THE MIRACLE!" };
    if ((turners.some((c) => c.bounceVs) || guards.some((g) => g.guard.bounce)) && !cards.some((c) => reflectsVs(c, req.magic)) && !guards.some((g) => g.guard.reflect))
      return { cards, html: "🎯 BOUNCE! (random player)" };
    if ((cards.some((c) => reflectsVs(c, req.magic)) || guards.some((g) => g.guard.reflect)) && !req.reflected) return { cards, html: "💠 REFLECT!" };
    const b = guards.some((g) => g.guard.stop) ? req.power
      : cards.reduce((s, c) => s + (blocks(c) ? armorValue(c) : c.guard?.defense || 0), 0);
    const take = Math.max(0, req.power - b);
    const darkKill = defElement() === "dark" && (take > 0 || cards.some((c) => c.element === "dark" && !isRing(c)));
    if (darkKill) return { cards, html: cards.length ? `DEF ${b}: 🌑 you'll be K.O.'d!` : "🌑 you'll be K.O.'d!" };
    return { cards, html: take === 0 ? `DEF ${b}: FULLY BLOCKED!` : cards.length ? `DEF ${b}: you take ${take}` : `you take ${take}` };
  }

  // Use the selected card on the aimed target.
  function confirmPlay() {
    if (ui.mode !== "target" || !ui.selected) return;
    const self = me();
    const needs = needsChosenTarget(ui.selected) && !ui.combo.some((c) => c.makeArea); // Mirage hits everyone
    const t = ui.target != null ? viewPlayer(ui.target) : null;
    if (needs && !isValidTarget(self, ui.selected, t)) return flash("Pick a target first.");
    ui.done({ type: "use", card: ui.selected.uid, target: allowsChosenTarget(ui.selected) ? ui.target : undefined, extras: ui.combo.map((c) => c.uid) });
  }

  // Invalid click: briefly flash the bar red (it keeps saying whose turn it is).
  function flash() {
    try { window.SFX?.play("alert"); } catch (e) { /* ignore */ } // not allowed
    const h = $("#hint"); h.classList.remove("warn"); void h.offsetWidth; h.classList.add("warn");
    setTimeout(() => h.classList.remove("warn"), 600);
  }

  // =================================================================
  //  Visual effects
  // =================================================================
  const playerEls = new Map();
  let lastPlay = null, stageKey = null, playSeq = 0, defendSeq = 0;
  // Cards already shown in your hand, mapped to when their draw animation
  // started, so new draws can be spotted and re-renders don't cut it short.
  const seenHand = new Map();
  // Dream: a card you were given while dreaming shows in an orange haze, as what it *looks* like.
  const dreamingNow = () => { const s = me(); return !!(s && hasStatusFlag(s, "dream")); };
  function dreamView(c) {
    if (!c?.dreamt || !dreamingNow() || dreamRevealed.has(c.uid)) return c;
    return c.disguise ? { ...c.disguise, uid: c.uid, _haze: true } : { ...c, _haze: true };
  }
  const dreamRevealed = new Set(); // played dream cards already unmasked on the battlefield
  // Your own dream cards on the battlefield: shown hazy as they looked, then the haze lifts.
  // If it was a disguise, it turns into the real card with an eerie sigh.
  function dreamReveal(row, cards, delay) {
    if (!dreamingNow()) return;
    const els = [...row.querySelectorAll(":scope > .card")];
    cards.forEach((c, i) => {
      if (!c?.dreamt || dreamRevealed.has(c.uid) || !els[i]) return;
      dreamRevealed.add(c.uid);
      const shown = c.disguise ? { ...c.disguise, uid: c.uid, _haze: true } : { ...c, _haze: true };
      const fake = stageCardEl(shown);
      els[i].replaceWith(fake);
      setTimeout(() => {
        if (!fake.isConnected) return;
        if (c.disguise) {
          const real = stageCardEl(c);
          real.classList.add("dream-unmask");
          fake.replaceWith(real);
          try { window.SFX?.play("dream_illusion"); } catch (e) { /* ignore */ }
        } else fake.classList.add("dream-clear");
      }, delay);
    });
  }
  const DRAW_MS = 300; // one card's draw animation; cards are drawn one after another
  let drawQueueEnd = 0;  // when the last queued draw animation finishes
  let turnKey = null; // whose turn the battlefield is showing

  function centerOf(e) {
    const r = e.getBoundingClientRect();
    return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
  }
  function floatText(id, text, cls) {
    const e = playerEls.get(id), c = e && centerOf(e);
    if (!c) return;
    const f = el("div", "float " + cls, esc(text));
    f.style.left = c.x + "px"; f.style.top = c.y + "px";
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 1200);
  }
  function pulse(id, cls) {
    const e = playerEls.get(id);
    if (!e) return;
    e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls);
    setTimeout(() => e.classList.remove(cls), 650);
  }
  function flyBetween(fromEl, toEl, html, cls, duration) {
    const s = fromEl && centerOf(fromEl), t = toEl && centerOf(toEl);
    if (!s || !t) return;
    const p = el("div", cls, html);
    document.body.appendChild(p);
    const anim = p.animate([
      { transform: `translate(${s.x}px, ${s.y}px) scale(.5) rotate(0deg)`, opacity: 0.6 },
      { transform: `translate(${t.x}px, ${t.y}px) scale(1.3) rotate(360deg)`, opacity: 1 },
    ], { duration, easing: "ease-in" });
    anim.onfinish = () => p.remove();
  }

  // Play a recorded sound from sounds/ (only on this screen).
  const sfx = (name) => { try { window.SFX?.play(name); } catch (e) { /* ignore */ } };

  function playFx(kind, d) {
    if (d.sound) sfx(d.sound); // an event's own sound replaces the usual one below
    switch (kind) {
      case "play":
        lastPlay = { ...d, seq: ++playSeq, defense: {}, shown: false, shownDef: {} };
        renderStage();
        flyBetween(playerEls.get(d.player), (stageSides().mine(d.player) || !me() ? $("#stage-left") : $("#stage-right")), "🃏", "projectile", 380);
        break;
      case "result":
        // What a card used on yourself / a teammate did, under the card.
        if (lastPlay) { lastPlay.result = d.text; renderStage(); }
        break;
      case "demon": {
        const dm = DEMONS.find((x) => x.id === d.demon);
        if (!dm) break;
        const evil = !dm.boost; // the Lucky Sprite is good news: no laugh
        lastPlay = {
          player: d.target, targets: [], seq: ++playSeq, defense: {}, shown: false, shownDef: {},
          label: `is visited by a ${dm.name}!`,
          cards: [{ id: "demon-" + dm.id, name: dm.name, type: "demon", element: evil ? "dark" : "light", art: dm.icon, desc: dm.desc, uid: ++playSeq * -1 }],
        };
        renderStage();
        if (evil) { try { window.SFX?.laughSound(); } catch (e) {} }
        break;
      }
      case "defend":
        // The defender's cards: shown one by one before the hit lands.
        if (lastPlay && (lastPlay.targets || []).includes(d.target)) {
          lastPlay.defense[d.target] = { cards: d.cards || [], amount: d.amount, reflected: !!d.reflected, accepted: !!d.accepted };
          renderStage();
        }
        break;
      case "trade": {
        // Buy / Sell: the card and its price shown on the other player's side of the battlefield.
        const on = d.shownOn ?? d.seller;
        if (lastPlay && (lastPlay.targets || []).includes(on)) {
          lastPlay.defense[on] = { trade: { card: d.card, price: d.price, status: d.status } };
          renderStage();
        }
        if (d.status === "bought" || d.status === "forced") { try { window.SFX?.cardSound(); } catch (e) {} }
        break;
      }
      case "steal":
        // A stolen card: shown face up where the victim's defense would be.
        if (lastPlay && (lastPlay.targets || []).includes(d.target)) {
          lastPlay.defense[d.target] = { stolen: d.cards || [], by: d.by };
          renderStage();
        }
        break;
      case "bomba": {
        // BOMBA goes off: flash, fireball from the holder's box, shockwaves, sparks, screen shake, a deep boom.
        try { window.SFX?.boomSound(); } catch (e) {}
        const who = viewPlayer(d.target);
        const box = playerEls.get(d.target)?.getBoundingClientRect();
        const x = box ? box.left + box.width / 2 : innerWidth / 2, y = box ? box.top + box.height / 2 : innerHeight / 2;
        document.getElementById("boom-fx")?.remove();
        const ov = el("div", "", "");
        ov.id = "boom-fx";
        ov.style.setProperty("--bx", x + "px"); ov.style.setProperty("--by", y + "px");
        let sparks = "";
        for (let i = 0; i < 26; i++) {
          const ang = Math.random() * Math.PI * 2, dist = 160 + Math.random() * 380;
          sparks += `<i class="boom-spark" style="--dx:${Math.cos(ang) * dist}px;--dy:${Math.sin(ang) * dist}px;--d:${(0.7 + Math.random() * 0.7).toFixed(2)}s;--s:${(6 + Math.random() * 10).toFixed(0)}px"></i>`;
        }
        ov.innerHTML = `<div class="boom-flash"></div><div class="boom-ball"></div><div class="boom-ring"></div><div class="boom-ring r2"></div>
          ${sparks}<div class="boom-smoke"></div>
          <div class="boom-text"><div class="boom-title">💥 BOMBA! 💥</div><div class="boom-sub">${who ? nm(who) : "Someone"} blew up!</div></div>`;
        document.body.appendChild(ov);
        const pg = document.getElementById("page"); pg?.classList.remove("boom-shake"); void pg?.offsetWidth; pg?.classList.add("boom-shake");
        setTimeout(() => { ov.remove(); pg?.classList.remove("boom-shake"); }, 3400);
        break;
      }
      case "darkko": {
        // Dark K.O.: an ominous sound and darkness creeping over the whole screen for a few seconds.
        sfx("damage_dark");
        const who = viewPlayer(d.target);
        document.getElementById("dark-fx")?.remove();
        const ov = el("div", "", `<div class="dark-eyes"><span></span><span></span></div><div class="dark-text">${who ? nm(who) : "They"} should have defended.</div>`);
        ov.id = "dark-fx";
        document.body.appendChild(ov);
        setTimeout(() => ov.remove(), 6200);
        break;
      }
      case "roll":
        // A %-attack's roll against one target: mark the slot, pop a word over the player, play a sound.
        sfx(d.hit ? "hit" : "miss");
        if (lastPlay && (lastPlay.targets || []).includes(d.target) && !lastPlay.defense[d.target]?.cards) {
          lastPlay.defense[d.target] = d.hit ? { hitRoll: true } : { miss: true };
          renderStage();
        }
        if (!d.hit) floatText(d.target, "MISS!", "miss");
        break;
      case "strike": flyBetween(playerEls.get(d.from), playerEls.get(d.to), esc(d.icon), "projectile", 420); break;
      case "reflect":
        sfx("reflect");
        flyBetween(playerEls.get(d.from), playerEls.get(d.to), "💠", "projectile", 420); break;
      case "bounce":
        sfx("bounce");
        flyBetween(playerEls.get(d.from), playerEls.get(d.to), "🎯", "projectile", 520); break;
      case "damage":
        // Unblocked damage: "taking damage" when it's you, "hit" when it's someone else.
        sfx(d.target === net.myId ? "taking_damage" : "hit");
        floatText(d.target, `-${d.amount}`, "dmg"); pulse(d.target, "shake");
        break;
      case "heal": if (d.amount > 0) { if (!d.sound) sfx("gain_hp"); floatText(d.target, `+${d.amount}`, "heal"); pulse(d.target, "glow"); } break;
      case "block": floatText(d.target, `DEF ${d.amount}`, "block"); break;
      case "nodmg": sfx("full_block_sound"); setTimeout(() => floatText(d.target, "BLOCKED!", "miss"), 250); break;
      case "status": floatText(d.target, d.icon, "status"); break;
      case "stat": floatText(d.target, d.text, d.cls || "status"); break; // e.g. "+5 MP" during an Exchange
      case "ko":
        setTimeout(() => { floatText(d.target, "K.O.!", "ko"); pulse(d.target, "shake"); }, 300);
        setTimeout(() => sfx("dying_sound"), C.koSoundDelay ?? 700); // a short pause after the fatal hit, then the K.O. sound
        break;
    }
  }

  // =================================================================
  //  Rendering
  // =================================================================
  function showScreen(name) {
    for (const s of ["start", "lobby", "game"]) $(`#${s}-screen`).classList.toggle("hidden", s !== name);
    document.body.classList.toggle("in-game", name === "game"); // hides the banner and menu bar
    setBadge(net.code && name !== "start" ? `ROOM: ${net.code}` : "");
    if (name !== "game") document.body.classList.remove("apocalypse");
    $("#fake-loader").classList.toggle("hidden", name === "game"); // joke loader goes away once the battle starts
    $("#chat-toggle").classList.toggle("hidden", name === "start"); // chat is there once you're in a room
    if (name === "start") $("#chat-panel").classList.add("hidden");
  }
  function winTitle(title, onClose) {
    const t = el("div", "win-title", `<span>${esc(title)}</span>`);
    const x = el("span", "x", "×");
    if (onClose) x.onclick = onClose; else x.style.visibility = "hidden";
    t.append(x);
    return t;
  }
  function openModal(title = "Sketch") {
    $("#modal").classList.remove("hidden");
    const b = $("#modal-box"); b.innerHTML = "";
    b.append(winTitle(title));
    return b;
  }
  // Room / turn info shows in the banner, and in the game bar during a match.
  function setBadge(text) { $("#room-badge").textContent = text; $("#game-badge").textContent = text; }

  // "← Leave match": ask first, then go back to the start screen. Uses the info
  // window so it never replaces a pending attack/defend prompt in the game modal.
  // Leave the match or lobby and go back to the main menu (asks first).
  function confirmLeave() {
    const inLobby = !$("#lobby-screen").classList.contains("hidden");
    const box = openInfo(inLobby ? "Leave room" : "Leave match");
    const host = net.role === "host";
    const leave = el("button", "btn big", "Leave");
    leave.onclick = () => { clearSession(); location.reload(); }; // a fresh page is the main menu
    const stay = el("button", "btn", "Stay");
    stay.onclick = closeInfo;
    const btns = el("div", "leave-btns");
    btns.append(stay, leave);
    box.append(el("div", "modal-title", inLobby ? "Leave this room?" : "Leave this match?"),
      el("div", "modal-sub", inLobby
        ? (host ? "You're the host, so the room closes for everyone." : "You'll go back to the main menu. You can join again with the room code.")
        : host ? "You're the host, so the match ends for everyone."
        : "A bot takes over your seat, and you can't come back to this match."),
      btns);
  }
  // Home: back to the main menu from anywhere (leaving a room or match asks first).
  function goHome() {
    closeInfo();
    if (!$("#start-screen").classList.contains("hidden")) return window.scrollTo(0, 0); // already there
    confirmLeave();
  }

  function hideModal() { $("#modal").classList.add("hidden"); }
  function setStartStatus(t) { $("#start-status").textContent = t; }
  function setLobbyStatus(t) { $("#lobby-status").textContent = t; }
  function clearLog() { $("#log").innerHTML = ""; }
  // Fog: you can't see what others are doing. Log lines that don't involve you are hidden.
  const fogged = () => { const s = me(); return !!(s && s.alive && hasStatusFlag(s, "blind")); };
  function appendLog(html, cls = "") {
    const self = me();
    if (fogged() && cls !== "big" && !String(html).includes(`>${esc(self.name)}</b>`)) html = "🌫️ …";
    const box = $("#log");
    box.appendChild(el("div", "log-line " + (cls || ""), html));
    box.scrollTop = box.scrollHeight;
    // Log closed: count the new lines on the 📜 Log button.
    if (!logOpen()) { logUnread++; const b = $("#log-badge"); if (b) { b.textContent = logUnread > 99 ? "99+" : logUnread; b.classList.remove("hidden"); } }
  }
  // The battle log is a pop-up, opened and closed with the 📜 Log button in the game bar.
  let logUnread = 0;
  const logOpen = () => !$("#log-box")?.classList.contains("hidden");
  function setLogOpen(open) {
    $("#log-box").classList.toggle("hidden", !open);
    $("#log-toggle").classList.toggle("on", open);
    if (open) { logUnread = 0; $("#log-badge").classList.add("hidden"); const l = $("#log"); l.scrollTop = l.scrollHeight; }
  }

  function resetBoard() {
    $("#players").innerHTML = ""; playerEls.clear();
    lastPlay = null; stageKey = null; seenHand.clear(); drawQueueEnd = 0; turnKey = null;
    $("#stage-left").innerHTML = ""; $("#stage-right").innerHTML = "";
  }
  function onGameStart() {
    resetUi(); clearLog(); hideModal(); resetBoard(); showScreen("game"); bumpCounter(); renderChat();
  }

  function renderLobby(players) {
    const isHost = net.role === "host";
    const apoc = $("#apoc-select");
    apoc.value = String(settings.apocalypseTurn || 0);
    apoc.disabled = !isHost;
    apoc.onchange = () => { settings.apocalypseTurn = +apoc.value; broadcastLobby(); };
    $("#room-code").textContent = net.code || (isHost ? "…" : "");
    $("#lobby-host-controls").classList.toggle("hidden", !isHost);
    $("#lobby-wait").classList.toggle("hidden", isHost);
    const list = $("#lobby-list"); list.innerHTML = "";
    for (const p of players) {
      const tr = el("tr");
      const badge = p.kind === "ai" ? "🤖 Bot" : p.kind === "host" ? "👑 Host" : "🌐 Online";
      tr.innerHTML = `<td><span class="dot" style="background:${p.color}"></span></td>
        <td><b>${esc(p.name)}</b>${p.id === net.myId ? " <i>(you)</i>" : ""}</td><td>${badge}</td>`;
      const tdTeam = el("td"), tdAct = el("td");
      if (isHost) {
        const sel = el("select");
        sel.innerHTML = `<option value="">Solo</option>` + [1, 2, 3, 4].map((n) => `<option value="${n}">Team ${n}</option>`).join("");
        sel.value = p.team == null ? "" : String(p.team);
        sel.onchange = () => { const lp = lobby.find((x) => x.id === p.id); if (lp) { lp.team = sel.value === "" ? null : +sel.value; broadcastLobby(); } };
        tdTeam.append(sel);
        if (p.kind !== "host") {
          const rm = el("button", "btn small", p.kind === "ai" ? "Remove" : "Kick");
          rm.onclick = () => {
            const lp = lobby.find((x) => x.id === p.id);
            if (!lp) return;
            if (lp.kind === "remote") { lp.gone = true; send(lp.conn, { t: "reject", reason: "You were removed by the host." }); setTimeout(() => lp.conn.close(), 300); }
            lobby = lobby.filter((x) => x !== lp);
            broadcastLobby();
          };
          tdAct.append(rm);
        }
      } else {
        tdTeam.textContent = p.team == null ? "Solo" : `Team ${p.team}`;
      }
      tr.append(tdTeam, tdAct);
      list.appendChild(tr);
    }
  }

  function cardArt(c) {
    return c.art || (c.element && c.element !== "none" ? ELEMENTS[c.element]?.icon : "") || TYPE_ICON[c.type] || "❔";
  }
  // The one line shown under a card's picture in your hand.
  function compactStat(c) {
    if (c.type === "weapon") return (c.addon ? `+${atkText(c)} ATK` : `ATK ${atkText(c)}`) + (c.hit != null ? ` · ${Math.round(c.hit * 100)}%` : "") + (c.defense ? ` · DEF ${c.defense}` : "");
    if (c.ring) return "💍 Ring";
    if (c.type === "armor") return `DEF ${c.defense}${c.magic ? " ✦" : ""}`;
    if (c.type === "spell") {
      // Miracles show what they hit or block for (their MP cost is in the top corner); otherwise nothing.
      const hit = c.hit != null ? ` · ${Math.round(c.hit * 100)}%` : "";
      const dmg = (c.effects || []).filter((e) => e.kind === "damage" || e.kind === "drain").reduce((n, e) => n + (e.amount || 0), 0);
      if (dmg) return `ATK ${dmg}${hit}`;
      if (c.boost) return `+${c.boost} ATK`;
      if (c.boostMult) return `ATK ×${c.boostMult}`;
      if (c.guard?.defense) return `DEF ${c.guard.defense}`;
      return "";
    }
    return cardName(c); // items: their name
  }
  // Everything about a card, as hover text (for compact cards in your hand).
  function fullTip(c) {
    const ce = cardElement(c);
    const typeLabel = isMiracle(c) ? "Miracle" : c.type[0].toUpperCase() + c.type.slice(1);
    const stat = c.type === "weapon" ? `${c.addon ? "+" : ""}${atkText(c)} ATK${c.hit != null ? ` (${Math.round(c.hit * 100)}% to hit)` : ""}${c.defense ? `, also blocks ${c.defense}` : ""}`
      : c.ring ? "Ring (add to any defense)" : c.type === "armor" ? `${c.defense} DEF${c.magic ? " (also blocks miracles)" : ""}`
      : c.type === "spell" ? `${c.mpCost || 0} MP${c.hit != null ? ` (${Math.round(c.hit * 100)}% to hit each enemy)` : ""}` : "";
    const plain = (h) => String(h).replace(/<[^>]*>/g, "");
    const effects = [(c.effects || []).map((e) => (e.chance != null ? `${Math.round(e.chance * 100)}%: ` : "") + describeEffect(e)).join(", "),
      c.reflect && "Reflects attacks", c.pierce && "Passes through armor", c.onHit && `On hit: ${(STATUSES[c.onHit.status] || DISEASES[c.onHit.status])?.label || c.onHit.status}`,
      c.desc].filter(Boolean).map(plain).join(". ");
    return [cardName(c), `${typeLabel}${ce !== "none" ? ` · ${ELEMENTS[ce]?.label}` : ""}${stat ? ` · ${stat}` : ""}`, effects, cardTip(c)].filter(Boolean).join("\n");
  }

  function cardEl(c, usable, compact = false) {
    const ce = cardElement(c);
    if (compact) {
      // Clean hand card: just the picture and one stat line; hover for the rest.
      const d = el("div", `card compact type-${esc(c.type)} elc-${esc(ce)}${usable ? "" : " disabled"}${c._haze ? " dream-haze" : ""}`);
      d.innerHTML = `
        <div class="cart">${window.renderCardArt && c.artStyle !== "emoji" ? window.renderCardArt(c) : `<span class="emoji-art">${esc(cardArt(c))}</span>`}</div>
        <div class="cstat">${esc(compactStat(c)) || "&nbsp;"}</div>
        ${ce !== "none" ? `<span class="el-badge" title="${esc(ELEMENTS[ce]?.label || ce)}">${ELEMENTS[ce]?.icon || ""}</span>` : ""}
        ${c.type === "spell" ? `<span class="mp-badge" title="MP cost">${c.mpCost || 0} MP</span>` : ""}`;
      return d;
    }
    const d = el("div", `card type-${esc(c.type)} elc-${esc(ce)}${usable ? "" : " disabled"}${c._haze ? " dream-haze" : ""}`);
    const elHtml = ce !== "none" ? elChip(ce) : ""; // no element = colourless, no badge
    let stat = "";
    if (c.type === "weapon") stat = `ATK ${c.addon ? "+" : ""}${atkText(c)}${c.hit != null ? ` · ${Math.round(c.hit * 100)}%` : ""}${c.defense ? ` DEF ${c.defense}` : ""}`;
    if (c.type === "armor") stat = c.ring ? "💍 Ring" : `DEF ${c.defense}${c.magic ? " ✦" : ""}`;
    if (c.type === "spell") stat = `🔷 ${c.mpCost || 0} MP${c.hit != null ? ` · ${Math.round(c.hit * 100)}%` : ""}`;
    if (c.type === "guardian" && c.power) stat = `ATK ${c.power}`;
    const effects = cardEffectsText(c);
    d.innerHTML = `
      <div class="chead"><span>${isMiracle(c) ? "miracle" : esc(c.type)}</span>${elHtml}</div>
      <div class="cname">${esc(cardName(c))}</div>
      <div class="cart">${window.renderCardArt && c.artStyle !== "emoji" ? window.renderCardArt(c) : `<span class="emoji-art">${esc(cardArt(c))}</span>`}</div>
      ${stat ? `<div class="cstat">${stat}</div>` : ""}
      <div class="cdesc">${effects}</div>`;
    return d;
  }

  // A card's effect text (what it does beyond its numbers).
  function cardEffectsText(c) {
    const tags = [c.reflect && "<b>Reflects attacks</b>", c.pierce && !c.desc && "Piercing"].filter(Boolean).join(". ");
    return [(c.effects || []).map((e) => (e.chance != null ? `${Math.round(e.chance * 100)}%: ` : "") + describeEffect(e)).join(", "), tags, esc(c.desc || "")].filter(Boolean).join(". ");
  }

  // A card on the battlefield: one fixed-size wide tile. Picture on the left; name,
  // main number and a short effect text on the right; price in a gold coin.
  // Long text is shrunk or cut to fit (fitCardText); hover shows the whole card.
  function stageCardEl(c) {
    const ce = cardElement(c);
    const d = el("div", `card scard type-${esc(c.type)} elc-${esc(ce)}${c._haze ? " dream-haze" : ""}`);
    const art = window.renderCardArt && c.artStyle !== "emoji" ? window.renderCardArt(c) : `<span class="emoji-art">${esc(cardArt(c))}</span>`;
    const pct = c.hit != null ? ` · ${Math.round(c.hit * 100)}%` : "";
    // Main number in big letters; the smaller extras go in front of the effect text.
    let main = compactStat(c), extra = [];
    if (c.type === "weapon") { main = (c.addon ? `+${atkText(c)} ATK` : `ATK ${atkText(c)}`) + pct; if (c.defense) extra.push(`DEF ${c.defense}`); }
    if (c.type === "spell") extra.unshift(`🔷 ${c.mpCost || 0} MP`);
    if (c.type === "item") main = "";
    // A guardian's move: its attack and hit chance, or nothing for a move without an attack.
    if (c.type === "guardian") main = c.power ? `ATK ${c.power}${c.moveHit != null ? ` · ${Math.round(c.moveHit * 100)}%` : ""}` : "";
    const text = c.shortDesc ? esc(c.shortDesc) : cardEffectsText(c);
    const desc = [extra.join(" · "), text].filter(Boolean).join(extra.length && text ? " · " : "");
    const price = isMiracle(c) || c.type === "guardian" ? "" : `<span class="sprice" title="Price">$${priceOf(c)}</span>`;
    d.innerHTML = `
      <div class="sart">${art}${ce !== "none" ? `<span class="el-badge" title="${esc(ELEMENTS[ce]?.label || ce)}">${ELEMENTS[ce]?.icon || ""}</span>` : ""}</div>
      <div class="sbody">
        <div class="sname">${esc(cardName(c))}</div>
        ${main ? `<div class="smain">${esc(main)}</div>` : ""}
        <div class="sdesc">${desc}</div>
      </div>
      ${price}`;
    return d;
  }

  // The panel to the right of your hand: a large card plus all its details.
  function showCardDetail(c) {
    const box = $("#card-detail");
    if (!box) return;
    box.innerHTML = "";
    if (!c) { box.append(el("div", "detail-hint", "Hover a card to see its details.")); return; }
    const big = cardEl(c, true);
    big.classList.add("detail-card");
    box.append(big);
    // Its price (what it costs to buy or sell), like the gold coin on the battlefield.
    if (!isMiracle(c) && c.type !== "guardian" && c.type !== "demon")
      box.append(el("div", "detail-price", `💰 Price: <b>$${priceOf(c)}</b>`));
  }

  // Miracles view (the ✨ Miracles button): a player's learned miracles as small
  // picture icons, shown in place of their HP / MP / gold.
  function miracleIcons(p) {
    if (!p.miracles?.length) return `<div class="pmir"></div>`; // none yet: just blank
    return `<div class="pmir">${p.miracles.map((c) =>
      `<span class="mini-mir" data-uid="${esc(String(c.uid))}">${window.renderCardArt && c.artStyle !== "emoji"
        ? window.renderCardArt(c) : `<span class="emoji-art">${esc(cardArt(c))}</span>`}</span>`).join("")}</div>`;
  }

  // A guardian shown as a card (its painting, name and moves), for the detail panel.
  function guardianCard(gid) {
    const g = (window.GUARDIANS || {})[gid];
    if (!g) return null;
    const moves = (g.moves || []).map((m) => m.name + (m.attack ? ` (ATK ${m.attack}${m.hit != null ? `, ${Math.round(m.hit * 100)}%` : ""})` : "")).join(" · ");
    return { id: "guardian-" + gid, artId: "guardian_" + gid, name: g.name, type: "guardian", element: g.element || "none", art: g.icon, desc: moves };
  }

  // "Syl's 🦊 Cinder Fox" (HTML), for things a guardian does on its owner's behalf.
  function guardianOf(owner, gid) {
    const g = (window.GUARDIANS || {})[gid];
    return `${owner ? nm(owner) : "Someone"}'s <span class="from-guardian">${g ? g.icon + " " + esc(g.name) : "guardian"}</span>`;
  }

  // The guardian attached to a player: a small painting and its name (hover for the full card).
  function guardianRow(p) {
    const c = p.guardian && guardianCard(p.guardian);
    if (!c) return "";
    const pic = window.renderCardArt ? `<span class="g-pic">${window.renderCardArt(c)}</span>` : esc(c.art);
    return `<div class="prow guardian-row">${pic}<span>${esc(c.name)}</span></div>`;
  }

  function renderPlayers(self) {
    const col = $("#players");
    // Everyone sits in one column right of the battlefield: you (or the first player, when
    // spectating) first, then your teammates, then everyone else.
    const anchor = self || view.players[0];
    const rank = (p) => (p.id === anchor.id ? 0 : sameTeam(anchor, p) ? 1 : 2);
    const ordered = [...view.players].sort((a, b) => rank(a) - rank(b));
    for (const [i, p] of ordered.entries()) {
      let d = playerEls.get(p.id);
      if (!d) { d = el("div", "player"); playerEls.set(p.id, d); }
      // Only move a card when it's out of place, so its animations don't restart.
      if (col.children[i] !== d) col.insertBefore(d, col.children[i] || null);
      const ally = sameTeam(anchor, p);
      d.classList.toggle("ally", ally);
      d.classList.toggle("foe", !ally);
      d.classList.toggle("current", p.id === view.current);
      d.classList.toggle("dead", !p.alive);
      const tgt = ui.mode === "target" && isValidTarget(self, ui.selected, p);
      d.classList.toggle("targetable", tgt);
      d.classList.toggle("aimed", ui.mode === "target" && aimedIds(self).includes(p.id));
      d.onclick = tgt ? () => onPlayerClick(p) : null;
      const dz = p.disease && DISEASES[p.disease];
      // Hover a status or disease icon for a short explanation.
      const tip = (info, k, extra = "") => `${info?.label || k}${info?.desc ? ": " + info.desc : ""}${extra}`;
      const statuses = Object.entries(p.status).map(([k, t]) =>
          STATUSES[k]?.good
            ? `<span class="st" data-tip="${esc(tip(STATUSES[k], k, ` (${t} turn${t === 1 ? "" : "s"} left)`))}">${STATUSES[k]?.icon || esc(k)}${t}</span>`
            : `<span class="st" data-tip="${esc(tip(STATUSES[k], k, " (until cured)"))}">${STATUSES[k]?.icon || esc(k)}</span>`).join(" ")
        + (dz ? ` <span class="st" data-tip="${esc(tip(dz, p.disease, " (disease: may get worse on its own)"))}">${dz.icon}</span>` : "");
      // Fog: you can't see what's happening to anyone else.
      if (self && p.id !== self.id && hasStatusFlag(self, "blind") && self.alive) {
        d.innerHTML = `
        <div class="ptitle" style="background:${p.color}"><span>${esc(p.name)}${p.kind === "ai" ? " 🤖" : ""}</span>
          ${p.team != null ? `<span class="team">T${p.team}</span>` : ""}</div>
        ${ui.miraclesOpen ? `<div class="pmir"><span class="pmir-empty">🌫️ ???</span></div>`
          : `<div class="pstats"><span class="st-hp">❤️ ??</span><span class="st-mp">🔷 ??</span><span class="st-gold">💰 ??</span></div>`}
        <div class="prow">🌫️ ???</div>`;
        continue;
      }
      d.innerHTML = `
        <div class="ptitle" style="background:${p.color}"><span>${esc(p.name)}${p.id === net.myId ? " (you)" : ""}${p.kind === "ai" ? " 🤖" : ""}</span>
          ${p.team != null ? `<span class="team">T${p.team}</span>` : ""}</div>
        ${ui.miraclesOpen ? miracleIcons(p) : `<div class="pstats">
          <span class="st-hp" data-tip="HP (max ${C.maxHP})">❤️ ${p.hp}</span>
          <span class="st-mp" data-tip="MP (max ${C.maxMP})">🔷 ${p.mp}</span>
          <span class="st-gold" data-tip="Gold (max ${C.maxGold ?? 99})">💰 ${p.gold}</span>
        </div>`}
        ${statuses ? `<div class="prow">${statuses}</div>` : ""}
        ${guardianRow(p)}`;
      // Hover the guardian to see it as a card in the detail panel.
      const gRow = d.querySelector(".guardian-row");
      if (gRow) { gRow.onmouseenter = () => showCardDetail(guardianCard(p.guardian)); gRow.onmouseleave = () => showCardDetail(null); }
      // Hover a learned miracle to see its card in the detail panel.
      d.querySelectorAll(".mini-mir").forEach((ch) => {
        const c = (p.miracles || []).find((m) => String(m.uid) === ch.dataset.uid);
        ch.onmouseenter = () => showCardDetail(c);
        ch.onmouseleave = () => showCardDetail(null);
      });
    }
  }

  // Who the currently selected card would hit.
  function aimedIds(self) {
    if (ui.mode !== "target" || !ui.selected || !self) return [];
    const k = ui.combo.some((c) => c.makeArea) ? "all_enemies" : cardTarget(ui.selected);
    if (k === "all_enemies") return view.players.filter((p) => p.alive && !sameTeam(self, p)).map((p) => p.id);
    if (k === "all") return view.players.filter((p) => p.alive).map((p) => p.id);
    return ui.target != null ? [ui.target] : [];
  }

  // The battlefield is split by team: your side on the left, the
  // enemies on the right. Attacks show on the attacker's side,
  // blocks on the defender's side.
  function stageSides() {
    const anchor = me() || view?.players[0];
    const mine = (id) => { const p = viewPlayer(id); return !!(p && anchor && sameTeam(anchor, p)); };
    return { L: $("#stage-left"), R: $("#stage-right"), mine };
  }

  function defenseSlot(t, d, power) {
    const slot = el("div", "defense-slot");
    slot.append(el("div", "stage-label", nm(t)));
    if (!d) slot.append(el("div", "stage-empty", power != null ? "defending..." : "target"));
    else if (d.trade) {
      const tr = d.trade;
      slot.append(cardRow([tr.card], tr.status === "offer", 0.12, tr.status === "offer"));
      const label = { offer: `💰 for sale: ${tr.price} gold`, bought: `✅ SOLD for ${tr.price} gold`, declined: "❌ not bought",
        failed: "❌ can't pay for it", forced: `🏷️ sold to them for ${tr.price} gold` }[tr.status] || "";
      slot.append(el("div", `stage-total trade-${tr.status}`, label));
    }
    else if (d.stolen) {
      slot.append(cardRow(d.stolen, true, 0.12, true));
      slot.append(el("div", "stage-total trade-forced", `🪝 STOLEN!`));
    }
    else if (d.miss) slot.append(el("div", "stage-total roll-miss", "💨 MISS!"));
    else if (d.hitRoll) slot.append(el("div", "stage-total roll-hit", "🎯 HIT!"));
    else if (d.cards?.length) {
      const step = (C.revealStep ?? 380) / 1000;
      // Reveal one by one only the first time, and not for your own cards.
      const shownDef = lastPlay?.shownDef || {};
      const fresh = t.id !== net.myId && !shownDef[t.id];
      shownDef[t.id] = true;
      const row = cardRow(d.cards, fresh, step, fresh);
      if (t.id === net.myId) dreamReveal(row, d.cards, 700);
      slot.append(row);
      const total = el("div", "stage-total block-total" + (fresh ? " reveal-late" : ""), d.reflected ? "💠 REFLECTED!" : d.accepted ? "DEF: STOPPED!" : `DEF ${d.amount}`);
      if (fresh) total.style.animationDelay = `${d.cards.length * step + 0.15}s`;
      slot.append(total);
    } else slot.append(el("div", "stage-empty", d.accepted ? "✔ accepts" : "no armor!"));
    return slot;
  }

  // The battlefield has a fixed height. Each side's contents go in one inner
  // box that is shrunk to fit when it holds too much (big combos, many targets).
  // Fixed-size battlefield cards: if a card's text doesn't fit, make it a little smaller
  // (down to 9px). Anything still too long is cut off with "…".
  function fitCardText(box) {
    for (const d of box.querySelectorAll(".scard .sdesc")) {
      d.style.cssText = ""; // measure without the cut-off first
      let fs = 10;
      for (const next of [9.5, 9]) {
        if (d.scrollHeight <= d.clientHeight + 1) break;
        fs = next; d.style.fontSize = fs + "px";
      }
      if (d.scrollHeight > d.clientHeight + 1) { // still too long: cut it off at the last line that fits
        d.style.display = "-webkit-box";
        d.style.webkitLineClamp = String(Math.max(1, Math.floor(d.clientHeight / (fs * 1.2))));
      }
    }
  }

  function fitSide(box, wrap) {
    fitCardText(box);
    let inner = box.firstElementChild;
    if (wrap) {
      inner = el("div", "stage-inner");
      inner.append(...box.childNodes);
      box.append(inner);
    }
    if (!inner || !inner.classList.contains("stage-inner")) return;
    inner.style.transform = "";
    const cs = getComputedStyle(box);
    const availW = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const availH = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (availW <= 0 || availH <= 0) return; // battle screen not visible yet
    const s = Math.min(1, availW / (inner.offsetWidth || 1), availH / (inner.offsetHeight || 1));
    if (s < 1) inner.style.transform = `scale(${s})`;
  }
  window.addEventListener("resize", () => { const L = $("#stage-left"), R = $("#stage-right"); if (L) { fitSide(L); fitSide(R); } });
  // The battlefield's height follows the window (the match fits on one screen): re-fit whenever it changes size.
  if (window.ResizeObserver && $("#stage-body")) {
    new ResizeObserver(() => { const L = $("#stage-left"), R = $("#stage-right"); if (L) { fitSide(L); fitSide(R); } }).observe($("#stage-body"));
  }

  function renderStage() {
    const { L, R, mine } = stageSides();
    let lKey, lBuild, rKey, rBuild;

    if (ui.mode === "defend" && ui.defend) {
      // You're being attacked: their cards on the right, your armor on the left.
      const { req, seq } = ui.defend;
      const att = viewPlayer(req.attacker);
      rKey = `inc:${seq}`;
      rBuild = () => {
        R.append(el("div", "stage-label", req.bounced ? "A bounced miracle flies at you!"
          : req.guardian && !req.reflected ? `${guardianOf(att, req.guardian)} attacks you!`
          : req.statusOnly ? `${att ? nm(att) : "Someone"} ${req.reflected ? "reflects it back at you!" : req.magic ? "casts it on you!" : "uses it on you!"}`
          : `${att ? nm(att) : "Someone"} ${req.reflected ? "reflects it back at you!" : req.counter ? "strikes back at you!" : "attacks you!"}`));
        const seen = lastPlay && lastPlay.shown && lastPlay.player === req.attacker && !req.reflected;
        if (req.cards?.length) R.append(cardRow(req.cards, !seen));
        R.append(el("div", "stage-total", req.statusOnly ? esc(req.affliction || "") : `ATK ${req.power} ${req.element !== "none" ? elChip(req.element) : ""}`));
        R.append(el("div", "small stage-note",
          req.statusOnly ? (req.magic ? "No damage, so armor can't help. Only cards that reflect, bounce or stop miracles work." : "No card can stop this one: click Accept.") :
          req.pierce ? "Piercing: no armor can block it." :
          (req.magic ? "✨ Magic: only ✦ armor. " : "") + blockHint(req.element, req.weapon)));
      };
      const sum = defendSummary();
      lKey = `def:${seq}:${sum.cards.map((c) => c.uid).join(",")}`;
      lBuild = () => {
        if (!req.usable.length) { L.append(el("div", "stage-total accept-total", "ACCEPT")); return; } // nothing to block with
        L.append(el("div", "stage-label", "Your defense"));
        if (sum.cards.length) L.append(cardRow(sum.cards.map(dreamView), false));
        else L.append(el("div", "stage-empty", "pick armor from your hand"));
        L.append(el("div", "stage-total block-total", sum.html));
      };
    } else if (ui.mode === "target" && ui.selected) {
      // Your move: your cards on the left, enemy targets on the right.
      const aimed = aimedIds(me()).map(viewPlayer).filter(Boolean);
      const friends = aimed.filter((p) => mine(p.id)), foes = aimed.filter((p) => !mine(p.id));
      lKey = `sel:${ui.selected.uid}:${ui.combo.map((c) => c.uid).join(",")}:${friends.map((p) => p.id).join(",")}`;
      lBuild = () => {
        L.append(el("div", "stage-label", "Your move:"));
        L.append(cardRow([ui.selected, ...ui.combo], false));
        if (ui.selected.type === "weapon") {
          const element = comboElement(ui.selected, ui.combo);
          L.append(el("div", "stage-total", `TOTAL ATK ${comboPower(ui.selected, ui.combo, (me()?.mp ?? 0) - mpCost(ui.combo))} ${element !== "none" ? elChip(element) : ""}`));
        }
        if (friends.length) L.append(el("div", "stage-label", `➜ 🎯 ${friends.map((p) => p.id === net.myId ? "you" : nm(p)).join(", ")}`));
      };
      rKey = `aim:${foes.map((p) => p.id).join(",")}`;
      rBuild = () => {
        if (!foes.length) { R.append(el("div", "stage-empty", "")); return; }
        const slots = el("div", "slots");
        for (const t of foes) {
          const slot = el("div", "defense-slot");
          slot.append(el("div", "stage-label", `🎯 ${nm(t)}`));
          slot.append(el("div", "stage-empty", "target"));
          slots.append(slot);
        }
        R.append(slots);
      };
    } else if (lastPlay && fogged() && lastPlay.player !== net.myId && !(lastPlay.targets || []).includes(net.myId)) {
      // Fog: someone else is doing something, but you can't see what.
      lKey = rKey = `fog:${lastPlay.seq}`;
      lBuild = () => L.append(el("div", "stage-empty", "🌫️ ???"));
      rBuild = () => R.append(el("div", "stage-empty", "🌫️ ???"));
    } else if (lastPlay) {
      // Last card played: attacker's cards on their side, blocks on the other.
      const who = viewPlayer(lastPlay.player);
      const attLeft = mine(lastPlay.player) || !me();
      const A = attLeft ? L : R, D = attLeft ? R : L;
      const targets = (lastPlay.targets || []).map(viewPlayer).filter(Boolean);
      const sameSide = targets.filter((t) => t.id !== lastPlay.player && mine(t.id) === mine(lastPlay.player));
      const otherSide = targets.filter((t) => mine(t.id) !== mine(lastPlay.player));
      const aKey = `play:${lastPlay.seq}:${lastPlay.result || ""}:${JSON.stringify(sameSide.map((t) => lastPlay.defense[t.id] || null))}`;
      const aBuild = () => {
        A.append(el("div", "stage-label", lastPlay.guardian
          ? `${guardianOf(who, lastPlay.guardian)} ${lastPlay.guardianAttack ? "attacks" : "uses"}`
          : `${who ? nm(who) : "?"} ${lastPlay.label ? esc(lastPlay.label) : "plays"}`));
        // Reveal one by one only the first time, and not for your own cards.
        const fresh = lastPlay.player !== net.myId && !lastPlay.shown;
        lastPlay.shown = true;
        const step = (C.revealStep ?? 380) / 1000, cards = lastPlay.cards || [];
        const row = cardRow(cards, fresh, step, fresh);
        if (lastPlay.player === net.myId) dreamReveal(row, cards, 900);
        A.append(row);
        if (lastPlay.power != null && cards.length > 1) {
          const total = el("div", "stage-total" + (fresh ? " reveal-late" : ""), `TOTAL ATK ${lastPlay.power} ${lastPlay.element && lastPlay.element !== "none" ? elChip(lastPlay.element) : ""}`);
          if (fresh) total.style.animationDelay = `${cards.length * step + 0.15}s`;
          A.append(total);
        }
        if (sameSide.length) A.append(el("div", "stage-label", `➜ ${sameSide.map(nm).join(", ")}`));
        if (lastPlay.result) A.append(el("div", "stage-total", `➜ ${esc(lastPlay.result)}`));
      };
      const dKey = `play:${lastPlay.seq}:${JSON.stringify(otherSide.map((t) => lastPlay.defense[t.id] || null))}`;
      const dBuild = () => {
        if (!otherSide.length) return;
        const slots = el("div", "slots");
        for (const t of otherSide) slots.append(defenseSlot(t, lastPlay.defense[t.id], lastPlay.power));
        D.append(slots);
      };
      if (attLeft) { lKey = "A" + aKey; lBuild = aBuild; rKey = "D" + dKey; rBuild = dBuild; }
      else { rKey = "A" + aKey; rBuild = aBuild; lKey = "D" + dKey; lBuild = dBuild; }
    } else {
      lKey = rKey = "empty";
      lBuild = rBuild = () => {};
    }

    stageKey = stageKey || {};
    if (lKey !== stageKey.l) { stageKey.l = lKey; L.innerHTML = ""; lBuild(); fitSide(L, true); }
    if (rKey !== stageKey.r) { stageKey.r = rKey; R.innerHTML = ""; rBuild(); fitSide(R, true); }
    fitSide(L); fitSide(R); // re-check in case the screen only just became visible

    // While picking a move or blocking, your side of the battlefield is the "go" button.
    const armed = (ui.mode === "target" && !!ui.selected) || (ui.mode === "defend" && !!ui.defend);
    L.classList.toggle("armed", armed);
    L.onclick = !armed ? null : ui.mode === "defend" ? confirmDefend : confirmPlay;

    // Light up your side when it's on you: green for your turn, red when you must defend.
    const mustDefend = ui.mode === "defend" && !!ui.defend;
    const mustAct = !mustDefend && ui.req?.kind === "turn" && ["pick", "target", "discard"].includes(ui.mode);
    L.classList.toggle("cue-attack", mustAct);
    L.classList.toggle("cue-defend", mustDefend);
    if (mustAct || mustDefend) L.dataset.cue = mustDefend ? "DEFEND!" : "YOUR TURN";
    else delete L.dataset.cue;
  }

  let apocShown = false;
  function playApocalypseIntro() {
    try { window.SFX?.sirenSound(); } catch (e) {}
    const fx = el("div", "", `
      <div class="apoc-flash"></div>
      <svg class="apoc-devil" viewBox="0 0 200 200" aria-hidden="true">
        <path d="M52 70Q30 20 62 8Q54 40 78 58Z" fill="#3b0a0a" stroke="#000" stroke-width="3"/>
        <path d="M148 70Q170 20 138 8Q146 40 122 58Z" fill="#3b0a0a" stroke="#000" stroke-width="3"/>
        <path d="M100 40C40 40 30 100 46 140C60 176 140 176 154 140C170 100 160 40 100 40Z" fill="#c1121f" stroke="#000" stroke-width="4"/>
        <path d="M58 92L92 104M142 92L108 104" stroke="#000" stroke-width="7" stroke-linecap="round"/>
        <ellipse cx="76" cy="112" rx="13" ry="9" fill="#ffe14d"/><ellipse cx="124" cy="112" rx="13" ry="9" fill="#ffe14d"/>
        <ellipse cx="78" cy="113" rx="3" ry="7" fill="#000"/><ellipse cx="122" cy="113" rx="3" ry="7" fill="#000"/>
        <path d="M62 138Q100 170 138 138Q100 152 62 138Z" fill="#1a0000" stroke="#000" stroke-width="3"/>
        <path d="M70 140L76 150L82 143L88 154L94 145L100 156L106 145L112 154L118 143L124 150L130 140" fill="#fff8e1" stroke="#000" stroke-width="1.5"/>
        <path d="M100 172Q104 190 96 196Q112 192 108 172Z" fill="#7a0a0a" stroke="#000" stroke-width="2"/>
      </svg>`);
    fx.id = "apoc-fx";
    document.body.appendChild(fx);
    setTimeout(() => fx.remove(), 2600);
  }

  function renderGame() {
    if (!view) return;
    // The Apocalypse begins: red flash, a jump-scare devil, a siren. Then the background stays red.
    if (view.apocalypse && !apocShown) { apocShown = true; playApocalypseIntro(); }
    if (!view.apocalypse) apocShown = false;
    document.body.classList.toggle("apocalypse", !!view.apocalypse); // the background turns red
    const left = view.apocalypseAt ? view.apocalypseAt - (view.turnCount + 1) : null;
    setBadge([net.code && `ROOM: ${net.code}`, `TURN ${view.turnCount + 1}`,
      view.apocalypse ? "☄️ APOCALYPSE" : left != null ? `☄️ in ${left} turn${left === 1 ? "" : "s"}` : null].filter(Boolean).join(" · "));
    const self = me();
    // New turn: wipe the last fight off the battlefield.
    const tk = `${view.round}:${view.current}`;
    if (tk !== turnKey) {
      turnKey = tk; lastPlay = null;
      // Your turn to act: sound the alert.
      if (!view.over && view.current === net.myId && self?.alive) { try { window.SFX?.play("your_turn_alert"); } catch (e) {} }
    }
    renderPlayers(self);
    renderStage();

    const hand = $("#hand"); hand.innerHTML = "";
    const active = ui.req?.kind === "turn" && ["pick", "target", "discard"].includes(ui.mode);
    const defending = ui.mode === "defend" && !!ui.defend;
    const weaponPicked = ui.mode === "target" && ui.selected?.type === "weapon";
    // Can this card (from your hand or your learned miracles) be clicked right now?
    const clickable = (c, learned) => {
      if (defending) {
        if (!ui.defend.req.usable.includes(c.uid)) return false;
        if (ui.defend.chosen.has(c.uid)) return true;
        if (ui.defend.req.oneDefense && ui.defend.chosen.size >= 1) return false; // Flash
        if (turnsAttack(c)) return !pickedTurners().length;
        return isGuard(c) ? mpCost([...pickedGuards(), c]) <= (self?.mp ?? 0)
          : canStack([...pickedArmor(), c], c.neutralize ? "none" : defElement()) || !!nullHelper(c);
      }
      if (!active) return false;
      if (ui.mode === "discard") return !learned && canDiscard(c);
      if (weaponPicked && isAddon(c) && !learned && c.uid !== ui.selected.uid && !addonFits(c, ui.selected)) return false; // no add-ons on a %-attack
      if (weaponPicked && ((addonFits(c, ui.selected) && !learned) || (isBoost(c) && boostFits(c, ui.selected) && (ui.combo.some((x) => x.uid === c.uid) || mpCost([...ui.combo, c]) <= self.mp)))) return true;
      return canUse(self, c) && (!c.needsGuardian || view.players.some((t) => isValidTarget(self, c, t)));
    };
    const decorate = (ce, c) => {
      ce.onmouseenter = () => showCardDetail(c); // details appear in the panel beside your hand
      ce.onmouseleave = () => showCardDetail(null);
      if (ui.selected?.uid === c.uid || (defending && ui.defend.chosen.has(c.uid)) || (ui.mode === "discard" && ui.discard.has(c.uid))) ce.classList.add("selected");
      if (ui.combo.some((x) => x.uid === c.uid)) ce.classList.add("combo");
      if (active || defending) ce.onclick = () => onHandClick(c);
    };
    const now = performance.now();
    let newCount = 0;
    // Dream: some of your cards look like other cards (they still work as themselves).
    const dreaming = self && hasStatusFlag(self, "dream");
    // Always sorted: weapons, then armor, then items, then miracles (by how each card looks, so Dream isn't given away).
    const TYPE_ORDER = { weapon: 0, armor: 1, item: 2, spell: 3 };
    const handShown = (self?.hand || []).map(dreamView)
      .map((c, i) => [c, i]).sort((a, b) => (TYPE_ORDER[a[0].type] ?? 9) - (TYPE_ORDER[b[0].type] ?? 9) || a[1] - b[1]).map(([c]) => c);
    // Pray: a wide button above your hand; only usable on your turn when you can't attack.
    const praySlot = $("#pray-slot"); praySlot.innerHTML = "";
    if (self && self.alive) {
      const canPray = active && ui.mode === "pick" && !hasAttackOption(self, view.players);
      const pc = el("button", `act-btn pray-btn${canPray ? "" : " disabled"}`, "🙏 Pray");
      pc.type = "button"; pc.disabled = !canPray;
      if (canPray) pc.onclick = () => ui.done({ type: "pray" });
      praySlot.appendChild(pc);
    }
    for (const c of handShown) {
      const ce = cardEl(c, clickable(c, false), true);
      if (!seenHand.has(c.uid)) {
        // Newly drawn: cards come in one after another (DRAW_MS each), queued after any still arriving,
        // each with its own draw sound as it starts sliding in.
        const start = Math.max(now, drawQueueEnd);
        drawQueueEnd = start + DRAW_MS;
        seenHand.set(c.uid, start);
        newCount++;
        setTimeout(() => { try { window.SFX?.play("card_draw"); } catch (e) {} }, start - now);
      }
      const since = now - seenHand.get(c.uid);
      if (since < DRAW_MS) {
        // Slide it in; a negative delay resumes mid-animation after a re-render.
        ce.classList.add("drawn");
        ce.style.animationDelay = `${-since / 1000}s`;
      }
      decorate(ce, c);
      hand.appendChild(ce);
    }
    const discardSlot = $("#discard-slot"); discardSlot.innerHTML = "";
    if (self && self.alive) {
      // Discard (Sacrifice during the Apocalypse): button above the right end of your hand.
      // Click it, pick cards, click it again to throw them away.
      const word = view.apocalypse ? "Sacrifice" : "Discard";
      const canDis = active && (ui.mode === "pick" || ui.mode === "discard");
      const picking = ui.mode === "discard";
      const dc = el("button", `act-btn discard-btn${canDis ? "" : " disabled"}${picking ? " on" : ""}`,
        `🗑 ${word}${picking && ui.discard.size ? ` (${ui.discard.size})` : ""}`);
      dc.type = "button"; dc.disabled = !canDis;
      if (canDis) dc.onclick = () => {
        if (!picking) { ui.mode = "discard"; ui.discard = new Set(); ui.selected = null; ui.combo = []; ui.target = null; }
        else if (ui.discard.size) return ui.done({ type: "discard", cards: [...ui.discard] });
        else ui.mode = "pick";
        renderGame();
      };
      discardSlot.appendChild(dc);
    }
    if (!(self?.hand || []).length) hand.append(el("div", "stage-empty", self && !self.alive ? "(ur out!!)" : "(no cards)"));

    // Learned miracles: cast again any turn (or when attacked, for defensive ones) if you have the MP.
    // In the Miracles view they're the icons in your own player row; click one to use it.
    const learned = self?.miracles || [];
    $("#miracle-count").textContent = `${learned.length}/${C.maxMiracles ?? 6}`;
    let castable = false;
    const myRow = self && playerEls.get(self.id);
    for (const c of learned) {
      const ok = clickable(c, true);
      castable ||= ok;
      const icon = myRow?.querySelector(`.mini-mir[data-uid="${CSS.escape(String(c.uid))}"]`);
      if (!icon) continue;
      icon.classList.add("mine");
      icon.classList.toggle("disabled", !ok);
      decorate(icon, c);
      const use = icon.onclick;
      if (use) icon.onclick = (e) => { e.stopPropagation(); use(); }; // don't also click the player row
    }
    // The Miracles button switches every player row to miracle icons and back; it glows
    // when one of your miracles can be used right now and the icons aren't showing.
    $("#miracles-btn").classList.toggle("on", !!ui.miraclesOpen);
    $("#miracles-btn").classList.toggle("ready", castable && !ui.miraclesOpen);

    const ctr = $("#controls"); ctr.innerHTML = "";
    const hint = $("#hint");
    // The bar under the battlefield only says whose turn it is / who's acting.
    const cur = viewPlayer(view.current);
    if (defending) {
      const att = viewPlayer(ui.defend.req.attacker);
      const gd = ui.defend.req.guardian && !ui.defend.req.reflected && (window.GUARDIANS || {})[ui.defend.req.guardian];
      const rq = ui.defend.req;
      hint.textContent = rq.statusOnly ? `${att ? att.name : "Someone"} ${rq.magic ? "casts" : "uses"} ${rq.cards?.[0]?.name || "a card"} on you`
        : `${att ? att.name : "Someone"}${gd ? `'s ${gd.icon} ${gd.name}` : ""} attacks you`;
      const go = el("button", "btn", ui.defend.chosen.size ? "Block" : "Accept");
      go.onclick = confirmDefend;
      ctr.append(go);
    } else if (view.over) hint.textContent = "Game over";
    else if (self && !self.alive) hint.textContent = "You're out";
    else if (cur && cur.id === net.myId) hint.textContent = "Your turn";
    else hint.textContent = cur ? `${cur.name}'s turn` : "";
    showTurnTimer();

    if (active && ui.mode === "pick") {
    } else if (active && ui.mode === "target") {
      const cancel = el("button", "btn", "Cancel"); cancel.onclick = () => { ui.mode = "pick"; ui.selected = null; ui.combo = []; ui.target = null; renderGame(); };
      ctr.append(cancel);
    } else if (active && ui.mode === "discard") {
      const cancel = el("button", "btn", "Cancel"); cancel.onclick = () => { ui.mode = "pick"; ui.discard = new Set(); renderGame(); };
      ctr.append(cancel);
    }
  }

  function showGameOver(msg) {
    stopTurnTimer();
    try { window.SFX?.play("game_win"); } catch (e) {}
    const box = openModal("Game Over");
    box.append(el("div", "power-burst", "GAME OVER"), el("div", "modal-title", msg));
    if (net.role === "host") {
      const btn = el("button", "btn big", "Back to lobby");
      btn.onclick = backToLobby;
      box.append(btn);
    } else {
      box.append(el("div", "modal-sub blink", "Waiting 4 the host…"));
    }
  }

  // =================================================================
  //  Info pages (How 2 Play, Card List) + counter
  // =================================================================
  function openInfo(title) {
    $("#info-modal").classList.remove("hidden");
    const b = $("#info-box"); b.innerHTML = "";
    b.append(winTitle(title, closeInfo));
    return b;
  }
  function closeInfo() { $("#info-modal").classList.add("hidden"); }

  function showRules() {
    const b = openInfo("How 2 Play");
    b.append(el("div", "info-text", `
      <h3>The goal</h3>Be the last player (or team) standing! Your HP hits 0 = ur out.
      <h3>Your turn</h3>${C.mpRegen > 0 ? `You get +${C.mpRegen} MP. ` : "MP doesn't refill by itself: only cards give MP. "}Do <b>ONE</b> thing:
      <ul>
        <li><b>Use a card</b>: attack with a weapon, cast a 🔮 miracle (costs MP) or use a 🧪 item.</li>
        <li><b>+ATK cards</b>: after picking a weapon, click cards marked <b>+N ATK</b> to add their ATK to it.</li>
        <li><b>🙏 Pray</b> (the big button above ur hand): draw 1 card. Only when u can't attack with anything.</li>
        <li><b>Discard</b> (the grey button above the right end of ur hand): click it, pick any cards except weapons, then click it again. They're thrown away and u get nothing back.
          Once the <b>Apocalypse</b> begins it becomes <b>Sacrifice</b>: u draw as many new cards as u throw away (and each new card might be a demon).</li>
      </ul>
      <h3>Drawing</h3>Every card u use is replaced with a new one: weapons, +ATK cards, miracles, items and the armor u block with.
      <h3>Miracles</h3>Miracles are the 🔮 cards with names in &lt; &gt;. Each costs MP.
      <ul>
        <li><b>Learning</b>: cast a miracle once and it's learned. Press ✨ Miracles to see every player's learned miracles in place of their stats; click one of urs to cast it again on any turn, as long as u have the MP.</li>
        <li><b>Limit</b>: u can know ${C.maxMiracles ?? 6} miracles. Learning one more makes u forget the oldest.</li>
        <li><b>Drawing</b>: casting a miracle gives u a new card, unless ur hand is already at ${C.maxHand}.</li>
        <li><b>Protection</b>: learned miracles can't be stolen or bought. Unlearned ones are worth 0 gold when sold or bought.</li>
        <li><b>Timing</b>: attacks, heals and weapon boosts are cast on ur turn (add a boost to a weapon like a +ATK card). Defensive ones are cast when ur attacked.</li>
        <li><b>Hitting everyone</b>: a miracle that hits every enemy rolls its % chance for each enemy, so some may dodge it.</li>
        <li><b>Elements</b>: attack miracles follow the normal element rules and can be bounced back by 💠 armor.</li>
      </ul>
      <h3>Defending</h3>When someone attacks u, their cards show on the battlefield. Click DEF armor in ur hand to block, then click ur side of the battlefield.
      Damage = attack − total defense. Only ✦ armor blocks miracles. 💠 armor sends the attack right back!
      <h3>Guardians</h3>Some cards summon a guardian that attaches to u (shown on ur panel). One per player: a new one replaces the old.
      After each enemy turn it has a ${Math.round((C.guardianActChance ?? 0.25) * 100)}% chance to act on its own with a random move. It never attacks ur team.
      Every time u take damage it has a ${Math.round((C.guardianLeaveChance ?? 0.1) * 100)}% chance to leave. It has no HP and can't take hits for u.
      Each guardian is unique: nobody else can summon one that's already attached, and if its owner is eliminated it's gone for the rest of the game.
      Its attacks can be blocked and reflected like normal attacks (a reflected move hits its owner).
      <h3>☄️ The Apocalypse</h3>Sudden death so long games end. The host sets it in the lobby: off, or starting on turn 1, 50, 75, 100 or 150
      (every player's turn counts). When it begins the background turns red and Discard becomes Sacrifice (throw cards away, draw as many new ones).
      Every card u receive has a 25% chance to be a demon instead. A demon hits u at once and nothing can block it, then u get another card (which can be a demon too):
      <ul>${DEMONS.map((d) => `<li>${d.icon} <b>${esc(d.name)}</b> (${d.chance}%): ${esc(d.desc || "")}</li>`).join("")}</ul>
      <h3>Gold</h3>Gold is used by trading cards like Sell and Buy. K.O. someone and u take their gold!
      <h3>Status effects</h3>${Object.values(STATUSES).map((s) => `${s.icon} ${esc(s.label)}`).join(" · ")}
      <ul>
        <li>🌫️ <b>Fog</b>: u can't see the other players, and a card u use on an enemy hits someone at random.</li>
        <li>⚡ <b>Flash</b>: u can only use one card when defending.</li>
        <li>💤 <b>Dream</b>: each card u get has a 50% chance to look like a different card.</li>
        <li>☁️ <b>Dark Cloud</b>: chance-based attacks on u always hit.</li>
      </ul>
      <h3>Diseases</h3>One disease, four stages: ${Object.values(DISEASES).map((d) => `${d.icon} ${esc(d.label)}`).join(" → ")} → 💀.
      Cold: 1 damage per turn. Fever: 2. Hell: 5. Heaven: heals 5 per turn, but if it gets worse ur HP drops to 0.
      Each turn a disease has a ${Math.round((C.diseaseWorsenChance ?? 0.05) * 100)}% chance to get worse, and catching another disease while sick makes it worse too.
      <h3>Elements</h3>Weapons and armor each have an element. Only armor that can block the attack's element counts:
      <ul>
        <li>${elChip("none")} attack: any armor</li>
        <li>${elChip("fire")} attack: ${elChip("water")} or ${elChip("light")} armor</li>
        <li>${elChip("water")} attack: ${elChip("fire")} or ${elChip("light")} armor</li>
        <li>${elChip("wood")} attack: ${elChip("earth")} or ${elChip("light")} armor</li>
        <li>${elChip("earth")} attack: ${elChip("wood")} or ${elChip("light")} armor</li>
        <li>${elChip("light")} attack: ${elChip("light")} armor only</li>
        <li>${elChip("dark")} attack: anything that blocks a no-element attack blocks it (any armor, Stillwall, Wall...), but if even 1 damage gets through, ur HP drops to 0!</li>
      </ul>
      <b>Adding +ATK cards:</b> same elements stay. ${elChip("light")} + ${elChip("fire")}/${elChip("water")}/${elChip("wood")}/${elChip("earth")} becomes that element. Any other mix (incl. ${elChip("dark")} + anything) has no element.<br>
      <b>Stacking armor:</b> mixed elements count as no element; ${elChip("light")} fits with any.`));
    const ok = el("button", "btn", "OK"); ok.onclick = closeInfo;
    b.append(ok);
  }

  // Hover text for a card in the Card List: its price, plus what any
  // status / disease it causes or cures does, and what blocks its element.
  function cardTip(c) {
    if (c.hit != null) var hitLine = `${Math.round(c.hit * 100)}% chance to hit each target (always, on a target with Dark Cloud).`;
    const lines = [`Price: ${priceOf(c)} gold` + (isMiracle(c) ? " (unlearned miracles trade at 0)" : "")];
    const seen = new Set();
    const explain = (info, key) => {
      if (!info || seen.has(key)) return;
      seen.add(key);
      lines.push(`${info.icon || ""} ${info.label}: ${info.desc || ""}`.trim());
    };
    if (c.onHit?.status) explain(STATUSES[c.onHit.status] || DISEASES[c.onHit.status], c.onHit.status);
    for (const e of c.effects || []) {
      if (e.kind === "status") explain(STATUSES[e.status] || DISEASES[e.status], e.status);
      if (e.kind === "disease") explain(DISEASES[e.stage || "cold"], e.stage || "cold");
      if (e.kind === "cleanse" && e.status && STATUSES[e.status]) explain(STATUSES[e.status], e.status);
      if (e.kind === "cleanse" && !e.status) lines.push("Cleanse: removes all statuses and diseases.");
      if (e.kind === "cure" && e.cures === "all") lines.push("Removes every harmful status and any disease.");
      else if (e.kind === "cure") for (const n of e.cures || []) explain(STATUSES[n] || DISEASES[n], n);
      if (e.chance != null) lines.push(`${Math.round(e.chance * 100)}% chance to land (always, on a target with Dark Cloud).`);
    }
    if (hitLine) lines.push(hitLine);
    const ce = cardElement(c);
    if (c.type === "weapon" && ce !== "none") lines.push(`${ELEMENTS[ce]?.label}: ${blockHint(ce, true)}`);
    if (c.type === "armor" && c.magic) lines.push("✦ Also blocks miracles.");
    return lines.join("\n");
  }

  // Hover tooltip: any element with data-tip shows its text in a box that
  // appears instantly and follows the mouse.
  const tipBox = el("div", "hidden"); tipBox.id = "tip"; document.body.appendChild(tipBox);
  document.addEventListener("mouseover", (e) => {
    const t = e.target instanceof Element && e.target.closest("[data-tip]");
    if (!t) return tipBox.classList.add("hidden");
    tipBox.textContent = t.dataset.tip;
    tipBox.classList.remove("hidden");
  });
  document.addEventListener("mousemove", (e) => {
    if (tipBox.classList.contains("hidden")) return;
    const w = tipBox.offsetWidth, h = tipBox.offsetHeight;
    tipBox.style.left = Math.min(e.clientX + 14, window.innerWidth - w - 6) + "px";
    tipBox.style.top = (e.clientY + 18 + h > window.innerHeight ? e.clientY - h - 10 : e.clientY + 18) + "px";
  });
  document.addEventListener("mouseout", (e) => {
    if (!(e.relatedTarget instanceof Element && e.relatedTarget.closest("[data-tip]"))) tipBox.classList.add("hidden");
  });

  function showCardList() {
    const b = openInfo(`Card List (${CARDS.length} cards)`);
    const tabs = el("div", "tabs");
    const list = el("div", "card-list");
    const draw = (type) => {
      list.innerHTML = "";
      for (const c of CARDS.filter((c) => !type || c.type === type)) {
        const ce = cardEl(c, true);
        ce.dataset.tip = cardTip(c); // hover: price + affliction info
        list.append(ce);
      }
      [...tabs.children].forEach((t) => t.classList.toggle("on", t.dataset.type === (type || "")));
    };
    for (const [label, type] of [["All", ""], ["Weapons", "weapon"], ["Armor", "armor"], ["Miracles", "spell"], ["Items", "item"]]) {
      const t = el("button", "btn small", label); t.dataset.type = type;
      t.onclick = () => draw(type);
      tabs.append(t);
    }
    b.append(tabs, list);
    draw("");
  }

  function showCounter() { $("#hit-counter").textContent = String(+localStorage.getItem("rb-games") || 0).padStart(6, "0"); }
  function bumpCounter() { localStorage.setItem("rb-games", (+localStorage.getItem("rb-games") || 0) + 1); showCounter(); }

  // =================================================================
  //  Wiring
  // =================================================================
  const nameInput = $("#name-input");
  nameInput.value = localStorage.getItem("rb-name") || "";
  const getName = () => {
    const n = cleanName(nameInput.value);
    if (!n) { setStartStatus("Enter your name first!!"); return null; }
    localStorage.setItem("rb-name", n);
    return n;
  };
  $("#host-btn").onclick = () => { const n = getName(); if (n) startHosting(n); };
  $("#join-btn").onclick = () => { const n = getName(); if (n) joinGame(n, $("#code-input").value.trim().toUpperCase()); };
  $("#code-input").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#join-btn").click(); });
  $("#rejoin-btn").onclick = rejoinSaved;
  showRejoinButton();
  $("#add-bot").onclick = () => {
    if (lobby.length >= MAX_PLAYERS) return setLobbyStatus("The room is full.");
    const used = new Set(lobby.map((p) => p.name));
    const name = BOT_NAMES.find((n) => !used.has(n)) || `Bot ${nextId}`;
    lobby.push({ id: nextId++, name, color: nextColor(), team: null, kind: "ai" });
    broadcastLobby();
  };
  $("#start-btn").onclick = startGame;
  $("#chat-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = $("#chat-input");
    sendChat(inp.value); inp.value = "";
  });
  $("#chat-toggle").onclick = () => setChatOpen(!chatOpen());
  $("#chat-close").onclick = () => setChatOpen(false);
  $("#log-toggle").onclick = () => setLogOpen(!logOpen());
  $("#log-close").onclick = () => setLogOpen(false);
  for (const b of document.querySelectorAll(".chat-tab")) b.onclick = () => { chat.room = b.dataset.room; renderChat(); $("#chat-input").focus(); };
  $("#copy-code").onclick = () => { if (net.code) navigator.clipboard?.writeText(net.code); };
  const link = (id, fn) => { $(id).onclick = (e) => { e.preventDefault(); fn(); }; };
  link("#nav-home", goHome);
  $("#version").textContent = "v" + VERSION;
  link("#nav-rules", showRules);
  link("#nav-cards", showCardList);
  link("#bar-rules", showRules);
  link("#bar-cards", showCardList);
  $("#leave-btn").onclick = confirmLeave;
  $("#miracles-btn").onclick = () => { ui.miraclesOpen = !ui.miraclesOpen; renderGame(); };
  $("#info-modal").addEventListener("click", (e) => { if (e.target.id === "info-modal") closeInfo(); });
  showCounter();
  showScreen("start");
})();
