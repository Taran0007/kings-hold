# King's Hold — Research & Build Plan

> Goal (TJ, 2026-12-20): a game like the Kingshot playable-ad videos he sent —
> same bright isometric graphics style — but an actual addictive game with
> proper mechanics, a big big map, chests with a dopamine rush, and deep
> research behind every aspect: moments, animations, hits, sounds, map,
> upgrades. Research first, write this file, then follow it one by one.
>
> Original name/art/code. We take the *genre loop* (which no one owns), not
> Kingshot's name, logo or assets. No forced ads, no paid gambling: chests
> are earned in-game only, odds are shown, pity timer guarantees rarity.

---

## 1. What the reference videos actually show (frame by frame)

Two clips, both the same fantasy:

1. A cartoon **king** runs around a small palisade base (joystick movement).
2. **Blue archers** follow him in a squad and auto-shoot.
3. **Red enemies** march in lanes toward the base; a **giant** with a sword
   smashes the gate. Damage numbers pop (`-20`).
4. Kills spill **coins**; the king collects them and they stack into a tall
   **tower on his back**.
5. He stands on **green floor pads** with a coin price; coins pour out of the
   stack into the pad and a thing appears: more archers, an **archer tower**,
   a **forge** (blue bow stack = damage tier), **walls/gates** repaired.
6. Camera is isometric, bright saturated green grass, dirt yard, wooden
   palisade, thatched huts, cliffs. Everything chunky and readable at a glance.

Regulator/press research confirms this is exactly the ad format: "a cartoon
king character who led a group of archers. Enemies approached a small base
using three lanes… looted coins… purchase more archers and upgrade their
base. Areas… shown on the floor with square icons and the number of coins
required" (UK ASA ruling on Kingshot ads, Nov 2026). The installed game is a
slow 4X town-builder — which is why people want the ad itself as a game.
**Our product: the ad, honest and complete, with real depth underneath.**

Sources:
- ASA ruling: https://www.asa.org.uk/rulings/century-games-pte-ltd.html
- Games like the ads: https://arcadewhale.com/blog/games-like-the-kingshot-ads/
- Playable-ad analysis: https://admiral.media/playable-ads/strategy/

## 2. Genre research — what makes each neighbour addictive

### 2.1 Arcade idle (My Perfect Hotel, Burger Please, Mini Mart)
- One thumb, portrait-friendly, bright low-poly, **an animation on every task**.
- Core loop: gather → things **stack on your back** → carry → pour into a
  station/pad → cash lands on the floor → collect → buy the next pad.
- "Walking is routing. The player's time is the scarce resource; the decision
  is where to stand next." Staff automate old walks so the player takes the
  next, longer walk. **Always something to buy** — a new pad every 1–5 min.
- Progress bars everywhere so progress is *felt*; confetti on purchase.
- Sources: https://arcadewhale.com/blog/arcade-idle-games-online/ ·
  https://arpubrothers.com/blog/burger-please-deconstruction-of-the-game/

### 2.2 Survivors-like (Vampire Survivors, Archero)
- Two verbs only: **move** and **choose an upgrade**. Attacks are automatic,
  so positioning becomes the skill.
- XP gems → level up often → **choice of 3** (new weapon / upgrade / passive).
  Builds differ every run; synergies/evolutions reward planning.
- **Feedback density**: screen constantly full of numbers, gems, explosions —
  something is always happening. Chests from elites are anticipation peaks.
- Meta-progression between runs (permanent stat shop) makes even a failed run
  feel like progress; meta is a scaffold, not a grind.
- Tension: flee the horde vs dive in to collect gems/coins/chests.
- Sources: https://datafield.dev/video-game-design/part-08/chapter-35/case-study-01.html ·
  https://playtested.net/article/2023-03-20-this-game-is-so-good-it-created-its-own-genre-full-review-vampire-survivors/

### 2.3 Tower defense (lane TD)
- Balance question: affordable DPS vs wave HP — design both curves together.
  Enemy HP grows ~1.12–1.18×/wave; 1.25× walls the player by wave 2.
  Target pressure (needed DPS / owned DPS) 0.6–0.95 with breathers.
- Enemy archetypes each counter one lazy build: fast (beats slow shots),
  armoured (beats rapid low damage), swarm (beats single-target),
  tank/boss (HP spike), healer/shielded (punish slow DPS), ranged (punish
  hiding behind walls).
- Introduce a new enemy every 2–3 waves, telegraphed; boss every 5 waves.
- Short build phase, next-wave preview, **early-call bonus**, fast-forward.
- Sources: https://funcoding.ai/en/skills/gamedev-skills/awesome-gamedev-agent-skills/tower-defense/ ·
  https://skillmd.com/skills/yhyu13/game-tower-defense

### 2.4 Retention / session design (mobile)
- First session is everything: fun within 30 s, teach by doing, one mechanic
  at a time, no text walls, HUD < 15% of screen, max 3 primary actions.
- Three loops at three timescales: moment loop (5–30 s), session loop
  (10–30 min: milestones, zone unlocks), meta loop (days: permanent
  upgrades, collection, prestige). Each feeds the next.
- Daily quests (3–5, finishable in one session), achievements, best-wave
  chase, "one more run" cliffhanger: end a run showing the next unlock.
- Autosave constantly; instant resume; never punish interruption.
- Sources: https://skillmd.com/skills/ferroxlabs/mobile-game-designer ·
  https://egmatic.com/blog/mobile-game-ui-design-patterns-that-convert

### 2.5 Flow & difficulty
- Flow = clear goals + immediate feedback + challenge matched to skill.
- Difficulty is a **sawtooth**, not a line: teach (dip) → practice → peak →
  new mechanic (dip) → … overall trend rises. Breathers after spikes.
- Gentle DDA: if the player is cruising, slightly more pressure; if the Keep
  is nearly dead, a comeback chest / heal drop. Never visibly rubber-band.
- Sources: https://gamedev-canon.alekseiprikhodko.com/m09-flow-difficulty.html ·
  https://gdad.wiki/wiki/game-design/player-psychology/flow

## 3. The moments (design the peaks first, then the systems)

| # | Moment | When | How it lands |
|---|--------|------|--------------|
| M1 | First coin tower | 0:20 | Coins arc onto your back, stack wobbles, pitch-ladder jingle climbs |
| M2 | First pad pour | 0:45 | Coins stream out of the stack one by one, pad fills green, confetti + fanfare, archers pop in with squash |
| M3 | First tower volley | ~2:00 | 4 archers on a tower loose together, arrows arc, damage numbers rain |
| M4 | Wave horn | each wave | Horn + banner "WAVE 4" + red arrows at lane mouths, music intensity up |
| M5 | Giant arrives | wave 5/10… | Ground-shaking stomps, boss HP bar, slow-mo 0.4 s, roar, gate splinters |
| M6 | Chest anticipation | elite/camp kill | Chest drops with beam of light; walk to it → shake, glow builds, lid creaks, rarity colour leaks, then burst + loot cards flip one by one |
| M7 | Golden goblin | random | A fleeing coin-sack enemy crosses the map; chase it or lose it — pure greed tension |
| M8 | Combo fever | 15+ kill streak | "x24 COMBO" grows, coin pitch climbs, screen edge glows gold, +coin bonus ticks |
| M9 | Keep near death | Keep < 25% | Heartbeat, red vignette pulse, repair pad beacon, comeback chest spawns |
| M10 | Last enemy | wave end | Tiny slow-mo on final kill, "WAVE CLEARED" + coin fountain + blessing choice |
| M11 | Level up | XP full | Golden ring burst, 3 blessing cards, build identity forms |
| M12 | Zone unlock | wave gates | North pines / south quarry / east ruins pads light up with a beam — new map to conquer |
| M13 | Boulder push | special wave | Column of reds pushes a boulder down the lane; kill pushers to slow it (from the TikTok ad) |
| M14 | Arrow Rain | player button | Sky darkens over densest pack, 60 arrows whistle down, screen shake, coin explosion |
| M15 | Run end | Keep falls | Slow-mo collapse, stats, crowns earned, "next unlock" teaser, one-tap retry |

## 4. Map — big big map, one continuous world

World ≈ **170 × 120 units** (hero crosses it in ~25 s). Camera follows hero;
minimap shows lanes, pads, chests, boss. No map swapping (TJ's FrostCamp rule).

```
        N PINE FOREST (chests, mine)        NE RUINS (elite camp)
   cliffs ~~~~~~~~~~~~~~~~~~~~~~~~   lane N ↘
  [KEEP]—yard—palisade—gate E ═══ east field ═══ lane E (main)
   huts  forge  barracks   gate S        outpost towers
        S QUARRY (stone, cannon pad)  lane S ↗
```
- **Inner Keep** (west): Keep tower, barracks (recruit pad), forge (damage),
  market (coin value), shrine (abilities), stable (speed), repair pad.
- **Palisade ring** with 3 gates (E main, N, S). Enemies path to nearest
  living gate, smash it, then hunt the Keep/hero inside.
- **East field**: 4 tower pads (2 arrow, 1 frost slow, 1 cannon splash),
  long dirt lane = kill zone. **North pines**: gold mine pad (passive coin
  pile), chest grove, wolf-fast lane. **South quarry**: cannon/ballista pad,
  stone piles. **Far-east ruins**: elite camp guarding a golden chest,
  respawns stronger — optional greed objective.
- Scattered: trees, rocks, fences, hay, carts, tents, banners, torches
  (flicker at dusk tint), flowers, grass tufts, dirt paths worn into lanes.
- Resource nodes: chop trees / mine rocks by standing near with squad?
  → keep simple: nodes drop coins when squad shoots them? **Decision: no.**
  Coins only from kills/chests/mine — one currency, zero confusion.
  (Gems = chest/meta currency, Crowns = run-end meta currency.)

## 5. Core systems (build order = §11 checklist)

### 5.1 Hero & squad
- Joystick (dynamic, anywhere left/bottom) + WASD/arrows. Hero speed 9 u/s,
  turn lean, run bob, cape/cloak follow-through, crown glint.
- Archers follow in formation slots behind hero (spring follow, separation),
  auto-target nearest in range 12, draw-bow anticipation → loose → recover.
- Squad cap grows 4 → 16 via barracks pad + blessings. Archers can be
  knocked down by brutes/giant (respawn at barracks after 6 s) — stakes
  without permadeath frustration.
- Hero HP: enemies that reach hero melee him; at 0 HP he is "downed",
  drops half his coin stack (scatter!), respawns at Keep in 5 s. Greed risk.

### 5.2 Coins & the stack (the star)
- Kill → 1–5 coin pickups pop out with physics arc, spin, magnet to hero
  inside radius (upgradeable), fly to stack top with pitch-ladder jingle.
- Stack = instanced coin tower on back, height ∝ carried coins (cap visual
  ~46 coins, then grows wider), leans into turns, wobbles on stop (spring).
- HUD coin count counts up with pop scale; "+12" floaters at stack.
- Spend: stand on pad → coins fly out one by one (rate scales with price),
  each with a tick sound rising in pitch, pad ring fills, price counts down.
  Partial payment persists if you walk away (no punishment).

### 5.3 Build pads (always something to buy)
| Pad | Effect | Cost curve |
|-----|--------|-----------|
| Barracks | +1 archer (cap ↑ with levels) | 25 ×1.55ⁿ |
| Arrow tower ×2 | 4 archers, range 15; Lv2 +2 archers, Lv3 fire arrows | 40 / 90 / 180 |
| Frost tower | slows pack 45% in radius, chip damage | 70 / 140 / 260 |
| Cannon tower | splash damage, slow, huge juice | 90 / 180 / 340 |
| Forge | +18% all arrow damage, blue bow stack grows, armour tint tiers | 50 ×1.8ⁿ |
| Walls | +25% gate/Keep max HP + full repair | 45 ×1.7ⁿ |
| Gold mine | passive coin pile grows to collect (cap ↑) | 60 / 120 / 240 |
| Market | +15% coin value from kills | 55 ×1.75ⁿ |
| Stable | +8% hero & squad speed | 40 ×1.7ⁿ |
| Shrine | −15% ability cooldowns, +Arrow Rain damage | 55 ×1.75ⁿ |
| Ballista (quarry) | pierces a whole lane column | 120 / 240 |
Pads show: icon, price, green fill ring, bobbing arrow when affordable,
grey + lock + wave requirement when zone-locked. Objective line always
points at the best next pad ("Stand on the green pad: +1 Archer — 25").

### 5.4 Enemies (each counters a lazy build)
| Enemy | Role | Counter-play |
|-------|------|--------------|
| Grunt | baseline lane fodder | anything |
| Runner | fast, low HP, from wave 2 | frost, squad positioning |
| Shieldbearer | armour: flat damage reduction | forge tiers, cannon |
| Brute | tank, knocks archers down | focus fire, Arrow Rain |
| Spitter | ranged, stops & shoots towers/hero | dive with squad |
| Shaman | heals pack, stays back | snipe priority (towers target healers at Lv3) |
| Golden goblin | flees with coin sack, despawns | chase = greed moment M7 |
| Boulder crew | pushes boulder to gate | kill pushers, boulder slows |
| **Giant (boss)** | wave 5/10/15… gate-smasher, stomp AoE, roar | everything, boss bar |
HP scale ≈ ×1.14/wave, count grows, spawn interval tightens; composition
table per wave with sawtooth breathers (wave after boss = coin-rich easy wave).

### 5.5 Waves & pacing
- Prep phase 10 s (build/collect) with countdown + **call early = bonus coins**
  (greed button). Wave banner, horn, lane arrows.
- Wave clear → coin fountain, blessing choice (3 cards), prep again.
  Every 5th = boss; every 10th = boulder + boss. Endless after wave 20
  with scaling; victory banner at 20, "keep going" for score/crowns.
- Fast-forward ×2 toggle (unlock wave 3) for confident players.

### 5.6 Blessings (roguelite choices, 18-pool)
Multishot +1 arrow · Fire arrows (burn DoT) · Frost tips (slow) · Piercing ·
Crit 15% ×3 · Rapid draw +20% fire rate · Longbows +25% range · Magnet
heart · Greed +25% coins · Swift boots · Tower might +30% · Squad armour ·
Second wind (revive Keep once) · Arrow Rain+ · Rally+ · XP tome ·
Coin interest (banked coins tick +1%/10 s — hoarding vs spending tension) ·
Giant slayer +60% boss damage. Stackable with diminishing returns where needed.

### 5.7 Chests — the dopamine engine (earned only, odds shown)
- Sources: elite/brute drops (8%), ruins camp clear, boss kill (guaranteed),
  wave-clear streak, comeback (Keep <25%), golden goblin catch.
- Rarities: Wooden 55% / Silver 28% / Golden 13% / **Royal 4%**, pity:
  Royal guaranteed by 12th chest without one. Shown on the chest screen.
- Opening ritual (M6): chest lands with light beam → hero stands by it →
  lid shakes, glow leaks rarity colour, creak + rising shimmer (1.2 s
  anticipation) → burst, confetti, loot cards flip one by one with pitch
  ladder: coins, gems, instant archer, blessing, heal, crowns.
  Tap to speed up, never forced to wait. Bigger rarity = longer, louder,
  more particles, slow-mo on Royal.
- Gems buy meta-shop items + reroll blessing choices (1 gem).

### 5.8 Abilities (2 buttons, thumb zone)
- **Arrow Rain** (30 s cd): auto-targets densest pack, telegraph circle,
  60 arrows, shake, coin explosion.
- **Rally** (45 s cd): squad +60% fire rate & speed 6 s, heal squad, horn.
Cooldowns shown as radial sweep; ready = pulse + chime.

### 5.9 Meta (between runs, saved locally)
- Crowns from waves reached/kills/boss; permanent shop: Royal Purse
  (start coins), Starting Squad, Oak Walls, Greedy Crown, Swift Start,
  Chest Luck (+rarity), Second Wind unlock, Fast-forward unlock.
- Best wave, total kills, chests opened, achievements (12: first giant,
  100 combo, 1000 coins carried, wave 10/20, royal chest…).
- Daily quest trio (date-seeded): e.g. "Kill 150 reds", "Open 2 chests",
  "Reach wave 8" → crowns. Gives a reason to return tomorrow.
- Run-end screen: stats, crowns, next unlock teaser, one-tap retry.

### 5.10 Quests (in-run guidance chain)
Objective line teaches by doing: Recruit → Build tower → Survive wave 2 →
Forge → Open a chest → Kill the Giant → Unlock north mine… each pays coins.
This replaces a tutorial: first 60 s is impossible to fail.

## 6. Animation spec (procedural, no rigs)
Principles: anticipation, squash & stretch (10–25%), follow-through,
arcs, exaggeration at small scale, uneven timing (wind-up fast, strike
shortest, impact held). Sources in §2 / animation-principles research.
- Run: leg swing opposite arms, body bob 2×/stride, lean into accel/turn,
  cloak + coin stack lag behind (spring), dust puffs at feet.
- Archer shoot: bow raise + draw (anticipation 0.18 s, body twist) → loose
  (snap) → recover; bowstring scale pop; arrow arc with slight gravity.
- Enemy walk: waddle (roll ±6°), arms swing; runner leans far forward;
  brute/giant: slow heavy steps, ground shake ring on giant footfall.
- Hit reaction: white flash 80 ms, squash 0.85, knockback decay, head snap.
- Death: pop scale 1.15 → fall back rotating, sink + fade, coin burst,
  soul wisp floats up. Giant death: slow topple, big shake, dust ring.
- Build: pad ring fill → structure scales up with BackOut overshoot,
  archers pop in staggered with squash, confetti, banner unfurls.
- Chest: idle glow pulse + sparkle; opening shake crescendo; lid rotates
  with overshoot; loot icons float up in arc to HUD.
- Idle life: villagers at huts wave, forge hammer + sparks, mine cart,
  flags wave (vertex sway via rotation), trees sway, torches flicker,
  birds circle, clouds drift with shadows.
- UI: every number counts/pops, cards flip in with stagger, buttons squash
  on press, wave banner slams in with scale overshoot.

## 7. Hit feel / juice spec (layered, ≤100 ms stack)
Every meaningful hit fires 4–6 of: hit-stop (30–80 ms, crits/boss only —
constant hit-stop reads as lag), trauma-based screen shake (shake = trauma²,
decays), white/red flash, knockback, particles (colour-matched, pooled,
<1 s), damage number (white normal / gold crit bigger / red taken, floats
up 0.6 s, OutCubic), sound, haptic tick (Android; iOS no-op).
- Arrows: bigger than realistic, slight trail, thunk + stuck-in-ground
  decals that fade (permanence).
- Cannon: muzzle flash, recoil, arcing shell, explosion ring + dirt burst.
- Frost: blue tint + slow icon, ice crackle particles.
- Gate hit: splinters, gate shake, HP bar flash, warning icon on minimap.
- Kill streak combo counter with milestones (10/25/50) + coin bonus.
- Slow-mo: last enemy of wave, giant death, Royal chest (0.35× for 0.5 s).
- Reduced-motion respect: shake scales down if `prefers-reduced-motion`.

## 8. Sound spec (100% procedural WebAudio, no files)
- Coin: bright two-note blip, **pitch ladder +1 semitone per coin in a
  streak, cap +12, reset after 0.6 s** — the single most addictive sound.
- Spend ticks: reverse ladder downward as stack drains.
- Shoot: soft whoosh, rate-limited (max 1 per 45 ms, polyphony cap) +
  ±5% pitch so 16 archers don't machine-gun the ears.
- Hit: thud layered by weight; crit adds sparkle sting; death pop pitch
  varies; giant stomp = low sine thump + noise; roar = saw growl slide.
- Build: 3-note rising fanfare; level-up arpeggio; wave horn (two saws);
  chest: creak + shimmer riser → burst chord sized to rarity (Royal =
  full fanfare + choir-ish detuned saws).
- Adaptive music: procedural loop (pluck melody + drum) with intensity
  layers by state: prep = melody only; wave = +drums; boss = +bass/tempo;
  near-death = heartbeat. Reward sound size ∝ reward size, always.
- Every button clicks; confirm rises, cancel falls; error is dull, never harsh.

## 9. Art direction (match the videos, original assets)
- Isometric-ish perspective camera (36° FOV, offset follow with lookahead,
  lerp smoothing), saturated palette: grass #8fd45a, dirt #d9a86c,
  palisade wood, blue team vs red team (instant readability), gold coins.
- Chunky low-poly primitives, flat shading, soft shadows, fog for depth,
  hemisphere + warm sun. Characters ~1.6 u tall, big heads, simple faces
  (eyes), team-colour tunics, king = crown + red cape + gold trim.
- Silhouette rule: every enemy type readable by shape+size alone at 50%
  zoom. Health bars only when damaged. Pad icons drawn as 3D miniatures
  above pads (tiny tower/archer/anvil) + price sprite.

## 10. Performance & tech
- Three.js (vendored, no CDN), single-file standalone build + source zip.
- InstancedMesh: palisade stakes, trees, grass tufts, coin stack, arrows
  where possible; pooled particles/projectiles/damage numbers; shared
  geometries/materials; enemy cap ~70 alive; shadow map 2048, tight frustum
  following hero. Target 60 fps mid phone; quality auto-drop (pixel ratio,
  shadows) if frame time slips. Works from file://, saves to localStorage.

## 11. Build checklist — follow one by one, tick as done
- [x] 1. Skeleton: renderer, camera follow, big map terrain/paths/cliffs/props
- [x] 2. Palisade + 3 gates + Keep + huts/forge/barracks buildings
- [x] 3. Hero movement (joystick+keys), run animation, coin stack visual
- [x] 4. Squad follow + auto-shoot + arrows + damage numbers + hit juice
- [x] 5. Enemies: grunt/runner/shield/brute/spitter/shaman/golden/giant/boulder
- [x] 6. Waves, prep/call-early, boss bar, wave-clear, blessings choice
- [x] 7. Coins: drops, magnet, pitch ladder, HUD count-up, combo/fever
- [x] 8. Build pads: all 11 pad types, pour animation, structures, towers AI
- [x] 9. Chests: drops, rarity+pity, opening ritual, loot, gems
- [x] 10. Abilities: Arrow Rain, Rally, cooldown UI
- [x] 11. Map life: villagers, flags, torches, birds, clouds, mine cart
- [x] 12. Meta: crowns, shop, achievements, daily quests, best wave, save
- [x] 13. Screens: start/how, pause, end/stats/retry, minimap, objective/quests
- [x] 14. Sound: full SFX set + adaptive music + mute
- [x] 15. Balance pass: DPS vs HP curves, costs, first-60-seconds script
- [x] 16. Test: headless screenshots (phone+desktop), auto-play sim, console clean
- [x] 17. Package: standalone HTML + source zip + README, deliver with shots

## 12. Balance anchors (from §2.3 curves)
- Archer DPS ≈ 14 (dmg 11, 0.8 s). Start squad 3 + king aura.
- Grunt HP 34 → 3 arrows. Wave 1: 8 grunts, pressure ~0.6 (teaches).
- HP ×1.14/wave, bounty +6%/wave, pad costs as §5.3.
- First pad affordable at ~0:40 from starting coins + wave-1 kills;
  something affordable every 45–90 s for the first 10 minutes.
- Boss HP ≈ 55× grunt of that wave; gate HP sized so giant needs ~25 s
  alone — enough time to react, not enough to ignore.

## 13. Upgrade trees — 16 per category (TJ, 2026-12-20)

TJ asked for 10–20 types of upgrades for *each* thing: towers, men, walls,
everything. Design: six trees, **16 one-time upgrades each (96 total)**,
bought with coins from an in-game Upgrades panel (pauses the action), on top
of build pads (which raise structures to Lv5) and blessings (run choices).
Tiers unlock in bands of 4 as you buy within a tree, so the panel always
shows a next goal without overwhelming a new player. Costs scale by tier;
top-band upgrades are run-defining. Every upgrade changes a real stat or
adds a real proc — no filler.

- **Men (archers):** Sharp Tips, Quick Draw, Longbows, Eagle Eye (crit),
  Split Shot (multishot chance), Piercing Tips, Leather Armour, Field Medic
  (respawn), Swift Boots, Bigger Squad (cap), Fire Tips, Frost Tips,
  Poison Tips, War Drums (rally), Second Quiver, Giant Slayer.
- **Towers:** Reinforced Frames, Rapid Loosing, High Perches (range),
  Extra Archer, Wide Splash, Deep Frost, Tower Crit, Repair Crew,
  Stone Skin (HP), Hunter Targeting (healers first), Twin Volley,
  Fire Braziers, Ice Shards, Heavy Shells, Ballista Bolts, Bounty Banners.
- **Walls & Gates:** Oak Gates, Stone Keep, Wall Thorns, Repair Crews,
  Gate Spikes, Moat (slow near walls), Wall Archers, Fire Braziers,
  Iron Bands, Auto-Repair, Keep Shield, Knockback Rams, Tall Palisade,
  Boiling Oil, Last Stand (Keep survives once), Fortress Heart.
- **King:** Royal Stride, Kingly Health, Magnet Crown, Command Aura (dmg),
  War Banner (fire rate), Thick Cloak (armour), Royal Regen, Wise King (XP),
  Lucky Crown (chests), Ability Haste, Mighty Rally, Arrow Storm+,
  Coin Interest, Phoenix Crown (revive), Golden Aura (coins), True King.
- **Economy:** Better Bounty, Fast Mine, Deep Mine, Chest Luck, Gem Finder,
  Royal Interest, Early-Call Bonus, Combo Bonus, Goblin Greed, Quest
  Rewards, Builder Discount (pads), Salvage (refund on archer down),
  Tax Collector (periodic coins), Rich Veins, Market Day, Midas Touch.
- **Abilities:** Rain Damage, Rain Arrows, Rain Radius, Rain Haste,
  Rally Power, Rally Haste, Frost Nova (on rally), Meteor Call (periodic),
  Lightning Rod (periodic), Healing Rain, Summon Guard (temp archers),
  Earthquake (giant stun), Blessing Reroll discount, Chest Magnet,
  Time Dilation (prep longer/bonus), Crown Nova (wave-clear blast).


> Status 2026-12-20: all checklist items built and verified headlessly
> (screenshots phone + desktop, smoke tests, auto-player sim recruited via
> pad pour). Real-device FPS/balance pass is the next step after TJ plays it.
