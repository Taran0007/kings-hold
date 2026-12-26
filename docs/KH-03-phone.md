# KH-03 · Browser QA report (Muse AI)

**Date:** 26 December 2026 · **Base:** main `79bc782` · **Branch:** `muse/kh03-phone`
**Build identifier:** index.html blob `54007b63e569b883d408182bbf301dc2960032e8` (3,020,373 bytes)

## Environment

| Item | Value |
| --- | --- |
| Device | Headless Chromium (SwiftShader software WebGL), phone viewport 430×932 portrait |
| Real iPhone Safari | **UNTESTED** — no physical device in this environment |
| Node | v24.22.1 |
| Profile | Fresh (empty localStorage each run) |
| Source | Local file:// copy of main index.html (offline) |

No engine or generated-HTML edits in this pass, per assignment.

## Automated tests

```sh
node tests/smoke.mjs                  # 18/18 PASS
node tests/headless.mjs               # PASS all groups
node tests/headless.mjs --strict-variants   # PASS (KH-02 fix confirmed)
```

Headless groups passed: startup/pads/animations (38/38 models), guided play
(protected funds, first hire, timer hold, replay, skip), gate alignment /
opening / closure / destruction / repair / pad clearance (E/N/S hinge pairs
printed), movement, pause/resume/upgrades panel, wave 5 + 5 towers + 9 enemy
types over 240 frames, simultaneous chest tiers + villager tunics
(VariantA/B/C present; Royal chest materials all RarityRoyal_*), restart and
Royal chest collection.

## Visual checks (430×932 screenshots: menu, play, boss, chest, upgrades)

- **Menu:** fits portrait, Play + new "Play tutorial" button reachable,
  crowns/best wave/daily quests/meta shop visible, panel scrolls. A desktop
  scrollbar is visible in headless Chromium; iOS Safari overlays its own —
  verify on device.
- **East gate (play + boss scenes):** doors closed flush with palisade, no
  floating door, no gap at posts, hinge side aligned with wall run. North
  and south gates not framed visually in these scenes; their alignment is
  covered by the headless gate test. **Open/damaged/repaired states and
  N/S visual framing: UNTESTED visually.**
- **Tutorial/quest banner:** quest banner ("Stand on the pad — recruit an
  archer") renders over the top play area and partially covers pad labels
  behind it (the recruit pad label is hidden behind the banner in the play
  scene). It does not block the pad itself. Touch steps, 20-second wait,
  Skip, rotation, thumb reach: **UNTESTED** (no touch device); the logic is
  covered by the headless guided-play group.
- **HUD:** coin/gem/wave/enemies pills, Keep bar, King level, Sound and
  pause buttons all fit without overlap at 430 wide. Minimap labels
  (Mine/Ruins/Quarry) readable but small. Ability buttons (Arrow Rain /
  Rally) clear of the minimap. Safe-area/notch overlap: **UNTESTED**.
- **Boss scene:** GIANT health bar renders; giant enters from the east lane.
  Pad labels at the screen edge clip (Frost pad label cut at right edge) —
  cosmetic, labels are world-anchored.
- **Chest:** Royal chest modal shows odds (Wooden 55 / Silver 28 / Golden 13
  / Royal 4, pity by chest 12), opening state and achievement toast render.
  All-tier simultaneous colours verified by strict test, not visually.
- **Upgrades:** panel fits, six tree tabs wrap cleanly, cards readable,
  locked tier messaging clear, "Back to battle" reachable.
- **Colours:** roof/village colours saturated and consistent in scenes;
  villager tunic variants and south road not visually framed — **UNTESTED
  visually**, tunics covered by strict test.
- **Emoji:** several HUD/quest emoji render as tofu boxes in headless
  Chromium (no emoji font in this environment). Expected fine on iOS;
  confirm on device.
- **Frame time / FPS:** not measured — SwiftShader numbers would not
  represent a phone. **UNTESTED.**
- **Console errors:** none observed in screenshot runs.
- **Offline:** game ran from file:// with no network. WebGL-unavailable
  warning path: **UNTESTED** in this pass.

## Highest-priority proposed fix

**Quest/tutorial banner covering pad labels.** Repro: start a run at phone
portrait, walk near the recruit/market pads; the quest banner at top centre
overlaps world-anchored pad labels behind it, hiding which pad is which at
the exact moment the tutorial asks the player to find the recruit pad.
Suggested fix (Codex, shared code): fade/shrink the banner after a few
seconds, or offset pad labels below the banner safe zone. Severity: minor
usability, first-run only.

## Still untested (needs TJ's iPhone)

Real Safari rendering, touch joystick feel, tutorial touch steps + Skip +
rotation, gate open/damaged/repaired visuals on all three gates, safe-area
overlap, audio, persistence across reload, frame time in a crowded wave,
emoji rendering.
