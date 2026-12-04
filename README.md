# Sketch

A card battle game you play in the browser, online with friends or against bots.

**▶ Play: https://ffwkfjyvtr-sketch.github.io/sketch/**

You can also open `index.html` from a downloaded copy. No install or build step is needed.

## Playing online
1. Everyone needs a copy of this folder. Zip it and send it, or put it on a free host such as GitHub Pages or itch.io so everyone can just open a link.
2. One person enters a name and clicks **Host a game**. They get a 5-letter room code.
3. Friends enter their names and the code, then click **Join game**.
4. In the lobby, the host can add bots, kick players, and set each player to **Solo** or **Team 1–4**. Everyone on Solo means free-for-all. Then the host clicks **Start game**.
5. When the game ends, the host clicks **Back to lobby** to play again with the same group.

How it works: the host's browser runs the game. Players connect directly to each other using WebRTC, and the free PeerJS service at peerjs.com is used only to find each other. Because the host runs the game, **the host's `cards.js` is the one that counts**, so only the host needs your latest cards. Status effect names and icons still come from each player's own copy. If a player disconnects mid-game, a bot takes over their seat. If the host leaves, the game ends.

If a friend can't connect, it's usually a strict network such as some school, work or mobile networks blocking direct connections. Try a different network.

## How to play
- Everyone starts with HP, MP and gold, plus a hand of cards. When your HP hits 0, you're out. The last player or team standing wins.
- Every card you use (including +ATK cards and the armor you block with) is replaced with a new one.
- MP doesn't refill by itself; only cards give MP. Each turn, do **one** of these:
  - **Use a card**: attack with a weapon, cast a miracle (costs MP), or use an item.
  - **+ATK cards**: after picking a weapon, click any cards marked **⚔ +N** to add their ATK to it.
  - **🙏 Pray** (the big button above your hand): draw 1 card. Only allowed when you have no way to attack.
  - **Discard** (the grey button above the right end of your hand): throw away any cards you choose except weapons, with nothing in return. Once the Apocalypse begins it becomes **Sacrifice**: you draw as many new cards as you throw away, and each has a 25% chance to be a demon.
- Miracles (spell cards, shown as `<Name>`) cost MP. Casting one learns it: press ✨ Miracles to see every player's learned miracles as icons in place of their stats, and click one of yours to cast it again on any later turn if you have the MP. You can know 6; learning a 7th forgets the oldest. Every cast gives you a card unless your hand is full (16 cards). Learned miracles can't be stolen, and unlearned ones are worth 0 gold when sold or bought. Attacks, heals and weapon boosts (`boost: N`, added to a weapon like a +ATK card) are cast on your turn; defensive ones (`guard`) when you're attacked.
- When you're attacked, pick armor cards to block. Damage = attack − total defense. Only armor marked ✦ can block miracles. 💠 armor sends the attack back at the attacker.
- Elements: only armor that can block the attack's element counts. None: any armor. Fire: Water or Light. Water: Fire or Light. Wood: Earth or Light. Earth: Wood or Light. Light: Light only. Dark: any armor, but if even 1 damage gets through the target's HP drops to 0.
- Combining "+" weapons: the same element is kept; Light + Fire/Water/Wood/Earth becomes that element; any other mix (including Dark + anything) has no element. Stacked armor of mixed elements counts as no element, but Light fits with any.
- Gold is used by trading cards (Sell, Buy, Exchange). When you knock a player out, you take their gold.
- Status effects: ☠️ Poison, 💚 Regen, 🕯️ Cursed (no miracles), 🌫️ Fog (you can't see other players, and cards you use on an enemy hit a random player), ⚡ Flash (only one card when defending), 💤 Dream (cards you're given may look like other cards), ☁️ Dark Cloud (chance-based attacks on you always hit).
- Diseases: one disease with four stages, 🤧 Cold (1 damage per turn) → 🤒 Fever (2) → 😈 Hell (5) → 😇 Heaven (heals 5), and worsening Heaven drops HP to 0. Each turn it has a 5% chance to worsen, and catching another disease while sick worsens it. Cards give one with `{ kind: "disease", stage: "cold" }` and cure it with `{ kind: "cleanse", status: "disease" }`.
- Any effect can have `chance: 0..1` to make it a %ATK effect, and a weapon can have `hit: 0..1` (each target is hit only with that chance). Dark Cloud makes both certain. A weapon's `onHit` status can also be a disease stage (e.g. `"cold"`).
- The Apocalypse (sudden death): the host sets it in the lobby to off or turn 1/50/75/100/150 (every player's turn counts). When it begins the background turns red, Discard becomes Sacrifice, and every card you receive has a 25% chance to be a demon instead: Small Demon 7% (10 damage), Medium Demon 5% (20), Great Demon 3% (30), Imp 5% (destroys 2 of your cards or learned miracles), Lucky Sprite 5% (+10 to a random stat). Demons can't be blocked, and you then receive another card, so they can chain. Demons are defined in `DEMONS` in `cards.js`.
- Guardians: summoned by a card (`{ kind: "summon", guardian: "id" }` or `"random"`), one per player and unique. After each enemy turn a guardian has a 25% chance to act with a random move (30/25/20/15/10% for its 1st–5th move); each time its owner takes damage it has a 10% chance to leave; it's gone for good if its owner is eliminated. Guardians are defined in `GUARDIANS` in `cards.js` (see the comments there for every move option).

## Adding a card
Open `cards.js`, copy a line in the `CARDS` list, give it a new `id`, change the numbers, and reload the page. Examples:

```js
// A weapon
{ id: "lavaclub", name: "Lava Club", type: "weapon", power: 9, element: "fire", weight: 4, price: 10, art: "🌋" },

// An add-on you can stack onto other weapons
{ id: "spikes", name: "Spikes", type: "weapon", power: 2, element: "none", addon: true, weight: 6, price: 3 },

// Armor that blocks miracles too
{ id: "aegis", name: "Aegis", type: "armor", defense: 7, element: "light", magic: true, weight: 2, price: 12 },

// A miracle with several effects (type "spell" in the code)
{ id: "storm", name: "Storm Call", type: "spell", mpCost: 5, target: "all_enemies", weight: 3, price: 10,
  effects: [{ kind: "damage", amount: 6, element: "wood" }, { kind: "status", status: "fog", turns: 1 }] },

// An item
{ id: "bread", name: "Bread", type: "item", target: "self", weight: 10, price: 2,
  effects: [{ kind: "heal", amount: 5 }] },
```

- `weight` sets how often a card is drawn. A higher number means it shows up more often. The default is 10.
- `target` can be `"enemy"`, `"self"`, `"all_enemies"`, `"any"` or `"all"`.
- Effect kinds: `damage`, `drain`, `heal`, `mp`, `gold`, `draw`, `status`, `cleanse`, `steal_gold`, `steal_card`.

## Card artwork
Each card's painting is drawn in `art.js`. Every card has its own scene, listed under its `id` in the `S` table. A new card without a scene automatically gets a painting based on its type and element, so it never looks empty. To give it custom art, copy a nearby scene in `art.js`, change the key to your card's `id`, and mix the backgrounds (`BG.ember`, `BG.void`, …) and objects (`O.sword()`, `O.flask()`, `O.moon()`, …). To show the card's emoji instead, set `artStyle: "emoji"` on the card.

## Adding a new effect or status
- **Effect**: add a function to `EFFECTS` in `cards.js`, for example `shuffle: (api, user, target, e) => { ... }`. Then use `{ kind: "shuffle" }` in a card. These helpers are available: `api.attack`, `api.dealDamage`, `api.heal`, `api.gainMP`, `api.gainGold`, `api.addStatus`, `api.cleanse`, `api.draw`, `api.log`, `api.players()`.
- **Status**: add an entry to `STATUSES`. It can use `onTurnStart(player, api)`, `skipTurn`, `blocksSpells`, `misdirect`, `blind`, `oneDefense`, `dream` or `sureHit`.

## Settings
In `GAME_CONFIG` (at the top of `cards.js`) you can change starting HP, MP and gold, hand size, how many cards replace each used card, optional extra draws per turn and bot names. Teams are chosen in the lobby.

## Balance simulator

`tools/sim/` plays lots of all-bot games headless and reports game length, damage, healing and card usage. Run `bash tools/sim/run.sh 400`; see `tools/sim/README.md`.
