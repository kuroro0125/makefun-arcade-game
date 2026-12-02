# PULSEGRID — Neon Arena Wave Shooter

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/kuroro0125/makefun-arcade-game/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/kuroro0125/makefun-arcade-game/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

**16 waves + endless mode · 11 enemy types (2 bosses) · 6 weapons · 6 power-ups · 6 hangar upgrades · 3 ships · combo scoring · dash · run-analysis diagnosis · recent-runs ledger**

A neon arena wave shooter in vanilla JavaScript + Canvas 2D. No libraries, no image assets — every sprite is drawn in code and every sound is synthesized with WebAudio (SFX plus a lookahead A-minor sequencer: bass line + arpeggio).

## How to play

- **WASD / arrows** — move · **Mouse** — aim · **Click / Space** — fire · **Shift** — dash · **P / Esc** — pause
- **Enter** — start run · **E** — endless · **H** — hangar · **R** — records
- Clear each wave before the grid overwhelms you. Chain kills to grow the combo multiplier, grab power-ups (Aegis shield, Overdrive, Triad shot, Magnet, Nova, Repair), and spend the shards you earn in the Hangar on permanent upgrades and new ships.
- Bosses wait at waves 8 and 16: the **Warden** (radial bursts, spawns Mites) and the **Dreadnought** (spread volleys, then a telegraphed charge).

## What's inside

- **Data-driven content** — waves, enemies, weapons, power-ups, upgrades and ships are declarative tables in `game/src/data/`; one shared kit of sim systems runs them all. All tuning numbers live in a single module (`game/src/data/numbers.js`).
- **38 small JS modules**, one job per file: engine (fixed-step loop, input, synthesized audio, particles, screen shake, collision), sim (state, player, bullets, foes, spawner, pickups, combat), render, UI (HUD with 8 displays incl. boss bar and radar, title, game over, hangar, records), and meta (save/ledger, run diagnosis, demo AI, screenshot scenes, self-test).
- **Progression that persists** — localStorage save: shard wallet, hangar upgrades, unlocked ships/weapons, best score, and a ledger of your last 8 runs, shown on the Records screen and the game-over screen.
- **Run analysis** — every game over ends with a diagnosis built from your run stats: what killed you (deaths by enemy type), accuracy and combo coaching, and a pacing tip.
- **Live title screen** — the attract-mode demo AI plays a real run behind the menu.
- **Self-test** — open `game/index.html?selftest=1` for a headless 90-second AI-piloted simulation that verifies boot, spawning, scoring, wave progression and survival (currently passing all checks). `?shot=<scene>` renders the composed screenshot scenes used for this entry's captures.

## Run it

Open `game/index.html` in any modern browser — that's all. Everything is static; there is no build step and no server-side code.

## Entry

Built for the make.fun competition [best-arcade-game-20261201-2000](https://make.fun/bounty/best-arcade-game-20261201-2000). The hand-in program is `main.ts` (kit-provided); the game itself is entirely original code written for this entry.
