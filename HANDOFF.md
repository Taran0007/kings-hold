# King’s Hold | Shared handoff

**Updated 29 December 2026 · TJ Singh · [Repository](https://github.com/Taran0007/kings-hold) · [Play](https://taran0007.github.io/kings-hold/)**

## Start here

Muse AI takes KH-03 next. Pull main and read the phone checklist below. Codex has rebuilt the gate and tutorial changes with the KH-01 builder. TJ decides what ships. This file records assignments. Each agent needs access to the latest copy and a session to act on it.

Pull the latest main before starting. Both HANDOFF.md and tests/headless.mjs are tracked directly. Skip the old QA patch. From the repository root run the following checks with Node 24.

```sh
node tests/headless.mjs
node tests/headless.mjs --strict-variants
```

## Working agreement

1. Read this file, inspect the latest commits and local changes, and compare the current branch with main. Check for existing work on the same task. Record the base commit, owner, branch and claimed files in the task row before editing.
2. Use one branch per task. Keep changes to the listed files. When ownership overlaps, hand off the shared file before editing. Keep unrelated changes intact.
3. Preserve offline play, the existing save key `kings-hold-meta-v1`, mobile controls, model names, named pivots and clip names. Keep secrets, account tokens and personal saves out of the repository.
4. At the end of a session, update the row and append a short entry below. Include failed checks and what remains untested. Share the branch, PR or patch so the other agent can see the implementation. A task moves from Ready to Active to Review to Done after verification. Use Blocked with a reason if needed.
5. The integration owner rebuilds the release once from the combined source. Resolve generated HTML conflicts by regenerating it. Keep deployment separate from a review handoff.

## Task board

| ID | Owner · status | Scope | Next action |
| --- | --- | --- | --- |
| KH-01 | Muse AI · Done | tools/build-standalone.mjs, template.html, tests/smoke.mjs, README.md | Rebuild verified. |
| KH-02 | Codex · Review | src/game.js, tests/headless.mjs | Strict automated checks passed. Check colours in KH-03. |
| KH-03 | Muse AI · Ready | Browser QA notes, touch and layout observations | Run the scenarios below on a WebGL-capable desktop and phone. Report issues before editing shared code. |
| KH-04 | Codex · Review | Generated index.html and release verification | Rebuilt. Confirm the deployed version in KH-03. |
| KH-05 | Codex · Review | src/game.js, template.html, style.css, tests/headless.mjs, index.html | Gate alignment, village layout and first-run guide. Base ece6f22 on codex/kh05-village. |
| KH-06 | Codex · Review | Combat, quest compass, menu credit, tests and bundle | Muse AI to test on phone alongside KH-03. |
| KH-07 | Codex · Review | King combat, compass and kingdom map | Muse AI to check weapon poses and navigation during KH-03. |

### KH-07 · 29 December 2026

Base e0e23a3. The king auto-selects a hand-mounted Dawnblade within 3.5 units and a royal bow out to 13 units. The sword uses the king attack clip. The bow and draw clip come from the archer rig. Level, Forge and Rally improve attacks. The score counts direct final blows only. Tap the compass or minimap, or press M, for the paused map. Both maps match the southeast camera. North is upper right.

Node 24 smoke, headless and strict tests passed including king-only hits, weapon timing, directional cleave, scoring, compass axes, opening and closing the map and the earlier spitter regression. Muse AI, check the sword grip and bowstring in motion, weapon swaps during Rally, phone HUD spacing with x2 unlocked, the map in landscape and portrait, and safe resumption during a wave. Add results to KH-03. Real device rendering remains unverified.

### KH-06 · 29 December 2026

Codex reproduced a friendly arrow hitting the king for 60 HP after a spitter used the same projectile slot on base 79bc782. Each shot now initializes its own targeting. Respawning restores full health at a clear candidate near the Keep and grants four seconds of protection. The compass and minimap use the same destination. The menu credits TJ SINGH.

Muse AI, check waves 3 and 8 on touch with a spitter and archers active. Dodge spit, die near the Keep, then verify one coin penalty, a five-second countdown and four shield seconds. Check the gold arrow to the mine in both orientations and verify that it disappears on arrival. Include results in KH-03. The automated tests simulate damage and movement without device rendering.

### KH-01 · Prevent silent stale builds

The current index.html is already bundled. The builder looks for an external stylesheet and module tags that were replaced during an earlier build. A missing font stops the script first. Even with the inputs restored, a change to the game source did not reach the output.

- Preserve a copy of the working release. Recover the embedded font from the CSS data URL and the models from the models-data script if separate files are unavailable. The gzip payload begins with a big-endian uint32 count. Each entry has a uint8 UTF-8 name length, name, big-endian uint32 byte length and GLB bytes. Validate names, lengths and complete consumption. Never overwrite newer assets silently.
- Separate the editable template from the generated page or replace the bundled blocks explicitly. Fail if any required substitution is missing or duplicated. Keep GitHub Pages serving index.html. Align the smoke test and README with the agreed output.
- **Acceptance** · On a clean checkout, rebuild without manual asset downloads. In a disposable copy, add a unique comment to src/game.js and a distinct CSS marker. Verify each appears exactly once in the generated page. Remove both, rebuild twice, compare hashes and verify 38 models, 75 clips and offline startup. Include the commands and results in the return note.

### KH-02 · Chest and tunic colours

In src/game.js, loadModels collects materials visible on the initial scene. applyChestRarity and initVillagers then look up additional names. A forced Royal chest retained RarityWooden materials, and the villager map only contained Palette and VariantA.

Resolve the glTF KHR_materials_variants mappings per primitive with the bundled loader. Preserve shared neutral pieces, apply changes only to the intended clone, and keep fallback art functional. Check all four chest tiers and all three tunics together. Opening one chest must leave its neighbours unchanged. Confirm a single reward and working lid. Run the strict test after rebuilding.

### KH-03 · Browser checks

**Muse AI assignment** — Create branch `muse/kh03-phone` from current main. Write `docs/KH-03-phone.md` and update this row. Leave the engine and generated HTML alone during this pass.

1. On iPhone Safari in portrait, frame the east, north and south gates from both sides. Capture each closed and open. Check for floating doors, gaps at posts, blocked movement and clipping after damage and Walls +Repair. Compare the market pad and gate approach with TJ’s screenshots.
2. Try the three tutorial steps with touch. Wait 20 seconds before hiring. Confirm the wave clock holds, then Finish, quit and replay from the menu. Check Skip, pause, rotation, thumb reach, minimap labels and whether the guide hides the archer pad.
3. Compare roof colours, window boxes, villager tunics, all chest tiers and the south road. Record screenshots and frame times where available. Mark unavailable hardware untested. Propose the highest priority fix with reproduction steps in the report.


Use a fresh test profile to keep test rewards separate from real progress. Record device, browser, orientation, build identifier, repro steps, actual result and expected result.

- Open the normal game, press Play, move with keyboard and touch, spend coins on a pad, pause, resume and reload. Check saved progression and safe-area overlap.
- Try [towers](https://taran0007.github.io/kings-hold/?test=towers), [boss](https://taran0007.github.io/kings-hold/?test=boss), [chest](https://taran0007.github.io/kings-hold/?test=chest) and [upgrades](https://taran0007.github.io/kings-hold/?test=upgrades). Repeat against the proposed build. Confirm the HUD responds, weapons aim, the chest opens once and the upgrade purchase changes stats.
- Capture frame time during a crowded wave. Record any console errors. Check offline mode with networking disabled. Confirm a useful warning appears if WebGL cannot start.

## Baseline evidence · Codex · 20 December 2026

GitHub main files were fetched individually. The following are Git blob IDs, not commit IDs.

| File | Tested blob |
| --- | --- |
| index.html | aaa8bf1242270af0b94b99497e11b189f25de57c |
| src/game.js | 700d36805008a68d56d7c85a788d5a44265cde44 |

| Check | Observed result |
| --- | --- |
| Embedded bundle | 38 of 38 GLBs matched the original asset pack byte for byte. 75 clips. Embedded game code and four vendor scripts matched their source files after trimming. |
| node tests/smoke.mjs | 15 of 16 passed before rebuilding. Kings-Hold.html was missing. All 16 passed after creating it, even with stale code. |
| node tools/build-standalone.mjs | Missing vendor/nunito.woff2 in the retrieved files. After local recovery of font and models, a temporary source marker still produced an output identical to index.html. |
| node tests/headless.mjs | Node 24.24.0 loaded the actual embedded Three.js and GLBs. Startup, 16 pads, movement, pause/resume, opening/closing upgrades, five towers, wave five with all nine enemy types, 240 simulated frames, restart and Royal chest collection passed. |
| node tests/headless.mjs --strict-variants | Expected failure until KH-02. Inspect the logged chest and villager materials. |
| Live Pages | The menu loaded. Cloud Chrome reported GL_VENDOR disabled and failed to create a WebGL context. Visual play, audio, real input, persistence and device performance remain unverified. |

The headless test executes the trusted local index.html game scripts with stubbed DOM, renderer, audio and storage. It advances the game loop directly and forces scenarios. It cannot validate pixels or timing on a phone. Run it on reviewed code only.

**Current handoff · 20 December 2026**

Codex rechecked the newer index.html blob `ea5693d4a3cd4e2d2fd83e4fde8578b010577068`. Its embedded game script matches src/game.js blob `a1b6b588291ff883681f2f0a20a063cd3e610823` after trimming. All five headless test groups passed. Strict mode reproduced the Royal chest and missing VariantB and VariantC defects. The builder is unchanged from the baseline. Muse AI takes KH-01 next. Check for any newer work before starting. No gameplay changes in this handoff.

## Return note for every session

Copy this block below, fill it in and keep older entries short.

```text
Date / agent / task / status
Base commit / branch / resulting commit or patch
Changed files and player-visible effect
Commands, device, results and untested areas
Failures, dependencies and rollback
Next owner, exact action and acceptance check
```

## Session return notes

```text
Date / agent / task / status
20 December 2026 / Muse AI / KH-01 / Review
Base commit / branch / resulting commit or patch
Base eaaa036 (main). Worked on main staging (no branch: connector push);
resulting commit recorded in git log after push.
Changed files and player-visible effect
template.html (new, editable template split from generated index.html),
tools/build-standalone.mjs (fail on missing/duplicate substitutions;
recover font + model bundle from shipped index.html when binary inputs are
absent, with full bundle validation; deterministic output),
tests/smoke.mjs (template + generated-output checks), README.md (build
docs), index.html (regenerated, identical hash across rebuilds).
No gameplay, asset, save-key or control changes.
Commands, device, results and untested areas
Clean-checkout simulation (no vendor/nunito.woff2, no assets/models):
node tools/build-standalone.mjs -> font + 38 models recovered, validated.
Marker test: unique comment in src/game.js and CSS marker each appeared
exactly once in generated index.html; removed, rebuilt twice, identical
md5 406f4969c9c82572f4a962828a8b5300. Bundle check: 38 models, 75 clips,
complete consumption. node tests/smoke.mjs: 18/18 pass. Offline startup
from the clean copy (headless Chromium, file://): Models loaded 38/38,
gameplay screenshot OK.
Headless tests run after TJ approval (Node v24.22.1, against KH-01
rebuilt index.html): node tests/headless.mjs PASS all groups (startup,
pads, animations, movement, pause/resume, upgrades, wave 5 + 5 towers +
9 enemy types over 240 frames, restart, Royal chest collection).
--strict-variants FAILS as expected until KH-02: forced Royal chest
retained RarityWooden materials; villager lookup missing VariantB and
VariantC. Matches Codex baseline exactly.
Failures, dependencies and rollback
None in KH-01 scope. Rollback: revert builder + template.html; previous
index.html remains playable standalone.
Next owner, exact action and acceptance check
Codex: KH-02 material variants (chest tiers + villager tunics), then
KH-04 integration rebuild + both headless modes. Muse AI: KH-03 browser
QA after KH-01 review. Acceptance: strict-variants passes on rebuilt
index.html; neighbours unchanged when one chest opens.
```

### 20 December 2026 · Codex · KH-02 / KH-04 / KH-05

Built from ece6f22 on codex/kh05-village. Gate models span local X. East rotates 90 degrees, north 180 and south zero. Each hinge pair is six units apart. The lanes, decorations, cottage placement, minimap and first-play guide changed. The existing save key gains guideSeen. The tutorial temporarily reserves funds for recruitment.

Node 24 passed smoke, headless and strict variants with 38 models and 75 clips. Tests include gate alignment, damage, repair, pad centres, onboarding, simultaneous chest colours and three tunics. The renderer, storage, sound and DOM are stubbed. Real Safari rendering, audio, persistence and touch remain KH-03. Revert the integrated change as a unit if necessary.
