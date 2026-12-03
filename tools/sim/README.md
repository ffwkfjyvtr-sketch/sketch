# Balance simulator

Plays lots of all-bot games with the real `cards.js` and `game.js` (no delays, no
drawing, no sound) and reports how long games last and what happens in them.
Use it after changing cards or settings to see the effect.

```
bash tools/sim/run.sh 400        # 400 games, Apocalypse off
bash tools/sim/run.sh 100 50     # 100 games, Apocalypse at turn 50
bash tools/sim/run.sh 400 0 test # save as results/test.json
```

Needs Python 3 and Microsoft Edge or Google Chrome. 400 games take about 10 minutes.
Games cycle through 1v1, 3-player FFA, 4-player FFA and 2v2. A game is stopped
after 1000 turns or 60 seconds and counted as a timeout.

What the report shows:
- **Turns per format**: average, median, slowest 10% (p90), longest. A turn is one player's turn, like the in-game TURN counter.
- **firstWins**: games won by whoever went first.
- **perTurn**: average hand size, MP, gold and HP at the start of a turn.
- **actions**: how often players pray, discard or use a card; attacks per turn, average attack power and how much armor blocks;
  damage and healing per turn; `mpStarvedShare` = turns where someone holds miracles but can't afford any.
- **dmgBy / healBy**: which cards dealt the most damage and healing.
- **lowPlay**: cards that are drawn often but rarely played (armor always shows 0, since it's only used when you're attacked).

`setw.py` changes draw weights in `cards.js` from the command line, e.g.
`python tools/sim/setw.py potion=4 buckler=6`.

Bots aren't people: treat the numbers as a direction, not a promise.
