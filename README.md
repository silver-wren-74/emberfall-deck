# Emberfall Deck — 30 cards, 10-floor branching map, declared intents, Ash King boss

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/silver-wren-74/emberfall-deck/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/silver-wren-74/emberfall-deck/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A complete, original roguelike deckbuilder that runs offline in a desktop browser.
Draft cards into combos, read enemy intents declared a turn ahead, and climb a
branching map of battles, elites, rests, shops, events and treasure rooms to kill
the Ash King on floor 10 — or burn trying and shuffle up a new seed.

## What is in the game

- **30 cards** (starter / common / uncommon / rare, attacks, skills, powers), each
  with an upgraded `+` form: Burn stacking into Detonate, Block turned into
  Bulwark Slam damage, Vulnerable before a Heavy Maul, Adrenaline draw engines,
  Inferno Crown and Mirrorplate powers, Cataclysm finishers.
- **Combat with the full loop on screen**: deck pile, 5-card hand (keys 1-9),
  3-energy orb, discard/exhaust piles, Block, Strength, Weak, Vulnerable,
  Burn and Poison ticks, floating damage numbers, synthesized sound.
- **11 enemies** with declared intents (attack N, defend, buff, hex, summon):
  imps, rats, brutes, witches, hounds, wraiths, golems, a summoning Pyre
  Mother, two relic-dropping elites and the 150-HP Ash King boss.
- **A branching 10-floor map** that visibly ends at the crown: choose between
  battles, elites, rests (heal or upgrade), shops (buy / remove / heal),
  gamble events and treasure rooms. 10 relics bend each run.
- **Run summary with score**, seeded runs (`?seed=`), deck viewer (D), help (H).

## Play it

```sh
node serve.ts          # http://localhost:8080
```

Mouse: click a card, then its target. Keys 1-9 play cards, Space ends the turn,
D shows the deck, H shows help, Esc cancels. No network, no build step, no
libraries — plain HTML/CSS/ES modules under `game/`, art drawn as inline SVG,
sound synthesized with WebAudio.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the kit's `vendor/makefun-game.ts`.

## Layout

- `game/src/cards.js` — the 30-card pool as data
- `game/src/enemies.js` — enemy types and intent cycles
- `game/src/combat.js` — energy/hand/piles/status engine
- `game/src/map.js` — branching room map generation
- `game/src/run.js` — run state, rewards, shop, events, score
- `game/src/relics.js` — 10 passive relics
- `game/src/render.js` — every screen, cards, intents, map
- `game/src/icons.js` — original SVG icons and creature art
- `game/src/audio.js` — WebAudio synth effects
- `game/src/main.js` — input wiring and screen flow
- `game/src/shots.js` — `?shot=` screenshot states
