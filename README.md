# Picky Guests

A casual puzzle about feeding difficult guests. Pick a dish, choose who gets it first, and watch it travel around the table. Everyone must leave full, and every dish must be empty.

30 dinners, 8 guests, English and Russian. An Android version is in closed testing.

| | | | |
|---|---|---|---|
| ![Dinner 8](docs/table.png) | ![Meeting the Copycat](docs/guest.png) | ![A big table](docs/seats.png) | ![A win](docs/win.png) |

## Play

Download the repository and open `index.html` in a browser. There is nothing to install or build. To see any dinner right away, open Settings and turn on "For testing: unlock all dinners".

## How it works

The player makes two choices per move: which dish, and which guest it starts from. The dish then goes clockwise, and each guest follows one simple rule.

| Guest | Rule | First dinner |
|---|---|---|
| Granny | Always takes a piece | 1 |
| Grandpa | Takes only the last piece | 2 |
| Miss Shy | Never takes the last piece | 4 |
| Big Eater | Takes two pieces | 6 |
| Copycat | Takes if the neighbor before took | 8 |
| Snob | Takes only if he is first | 12 |
| Sweet Tooth | Eats only sweet dishes | 14 |
| Miss Diet | Takes a piece, then skips a round | 18 |

From dinner 10 the player can also move one guest to another seat, once per dinner and only before the first dish.

## Design decisions

**One new thing at a time.** New guests never arrive in neighboring dinners after the opening two. Each one is shown in a short animated scene, then gets a dinner or more to settle in.

**Three-piece dishes.** Early builds had more pieces than guests, so tapping at random worked. Smaller dishes made every choice count.

**One seat change instead of many.** Unlimited seat changes made the game easier, because any mistake could be repaired before the next dish. With one change before the first dish, the player has to plan the whole dinner.

**No waiting timer.** An early build paused the game after two losses. It was removed: players can retry as often as they like, and test data will show where they get stuck.

## Difficulty curve

![Chance to win on the first try, dinners 1 to 30](docs/difficulty.svg)

The rules live in `engine.js` without any graphics, so a script can play every dinner. It estimates how often an attentive player wins on the first try. Levels were picked to fit the curve: gentle at the start, real choices from dinner 4 or 5, and a breather after each hard dinner.

This is a simulation, not player data. Real players will be compared with it during the closed test.

```
node tools/difficulty.js
```

## Files

| File | What it does |
|---|---|
| `engine.js` | Rules, solver, no graphics |
| `levels.js` | All 30 dinners |
| `game.js` | Table, map, moves, seat changes |
| `people.js`, `guests.js`, `dishes.js`, `scene.js`, `ui.js` | Graphics, drawn as SVG in code |
| `tour.js`, `i18n.js` | First-run slides, translations |
| `tools/difficulty.js` | Difficulty estimate |

Plain JavaScript, no libraries. Analytics is switched off in this version. Code comments are mostly in Russian.

## Credits

Game design and direction: Noon Bureau.

© 2026 Noon Bureau. All rights reserved. You are welcome to play and read the code, but please do not copy or republish the game or its art.
