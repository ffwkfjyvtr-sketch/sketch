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
- Every card you use (including combo add-ons and the armor you block with) is replaced with a new one.
- Each turn you gain 1 MP, and then do **one** of these:
  - **Use a card**: attack with a weapon, cast a spell (costs MP), or use an item.
  - **Combo**: after picking a weapon, click any **Combo add-on** weapons to stack their power onto it.
  - **🙏 Pray**: draw 1 card.
  - **Discard & draw**: swap a card you don't want.
- When you're attacked, pick armor cards to block. Damage = attack − total defense. Only armor marked ✦ can block spells. 💠 armor sends the attack back at the attacker.
- Elements: only armor that can block the attack's element counts. None: any armor. Fire: Water or Light. Water: Fire or Light. Wood: Earth or Light. Earth: Wood or Light. Light: Light only. Dark: any armor, but if even 1 damage gets through (from a weapon) the target's HP drops to 0, and Dark armor can't stop that.
- Combining "+" weapons: the same element is kept; Light + Fire/Water/Wood/Earth becomes that element; any other mix (including Dark + anything) has no element. Stacked armor of mixed elements counts as no element, but Light fits with any.
- Sometimes a merchant shows up and sells cards for gold. When you knock a player out, you take their gold.
- Status effects: ☠️ Poison, 💚 Regen, ❄️ Frozen (skip your turn), 🕯️ Cursed (no spells), 🌫️ Fog (your attacks hit a random player).

## Adding a card
Open `cards.js`, copy a line in the `CARDS` list, give it a new `id`, change the numbers, and reload the page. Examples:

```js
// A weapon
{ id: "lavaclub", name: "Lava Club", type: "weapon", power: 9, element: "fire", weight: 4, price: 10, art: "🌋" },

// An add-on you can stack onto other weapons
{ id: "spikes", name: "Spikes", type: "weapon", power: 2, element: "none", addon: true, weight: 6, price: 3 },

// Armor that blocks spells too
{ id: "aegis", name: "Aegis", type: "armor", defense: 7, element: "light", magic: true, weight: 2, price: 12 },

// A spell with several effects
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
- **Status**: add an entry to `STATUSES`. It can use `onTurnStart(player, api)`, `skipTurn`, `blocksSpells` or `misdirect`.

## Settings
In `GAME_CONFIG` (at the top of `cards.js`) you can change starting HP, MP and gold, hand size, how many cards replace each used card, optional extra draws per turn, merchant chance and bot names. Teams are chosen in the lobby.
