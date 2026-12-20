# King's Hold — Archer Defense Tycoon

**Play it:** https://taran0007.github.io/kings-hold/

The playable-ad loop as a real, full game. You are the king: your archers
follow you and auto-shoot, kills spill coins that stack into a tower on your
back, and you pour those coins into build pads to recruit archers, raise
towers, forge damage and repair walls — while red hordes and giants march
on your Keep.

## What's inside

- One big continuous map (~170x120): Keep, palisade with 3 gates, east field,
  north pine forest + gold mine, south quarry, far-east ruins with an elite camp
- 16 build pads (recruit, forge, walls, market, stable, shrine, 4 tower types,
  gold mine...) — stand on a pad and coins pour in
- **96 upgrades** across 6 trees (Men, Towers, Walls, King, Economy, Abilities),
  16 per tree, plus 20 roguelite blessings (pick 1 of 3)
- 9 enemy types: grunt, runner, shieldbearer, brute, spitter, shaman,
  golden goblin, boulder crew, giant boss every 5 waves, endless after 20
- Treasure chests with rarity tiers (Wooden/Silver/Golden/Royal), shown odds
  and a pity timer — earned only, never paid gambling
- Arrow Rain + Rally abilities, combo fever, quests, crowns meta-shop,
  achievements, daily quests, adaptive procedural music and SFX
- 38 custom low-poly 3D models (rigged + animated characters) embedded in
  the single-file build; procedural fallback art if models fail to load

## Controls

- Joystick (touch/mouse) or WASD / arrow keys to move
- Stand on a green pad to spend coins
- `1` Arrow Rain, `2` Rally, `U` Upgrades, `Space` call wave early

## Run locally

Open `index.html` in any modern browser — it is one self-contained file
(~2.9 MB, models gzipped inside), works offline from `file://`, no server,
no CDN, no ads.

Source layout: `src/game.js` (game), `style.css`, `vendor/` (Three.js r170 +
GLTF loader), `tools/build-standalone.mjs` (rebuilds `index.html` from
source + `assets/models/*.glb`), `tests/smoke.mjs`,
`RESEARCH-AND-BUILD-PLAN.md` (the research the game was built from),
`MODEL-PROMPTS.md` (prompts used to generate the 3D models).

Original name, art and code. Not affiliated with Kingshot.

## Build

`index.html` is generated — do not edit it by hand. Edit `template.html`,
`src/game.js` or `style.css`, then rebuild:

```sh
node tools/build-standalone.mjs   # writes index.html + Kings-Hold.html
node tests/smoke.mjs
node tests/headless.mjs           # Codex QA harness
```

The build works from a clean checkout: if `vendor/nunito.woff2` or
`assets/models/*.glb` are absent (binaries are not in git), they are
recovered and validated from the shipped `index.html` bundle. The builder
fails loudly if any template substitution is missing or duplicated, so a
stale bundle cannot be produced silently. Output is deterministic:
rebuilding unchanged source yields an identical file hash.
