# entry-kart186-20261223

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/kongfuchongerhao/entry-kart186-20261223/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/kongfuchongerhao/entry-kart186-20261223/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

**LANTERN SLIPSTREAM — drift-charged lanterns light the racing line,
slipstream duels and Tea Alley shortcuts · 12 racers · 3 laps · 8 items ·
1 midnight tea-harbor circuit**

A complete kart racer for the make.fun "best kart racer game" bounty,
set at a midnight tea-harbour festival: twelve lantern-masted karts on a
268-segment cobbled pseudo-3D circuit of market S-bends, a lighthouse
climb, a bridge descent and a festival hairpin. You are Momo, starting
8th on the grid, with a finish you can cross first.

## Five interlocking systems (all visible on the HUD)

1. **Drift charge** — hold SHIFT while steering at speed; your mast
   lantern turns blue, then gold. Release for a tiered boost.
2. **Slipstream** — sit in a rival's wake and the meter fills; at full
   it fires a burst that does the overtaking for you.
3. **Lantern coins** — every 5 coins raises your top-speed tier, so the
   racing line through coin arcs is a real strategic choice.
4. **Position-weighted items** — ? crates roll one of 8 pickups: chili
   boost, kite shield, ink slick, firecracker, coin magnet, lantern
   oil, tea steam, golden bell. Leaders get defence, tail-enders get
   fireworks.
5. **Tea Alley shortcut** — once per lap a decision panel offers a cut
   through the market stalls: ~1.4s gained, 38% chance of an ink-slick
   spin unless your kite shield is up.

Around them: a live 12-racer tower with gaps, lap/split/best clocks,
harbour crosswind gusts, off-road slowdown, kart-to-kart bumps, seeded
AI racing lines with honest rubber-banding, live commentary, a circuit
minimap, and a full podium + results sheet when you cross the finish.

## Controls

W/↑ accelerate · S/↓ brake · A D / ← → steer · SHIFT drift · SPACE item
· Q Tea Alley shortcut · P pause · R restart. Mouse: click the item
slot or the PAUSE / RESTART / SHORTCUT buttons.

## Screenshots

1. **Peak** — lap 2, 3rd, gold drift charging, slipstream building,
   firecracker in hand, Tea Alley decision open.
2. **Items** — mid-pack with the full 8-pickup table, shield up.
3. **Climax** — final lap, slipstream burst, rival spinning, shortcut
   decision for the lead.
4. **Finish** — 100% complete: podium, all 12 results, race stats.

## Run it

Static files, no build step, no network. Serve the folder and open:

```
python3 -m http.server 8080 --directory game
# then http://localhost:8080
```

`main.ts` (Node 22) is the make.fun entrypoint: it copies `game/` and
`screenshots/` to `/output` (`MAKEFUN_OUTPUT_DIR` locally) and writes
`dossier.json` with the vendored make.fun game library. Add
`?selftest=1` to run the headless checks (every item, shortcut, drift,
pause, finish flow) in the console.

MIT licensed; see LICENSE. No network requests, no tracking, no
external fonts or scripts. All art is drawn in code; all names, racers
and the harbour are original.
