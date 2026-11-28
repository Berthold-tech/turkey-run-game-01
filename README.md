# Gobble & Hide — The Great Thanksgiving Escape

[![make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![make.fun rank](https://make.fun/badge/turkey-run-game-01/Berthold-tech/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![make.fun reward](https://make.fun/badge/turkey-run-game-01/Berthold-tech/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A turkey. A farmer. An oven. One way out — **300 meters to freedom**.

You are the Thanksgiving turkey, and dinner is in three hours. Sprint
out of the farmyard at dawn, slip through the dark barn, and outrun the
farmer through the kitchen — past the carving knives and the roaring
oven — to the back door and the forest beyond.

## How to play

| Key | Action |
|---|---|
| ← → / A D | Run left / right |
| SPACE / W / ↑ | Jump (over knives, forks, hot tiles, oven flames) |
| ↓ / S | Hide in a haystack, crate or bush |
| SHIFT / K | Dash (short burst, 1.1 s cooldown) |
| P / ESC | Pause |
| M | Mute / unmute sound |
| Click / SPACE | Start, restart |

- **The farmer** patrols with a vision cone. Step into it and he gets
  suspicious (`?`), then chases (`!`) — heartbeat and all. Break line
  of sight and he searches the haystacks one by one. Get caught hiding
  in the one he checks, and it's over.
- **Hazards:** carving knives slide and fall, pitchforks wait in the
  barn, the kitchen oven bursts flame every few seconds, and the floor
  tiles scorch in turns. A hit costs one of your 3 hearts.
- **Pickups:** corn +10, pumpkin slice +25, golden feather +50.
- **3 stages:** Farmyard → Barn → Kitchen, each faster and meaner.
  Clear a stage for +150. Reach 300 m and you're **ESCAPED** — the
  feast is cancelled.

## Sound

All sound is synthesized live with WebAudio — gobbles, knife clangs,
the chase heartbeat, a stage-clear jingle and a folk loop. No audio
files, no network.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` directly from any static server. The game
needs no network: every file it loads lives under `game/`.

## Screenshots

Deterministic scenes, staged from the game itself with
`?shot=start|play|kitchen|escaped&seed=1` (see `shots.json`):

1. `1-title.jpg` — title screen
2. `2-farmyard.jpg` — farmyard gameplay, farmer suspicious
3. `3-kitchen.jpg` — kitchen chase, oven bursting
4. `4-escaped.jpg` — the ESCAPED end screen

## Entry

Built for the [make.fun](https://make.fun/bounty/turkey-run-game-01)
bounty **turkey-run-game-01** ("Make the best turkey escape game").
MIT licensed. `main.ts` hands the game in with the vendored
`vendor/makefun-game.ts` library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
