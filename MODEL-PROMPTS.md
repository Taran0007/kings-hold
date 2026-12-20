# King's Hold — 3D Model Prompt Pack for Astra / ChatGPT

How to use: copy ONE prompt block at a time into Astra/ChatGPT. Every prompt is self-contained (style + technical specs included), so models come out matching. Keep the exact file name each prompt asks for. When all models are done, zip them flat (all .glb in one folder, no subfolders) and send the zip back — they will be wired into the game by file name.

Total models: 38 (12 characters, 14 towers/buildings, 12 props/environment).

---

## Characters

### 1. King (hero) — `king.glb`

```text
Create a 3D model: King (hero). Save/export it with the exact file name king.glb.

Hero king, 2.05m tall, chunky proportions (big head, about 3 heads tall). Royal blue tunic with gold trim, red cape (separate mesh named Cape, cloth-like, attached at shoulders), brown belt with gold buckle, big gold crown with 5 points and one red gem at the front, friendly face, short brown beard, determined smile. No weapon in hands (he commands, archers shoot). Extra animation: Wave (one-shot, royal wave). Important: leave clear space on his back for a coin-stack prop to sit behind the cape.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre between the feet, model facing +Z, Y up. Under 3,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0, no baked lighting or shadows. Rigged humanoid skeleton with bones named: Hips, Spine, Chest, Head, UpperArm.L/R, Forearm.L/R, Hand.L/R, Thigh.L/R, Shin.L/R, Foot.L/R. No root motion. Animations embedded in the same GLB, named exactly: Idle (loop, breathing + slight sway), Run (loop, bouncy cartoon run with arm swing and body lean), Attack (one-shot, strong anticipation then fast strike), Hit (one-shot flinch), Death (one-shot fall backwards and settle), Celebrate (loop, arms up bouncing). Weapon/prop as a separate named mesh attached to the hand bone so it can be hidden in code.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 2. Blue Archer (squad + tower crew) — `archer.glb`

```text
Create a 3D model: Blue Archer (squad + tower crew). Save/export it with the exact file name archer.glb.

Friendly archer, 1.85m tall, chunky proportions. Bright blue tunic, darker blue hood with point at back, brown belt, quiver with 3 arrows on his back (separate mesh named Quiver), wooden longbow in left hand (separate mesh named Bow). Attack animation must be a bow shot: draw the string back with the right hand, aim forward, release with a snap, recover. Name it Attack.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre between the feet, model facing +Z, Y up. Under 3,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0, no baked lighting or shadows. Rigged humanoid skeleton with bones named: Hips, Spine, Chest, Head, UpperArm.L/R, Forearm.L/R, Hand.L/R, Thigh.L/R, Shin.L/R, Foot.L/R. No root motion. Animations embedded in the same GLB, named exactly: Idle (loop, breathing + slight sway), Run (loop, bouncy cartoon run with arm swing and body lean), Attack (one-shot, strong anticipation then fast strike), Hit (one-shot flinch), Death (one-shot fall backwards and settle), Celebrate (loop, arms up bouncing). Weapon/prop as a separate named mesh attached to the hand bone so it can be hidden in code.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 3. Villager (ambient NPC) — `villager.glb`

```text
Create a 3D model: Villager (ambient NPC). Save/export it with the exact file name villager.glb.

Cheerful medieval villager, 1.8m tall, chunky proportions, simple tunic and belt, no weapon. Make 3 colour variants as separate materials in the same file named VariantA (mustard), VariantB (green), VariantC (pink) applied to the tunic mesh only, so code can swap them. Extra animation: Wave (one-shot).

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre between the feet, model facing +Z, Y up. Under 3,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0, no baked lighting or shadows. Rigged humanoid skeleton with bones named: Hips, Spine, Chest, Head, UpperArm.L/R, Forearm.L/R, Hand.L/R, Thigh.L/R, Shin.L/R, Foot.L/R. No root motion. Animations embedded in the same GLB, named exactly: Idle (loop, breathing + slight sway), Run (loop, bouncy cartoon run with arm swing and body lean), Attack (one-shot, strong anticipation then fast strike), Hit (one-shot flinch), Death (one-shot fall backwards and settle), Celebrate (loop, arms up bouncing). Weapon/prop as a separate named mesh attached to the hand bone so it can be hidden in code.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 4. Red Grunt (basic enemy) — `grunt.glb`

```text
Create a 3D model: Red Grunt (basic enemy). Save/export it with the exact file name grunt.glb.

Enemy footman, 1.85m tall, chunky proportions. Bright red tunic, dark belt, angry eyebrows, short iron sword in right hand (separate mesh named Sword). Attack = overhead sword chop with big anticipation.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre between the feet, model facing +Z, Y up. Under 3,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0, no baked lighting or shadows. Rigged humanoid skeleton with bones named: Hips, Spine, Chest, Head, UpperArm.L/R, Forearm.L/R, Hand.L/R, Thigh.L/R, Shin.L/R, Foot.L/R. No root motion. Animations embedded in the same GLB, named exactly: Idle (loop, breathing + slight sway), Run (loop, bouncy cartoon run with arm swing and body lean), Attack (one-shot, strong anticipation then fast strike), Hit (one-shot flinch), Death (one-shot fall backwards and settle), Celebrate (loop, arms up bouncing). Weapon/prop as a separate named mesh attached to the hand bone so it can be hidden in code.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 5. Red Runner (fast enemy) — `runner.glb`

```text
Create a 3D model: Red Runner (fast enemy). Save/export it with the exact file name runner.glb.

Lean fast enemy, 1.75m tall, slimmer than the grunt, bright orange-red tunic, headband, no weapon, arms pumping. Run animation extra fast and leaned far forward. Attack = quick double arm swipe.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre between the feet, model facing +Z, Y up. Under 3,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0, no baked lighting or shadows. Rigged humanoid skeleton with bones named: Hips, Spine, Chest, Head, UpperArm.L/R, Forearm.L/R, Hand.L/R, Thigh.L/R, Shin.L/R, Foot.L/R. No root motion. Animations embedded in the same GLB, named exactly: Idle (loop, breathing + slight sway), Run (loop, bouncy cartoon run with arm swing and body lean), Attack (one-shot, strong anticipation then fast strike), Hit (one-shot flinch), Death (one-shot fall backwards and settle), Celebrate (loop, arms up bouncing). Weapon/prop as a separate named mesh attached to the hand bone so it can be hidden in code.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 6. Shieldbearer (armoured enemy) — `shieldbearer.glb`

```text
Create a 3D model: Shieldbearer (armoured enemy). Save/export it with the exact file name shieldbearer.glb.

Stocky enemy, 1.9m tall, dark red tunic, iron helmet with nose guard, huge wooden tower shield with red painted stripe in left hand (separate mesh named Shield, covering most of his front), short sword in right hand. Run animation slower and heavy. Attack = shield bash.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre between the feet, model facing +Z, Y up. Under 3,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0, no baked lighting or shadows. Rigged humanoid skeleton with bones named: Hips, Spine, Chest, Head, UpperArm.L/R, Forearm.L/R, Hand.L/R, Thigh.L/R, Shin.L/R, Foot.L/R. No root motion. Animations embedded in the same GLB, named exactly: Idle (loop, breathing + slight sway), Run (loop, bouncy cartoon run with arm swing and body lean), Attack (one-shot, strong anticipation then fast strike), Hit (one-shot flinch), Death (one-shot fall backwards and settle), Celebrate (loop, arms up bouncing). Weapon/prop as a separate named mesh attached to the hand bone so it can be hidden in code.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 7. Brute (tank enemy) — `brute.glb`

```text
Create a 3D model: Brute (tank enemy). Save/export it with the exact file name brute.glb.

Huge muscular enemy, 2.6m tall, very wide shoulders, red tunic under iron chest plate, horned iron helmet, big two-handed axe (separate mesh named Axe). Attack = massive overhead axe slam with ground-shake anticipation. Under 4,500 triangles allowed.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre between the feet, model facing +Z, Y up. Under 3,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0, no baked lighting or shadows. Rigged humanoid skeleton with bones named: Hips, Spine, Chest, Head, UpperArm.L/R, Forearm.L/R, Hand.L/R, Thigh.L/R, Shin.L/R, Foot.L/R. No root motion. Animations embedded in the same GLB, named exactly: Idle (loop, breathing + slight sway), Run (loop, bouncy cartoon run with arm swing and body lean), Attack (one-shot, strong anticipation then fast strike), Hit (one-shot flinch), Death (one-shot fall backwards and settle), Celebrate (loop, arms up bouncing). Weapon/prop as a separate named mesh attached to the hand bone so it can be hidden in code.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 8. Spitter (ranged enemy) — `spitter.glb`

```text
Create a 3D model: Spitter (ranged enemy). Save/export it with the exact file name spitter.glb.

Slim enemy, 1.8m tall, sickly green hooded robe, pale green skin, bulging cheeks, no weapon. Attack = lean back, cheeks puff up, spit forward with a head snap.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre between the feet, model facing +Z, Y up. Under 3,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0, no baked lighting or shadows. Rigged humanoid skeleton with bones named: Hips, Spine, Chest, Head, UpperArm.L/R, Forearm.L/R, Hand.L/R, Thigh.L/R, Shin.L/R, Foot.L/R. No root motion. Animations embedded in the same GLB, named exactly: Idle (loop, breathing + slight sway), Run (loop, bouncy cartoon run with arm swing and body lean), Attack (one-shot, strong anticipation then fast strike), Hit (one-shot flinch), Death (one-shot fall backwards and settle), Celebrate (loop, arms up bouncing). Weapon/prop as a separate named mesh attached to the hand bone so it can be hidden in code.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 9. Shaman (healer enemy) — `shaman.glb`

```text
Create a 3D model: Shaman (healer enemy). Save/export it with the exact file name shaman.glb.

Mystic enemy, 1.85m tall, purple robe with gold trim, deep hood, wooden staff with glowing purple orb on top (separate meshes named Staff and Orb; Orb uses an emissive purple material named Emissive_Orb). Attack = raise staff high and slam it down (healing cast). Idle includes gentle staff sway.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre between the feet, model facing +Z, Y up. Under 3,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0, no baked lighting or shadows. Rigged humanoid skeleton with bones named: Hips, Spine, Chest, Head, UpperArm.L/R, Forearm.L/R, Hand.L/R, Thigh.L/R, Shin.L/R, Foot.L/R. No root motion. Animations embedded in the same GLB, named exactly: Idle (loop, breathing + slight sway), Run (loop, bouncy cartoon run with arm swing and body lean), Attack (one-shot, strong anticipation then fast strike), Hit (one-shot flinch), Death (one-shot fall backwards and settle), Celebrate (loop, arms up bouncing). Weapon/prop as a separate named mesh attached to the hand bone so it can be hidden in code.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 10. Golden Goblin (treasure runner) — `golden-goblin.glb`

```text
Create a 3D model: Golden Goblin (treasure runner). Save/export it with the exact file name golden-goblin.glb.

Small mischievous goblin, 1.5m tall, golden-yellow outfit, big ears, huge sack overflowing with gold coins on his back (separate mesh named Sack, coins as simple gold discs on top), cheeky grin. Run animation panicked and bouncy, sack bouncing. Attack can be a scared flail.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre between the feet, model facing +Z, Y up. Under 3,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0, no baked lighting or shadows. Rigged humanoid skeleton with bones named: Hips, Spine, Chest, Head, UpperArm.L/R, Forearm.L/R, Hand.L/R, Thigh.L/R, Shin.L/R, Foot.L/R. No root motion. Animations embedded in the same GLB, named exactly: Idle (loop, breathing + slight sway), Run (loop, bouncy cartoon run with arm swing and body lean), Attack (one-shot, strong anticipation then fast strike), Hit (one-shot flinch), Death (one-shot fall backwards and settle), Celebrate (loop, arms up bouncing). Weapon/prop as a separate named mesh attached to the hand bone so it can be hidden in code.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 11. Boulder Pusher (siege crew) — `pusher.glb`

```text
Create a 3D model: Boulder Pusher (siege crew). Save/export it with the exact file name pusher.glb.

Enemy labourer, 1.85m tall, red tunic, iron helmet, no weapon, arms raised forward in a pushing pose. Replace Run with Push (loop: leaning forward at 30 degrees, legs driving, arms straight ahead). Keep Idle/Hit/Death/Celebrate as normal, Attack = shove.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre between the feet, model facing +Z, Y up. Under 3,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0, no baked lighting or shadows. Rigged humanoid skeleton with bones named: Hips, Spine, Chest, Head, UpperArm.L/R, Forearm.L/R, Hand.L/R, Thigh.L/R, Shin.L/R, Foot.L/R. No root motion. Animations embedded in the same GLB, named exactly: Idle (loop, breathing + slight sway), Run (loop, bouncy cartoon run with arm swing and body lean), Attack (one-shot, strong anticipation then fast strike), Hit (one-shot flinch), Death (one-shot fall backwards and settle), Celebrate (loop, arms up bouncing). Weapon/prop as a separate named mesh attached to the hand bone so it can be hidden in code.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 12. Giant (boss) — `giant.glb`

```text
Create a 3D model: Giant (boss). Save/export it with the exact file name giant.glb.

Colossal boss, 5.4m tall, massively chunky, pink skin, red tunic, horned iron helmet, bushy beard, enormous wooden club with iron bands in right hand (separate mesh named Club). Run = slow heavy stomping jog with big body sway. Attack = two-handed overhead club slam. Extra animation: Roar (one-shot, chest out, arms wide, head back). Under 5,000 triangles allowed.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre between the feet, model facing +Z, Y up. Under 3,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0, no baked lighting or shadows. Rigged humanoid skeleton with bones named: Hips, Spine, Chest, Head, UpperArm.L/R, Forearm.L/R, Hand.L/R, Thigh.L/R, Shin.L/R, Foot.L/R. No root motion. Animations embedded in the same GLB, named exactly: Idle (loop, breathing + slight sway), Run (loop, bouncy cartoon run with arm swing and body lean), Attack (one-shot, strong anticipation then fast strike), Hit (one-shot flinch), Death (one-shot fall backwards and settle), Celebrate (loop, arms up bouncing). Weapon/prop as a separate named mesh attached to the hand bone so it can be hidden in code.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

## Towers & Buildings

### 13. Arrow Tower — `tower-arrow.glb`

```text
Create a 3D model: Arrow Tower. Save/export it with the exact file name tower-arrow.glb.

Wooden archer tower, footprint 3.5x3.5m, platform top at 4.2m, total height about 6.5m. Four splayed legs, plank platform with railing, four corner posts, bright blue pyramid roof, small blue banner hanging at front. Leave the platform empty (archers are added in code). Warm wood browns, blue roof as team colour.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre of the footprint, front facing +Z, Y up. Under 6,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0 (gold trim may use metalness 0.6), no baked lighting or shadows. Any moving part must be a separate named node with its pivot at the hinge/rotation point, as specified below.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 14. Frost Tower — `tower-frost.glb`

```text
Create a 3D model: Frost Tower. Save/export it with the exact file name tower-frost.glb.

Same wooden tower structure and dimensions as the Arrow Tower (footprint 3.5x3.5m, platform 4.2m, height ~6.8m) but with an icy light-blue roof and a large glowing ice crystal floating above the platform centre (separate node named Crystal, pivot at its centre so code can spin/bob it; emissive pale-blue material named Emissive_Crystal). Small ice shards on the railing corners.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre of the footprint, front facing +Z, Y up. Under 6,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0 (gold trim may use metalness 0.6), no baked lighting or shadows. Any moving part must be a separate named node with its pivot at the hinge/rotation point, as specified below.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 15. Cannon Tower — `tower-cannon.glb`

```text
Create a 3D model: Cannon Tower. Save/export it with the exact file name tower-cannon.glb.

Same wooden tower structure and dimensions as the Arrow Tower (footprint 3.5x3.5m, platform 4.2m, height ~6.5m) with a dark grey roof and a chunky black cannon on the platform: barrel as separate node named Barrel with pivot at the trunnion so code can aim it up/down, whole cannon mount as separate node named CannonMount with pivot at platform centre so code can rotate it left/right. Stack of 3 cannonballs beside it.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre of the footprint, front facing +Z, Y up. Under 6,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0 (gold trim may use metalness 0.6), no baked lighting or shadows. Any moving part must be a separate named node with its pivot at the hinge/rotation point, as specified below.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 16. Ballista Tower — `tower-ballista.glb`

```text
Create a 3D model: Ballista Tower. Save/export it with the exact file name tower-ballista.glb.

Same wooden tower structure and dimensions as the Arrow Tower (footprint 3.5x3.5m, platform 4.2m, height ~6.5m) with a brown roof and a big wooden ballista on the platform: whole ballista as separate node named BallistaMount (pivot at platform centre, rotates to aim), the two bow arms as separate nodes named Arm.L and Arm.R with pivots at their bases, one giant bolt loaded (separate mesh named Bolt).

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre of the footprint, front facing +Z, Y up. Under 6,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0 (gold trim may use metalness 0.6), no baked lighting or shadows. Any moving part must be a separate named node with its pivot at the hinge/rotation point, as specified below.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 17. The Keep (main base) — `keep.glb`

```text
Create a 3D model: The Keep (main base). Save/export it with the exact file name keep.glb.

Round stone-and-plaster keep tower, diameter 6.2m, walls 5.2m tall, total height about 9.5m. Cream plaster walls with timber framing, wooden balcony ring near the top, steep dark-red cone roof, arched wooden door facing +Z, two warm glowing windows (emissive material named Emissive_Window), flag pole on top with red banner as separate node named Flag (pivot at the pole edge so code can wave it). Chunky and friendly, the visual centrepiece.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre of the footprint, front facing +Z, Y up. Under 6,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0 (gold trim may use metalness 0.6), no baked lighting or shadows. Any moving part must be a separate named node with its pivot at the hinge/rotation point, as specified below.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 18. Palisade Gate — `gate.glb`

```text
Create a 3D model: Palisade Gate. Save/export it with the exact file name gate.glb.

Wooden fortress gate, total width 7m, height 4.4m, depth 0.8m. Two thick posts, heavy crossbeam on top, double doors each 3m wide and 3.4m tall as separate nodes named Door.L and Door.R with pivots at their outer hinge edges (so code can swing/fall them open), iron banding and studs, small blue banner hanging from crossbeam centre.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre of the footprint, front facing +Z, Y up. Under 6,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0 (gold trim may use metalness 0.6), no baked lighting or shadows. Any moving part must be a separate named node with its pivot at the hinge/rotation point, as specified below.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 19. Palisade Wall Segment + Corner — `palisade.glb`

```text
Create a 3D model: Palisade Wall Segment + Corner. Save/export it with the exact file name palisade.glb.

Two meshes in one file: (1) straight palisade segment exactly 10m long, 2.6m tall, pointed wooden stakes side by side with two horizontal support beams on the back, node named WallStraight, origin at ground centre; (2) 90-degree corner piece, 3x3m footprint, same height and style, node named WallCorner. Stakes slightly varied in height and tone but merged into one mesh each (not hundreds of separate meshes).

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre of the footprint, front facing +Z, Y up. Under 6,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0 (gold trim may use metalness 0.6), no baked lighting or shadows. Any moving part must be a separate named node with its pivot at the hinge/rotation point, as specified below.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 20. Village Hut — `hut.glb`

```text
Create a 3D model: Village Hut. Save/export it with the exact file name hut.glb.

Cute medieval hut, footprint 3.6x3.2m, walls 2.2m, total height about 4.2m. Cream plaster, timber beams, steep thatched roof (warm straw brown), arched door, two glowing windows (Emissive_Window), small stone chimney. Roof as separate node named Roof. Make a second roof colour variant material named RoofVariant (mossy green).

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre of the footprint, front facing +Z, Y up. Under 6,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0 (gold trim may use metalness 0.6), no baked lighting or shadows. Any moving part must be a separate named node with its pivot at the hinge/rotation point, as specified below.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 21. Forge — `forge.glb`

```text
Create a 3D model: Forge. Save/export it with the exact file name forge.glb.

Blacksmith forge building, footprint 3.4x2.6m, height about 4m. Stone furnace with arched opening showing glowing orange fire (emissive material named Emissive_Fire), dark metal chimney hood, anvil in front, hammer resting on anvil as separate node named Hammer with pivot at handle end (code animates hammering), barrel of water and a rack of blue bows beside it (damage-tier visual).

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre of the footprint, front facing +Z, Y up. Under 6,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0 (gold trim may use metalness 0.6), no baked lighting or shadows. Any moving part must be a separate named node with its pivot at the hinge/rotation point, as specified below.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 22. Market Stall — `market.glb`

```text
Create a 3D model: Market Stall. Save/export it with the exact file name market.glb.

Market stall, footprint 3.2x2.4m, height about 3m. Wooden counter, striped red-and-cream canvas awning on four posts, crates of apples and bread, sacks of grain, hanging scale, pile of gold coins on the counter. Awning as separate node named Awning.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre of the footprint, front facing +Z, Y up. Under 6,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0 (gold trim may use metalness 0.6), no baked lighting or shadows. Any moving part must be a separate named node with its pivot at the hinge/rotation point, as specified below.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 23. Stable — `stable.glb`

```text
Create a 3D model: Stable. Save/export it with the exact file name stable.glb.

Small stable, footprint 4x3m, height about 3.6m. Open front with two stalls, hay bales, wooden fence rails, brown shingle roof, one cute chunky cartoon horse head poking over a stall door (separate node named HorseHead, pivot at neck so code can bob it).

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre of the footprint, front facing +Z, Y up. Under 6,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0 (gold trim may use metalness 0.6), no baked lighting or shadows. Any moving part must be a separate named node with its pivot at the hinge/rotation point, as specified below.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 24. Shrine — `shrine.glb`

```text
Create a 3D model: Shrine. Save/export it with the exact file name shrine.glb.

Magic shrine, footprint 2.6x2.6m, height about 3.4m. Circular stone base with steps, four small pillars, floating glowing cyan crystal above centre (separate node named Crystal, pivot at centre; emissive material named Emissive_Crystal), gold trim ring, two small braziers with emissive flame cones (Emissive_Fire).

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre of the footprint, front facing +Z, Y up. Under 6,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0 (gold trim may use metalness 0.6), no baked lighting or shadows. Any moving part must be a separate named node with its pivot at the hinge/rotation point, as specified below.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 25. Gold Mine — `gold-mine.glb`

```text
Create a 3D model: Gold Mine. Save/export it with the exact file name gold-mine.glb.

Mine entrance built into a grey rock mound, footprint 4.4x3.4m, height about 3.2m. Dark tunnel opening with heavy timber frame, gold nuggets sparkling in the rock (small gold icosahedrons, metallic), wooden sign board (blank, no text), rails coming out of the tunnel and a mine cart full of gold as separate node named Cart (pivot at ground centre under cart, wheels as separate nodes Wheel.1..4 with pivots at axles).

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre of the footprint, front facing +Z, Y up. Under 6,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0 (gold trim may use metalness 0.6), no baked lighting or shadows. Any moving part must be a separate named node with its pivot at the hinge/rotation point, as specified below.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

## Props & Environment

### 26. Build Pad — `build-pad.glb`

```text
Create a 3D model: Build Pad. Save/export it with the exact file name build-pad.glb.

Flat square build pad, 3.5x3.5m, 0.12m thick, bright green top with clean white border frame, slightly rounded corners, subtle inner square pattern. Top surface as separate node named PadTop with its own material named PadTopMat so code can tint it (green = affordable, grey = locked, gold = ready).

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre, front facing +Z, Y up. Under 1,200 triangles unless stated. Flat colours / vertex colours, roughness 0.85, metalness 0 (gold/gems excepted), no baked lighting or shadows.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

## Towers & Buildings

### 27. Treasure Chest (4 rarities) — `chest.glb`

```text
Create a 3D model: Treasure Chest (4 rarities). Save/export it with the exact file name chest.glb.

Chunky treasure chest, 1.5m wide, 1.05m deep, 1.1m tall closed. Lid as separate node named Lid with pivot along the back top edge (code opens it). Gold lock plate at front. FOUR material variants in one file named RarityWooden (warm wood + iron bands), RaritySilver (dark wood + silver bands + pale glow trim), RarityGolden (rich wood + full gold bands), RarityRoyal (deep purple wood + gold bands + pink gems). Inside of chest filled with gold coins visible when lid opens (separate mesh named Treasure).

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre of the footprint, front facing +Z, Y up. Under 6,000 triangles. Single 1024x1024 texture atlas OR vertex colours, flat colours, roughness 0.85, metalness 0 (gold trim may use metalness 0.6), no baked lighting or shadows. Any moving part must be a separate named node with its pivot at the hinge/rotation point, as specified below.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

## Props & Environment

### 28. Gold Coin + Coin Stack — `coin.glb`

```text
Create a 3D model: Gold Coin + Coin Stack. Save/export it with the exact file name coin.glb.

Two meshes in one file: (1) single gold coin, diameter 0.55m, thickness 0.12m, raised rim, simple crown symbol embossed on both faces (geometry, no texture text), metallic gold material, node named Coin, origin at coin centre; (2) a neat stack of 8 coins slightly offset, total height about 1m, node named CoinStack, origin at ground centre.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre, front facing +Z, Y up. Under 1,200 triangles unless stated. Flat colours / vertex colours, roughness 0.85, metalness 0 (gold/gems excepted), no baked lighting or shadows.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 29. Gem — `gem.glb`

```text
Create a 3D model: Gem. Save/export it with the exact file name gem.glb.

Faceted cartoon gem, 0.55m tall, classic diamond cut, bright cyan, emissive material named Emissive_Gem, origin at centre. Also include a pink variant material named GemPink.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre, front facing +Z, Y up. Under 1,200 triangles unless stated. Flat colours / vertex colours, roughness 0.85, metalness 0 (gold/gems excepted), no baked lighting or shadows.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 30. Pine Tree — `tree-pine.glb`

```text
Create a 3D model: Pine Tree. Save/export it with the exact file name tree-pine.glb.

Stylised pine, total height 5.5m, short brown trunk, three chunky cone tiers of rich green foliage with slightly rounded edges, tiny snow-free look (bright summer). Foliage as one merged mesh named Foliage, trunk named Trunk. Under 800 triangles (it will be instanced hundreds of times).

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre, front facing +Z, Y up. Under 1,200 triangles unless stated. Flat colours / vertex colours, roughness 0.85, metalness 0 (gold/gems excepted), no baked lighting or shadows.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 31. Leafy Tree — `tree-leafy.glb`

```text
Create a 3D model: Leafy Tree. Save/export it with the exact file name tree-leafy.glb.

Stylised round tree, total height 4.5m, short trunk with one branch split, canopy of 3-4 big rounded green blobs in two tones of green, merged into one mesh named Foliage, trunk named Trunk. A few tiny red apples as small spheres merged into a mesh named Apples. Under 800 triangles (instanced).

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre, front facing +Z, Y up. Under 1,200 triangles unless stated. Flat colours / vertex colours, roughness 0.85, metalness 0 (gold/gems excepted), no baked lighting or shadows.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 32. Rock Set — `rocks.glb`

```text
Create a 3D model: Rock Set. Save/export it with the exact file name rocks.glb.

Three chunky low-poly rocks in one file as separate nodes RockA (1.6m wide), RockB (1.1m), RockC (2.2m, flatter), grey with subtle warm tint variation, flat-shaded facets, origin at ground centre of each. Under 400 triangles each.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre, front facing +Z, Y up. Under 1,200 triangles unless stated. Flat colours / vertex colours, roughness 0.85, metalness 0 (gold/gems excepted), no baked lighting or shadows.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 33. Ruins Set — `ruins.glb`

```text
Create a 3D model: Ruins Set. Save/export it with the exact file name ruins.glb.

Ancient ruins pieces in one file: broken column (diameter 1.7m, height 3.5m, capital block on top, node Column), fallen column drum lying on side (node Drum), cracked stone arch segment (node Arch), and a stone altar block with gold trim (node Altar). Pale warm sandstone, a little moss green on edges. Under 2,500 triangles total.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre, front facing +Z, Y up. Under 1,200 triangles unless stated. Flat colours / vertex colours, roughness 0.85, metalness 0 (gold/gems excepted), no baked lighting or shadows.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 34. Village Props Set — `props-village.glb`

```text
Create a 3D model: Village Props Set. Save/export it with the exact file name props-village.glb.

Small props in one file, each a separate node with origin at its ground centre: HayBale (round, 1.3m), WoodenCart (1.8m, two big wheels), Barrel (0.9m), Crate (0.9m cube with frame), FenceSegment (2.4m long, 1m tall), Well (stone ring 1.6m diameter with little roof and bucket). Under 3,000 triangles total.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre, front facing +Z, Y up. Under 1,200 triangles unless stated. Flat colours / vertex colours, roughness 0.85, metalness 0 (gold/gems excepted), no baked lighting or shadows.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 35. Banner Pole — `banner-pole.glb`

```text
Create a 3D model: Banner Pole. Save/export it with the exact file name banner-pole.glb.

Tall wooden pole 4.4m with gold ball finial and a hanging banner cloth 1.5x0.85m as separate node named Banner (pivot at top edge so code can wave it), banner material named BannerMat (plain bright blue, code tints it). Small stone base.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre, front facing +Z, Y up. Under 1,200 triangles unless stated. Flat colours / vertex colours, roughness 0.85, metalness 0 (gold/gems excepted), no baked lighting or shadows.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 36. Torch — `torch.glb`

```text
Create a 3D model: Torch. Save/export it with the exact file name torch.glb.

Wooden torch post 2.1m tall with iron cup and a teardrop flame mesh as separate node named Flame (pivot at flame base, emissive orange material named Emissive_Fire, code flickers its scale).

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre, front facing +Z, Y up. Under 1,200 triangles unless stated. Flat colours / vertex colours, roughness 0.85, metalness 0 (gold/gems excepted), no baked lighting or shadows.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 37. Siege Boulder — `boulder.glb`

```text
Create a 3D model: Siege Boulder. Save/export it with the exact file name boulder.glb.

Huge round boulder, diameter 3.7m, grey faceted rock with a red painted stripe around it, origin at centre (code rolls it). Under 600 triangles.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre, front facing +Z, Y up. Under 1,200 triangles unless stated. Flat colours / vertex colours, roughness 0.85, metalness 0 (gold/gems excepted), no baked lighting or shadows.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

### 38. Projectiles Set — `projectiles.glb`

```text
Create a 3D model: Projectiles Set. Save/export it with the exact file name projectiles.glb.

Four small projectiles in one file, each origin at centre, pointing +Z: Arrow (0.9m, wooden shaft, steel tip, white fletching, node Arrow), Bolt (1.3m thick ballista bolt, node Bolt), Cannonball (0.55m black iron sphere, node Cannonball), SpitGlob (0.4m glossy green blob, node Spit). Under 300 triangles each.

STYLE (must match every other model in this set): bright saturated cartoon low-poly, chunky rounded shapes, clean flat colours, soft bevelled edges, readable silhouette from a high isometric camera, mobile-game look like a polished playable ad. No realism, no grit, no dark horror, no text, no logos, no watermark, original design (do not copy Kingshot or any existing game).

TECHNICAL: deliver ONE .glb file (glTF Binary, embedded textures). 1 unit = 1 metre. Origin at ground centre, front facing +Z, Y up. Under 1,200 triangles unless stated. Flat colours / vertex colours, roughness 0.85, metalness 0 (gold/gems excepted), no baked lighting or shadows.

Also render one preview image of the model on a plain light background from a high isometric angle so I can check the silhouette and colours.
```

---

## Final packaging prompt (use last, in the same chat if Astra made them all)

```text
Package every model you created in this conversation into one zip file named kings-hold-models.zip. Put all .glb files flat in the root of the zip (no subfolders), keeping their exact file names. Include a manifest.json listing for each file: file name, triangle count, bounding box size in metres, animation clip names (for characters), and named nodes/materials. Include the preview images in a previews/ folder. Do not rename, rescale or re-export the models during packaging.
```

## Checklist before sending the zip back

- [ ] `king.glb` — King (hero)
- [ ] `archer.glb` — Blue Archer (squad + tower crew)
- [ ] `villager.glb` — Villager (ambient NPC)
- [ ] `grunt.glb` — Red Grunt (basic enemy)
- [ ] `runner.glb` — Red Runner (fast enemy)
- [ ] `shieldbearer.glb` — Shieldbearer (armoured enemy)
- [ ] `brute.glb` — Brute (tank enemy)
- [ ] `spitter.glb` — Spitter (ranged enemy)
- [ ] `shaman.glb` — Shaman (healer enemy)
- [ ] `golden-goblin.glb` — Golden Goblin (treasure runner)
- [ ] `pusher.glb` — Boulder Pusher (siege crew)
- [ ] `giant.glb` — Giant (boss)
- [ ] `tower-arrow.glb` — Arrow Tower
- [ ] `tower-frost.glb` — Frost Tower
- [ ] `tower-cannon.glb` — Cannon Tower
- [ ] `tower-ballista.glb` — Ballista Tower
- [ ] `keep.glb` — The Keep (main base)
- [ ] `gate.glb` — Palisade Gate
- [ ] `palisade.glb` — Palisade Wall Segment + Corner
- [ ] `hut.glb` — Village Hut
- [ ] `forge.glb` — Forge
- [ ] `market.glb` — Market Stall
- [ ] `stable.glb` — Stable
- [ ] `shrine.glb` — Shrine
- [ ] `gold-mine.glb` — Gold Mine
- [ ] `build-pad.glb` — Build Pad
- [ ] `chest.glb` — Treasure Chest (4 rarities)
- [ ] `coin.glb` — Gold Coin + Coin Stack
- [ ] `gem.glb` — Gem
- [ ] `tree-pine.glb` — Pine Tree
- [ ] `tree-leafy.glb` — Leafy Tree
- [ ] `rocks.glb` — Rock Set
- [ ] `ruins.glb` — Ruins Set
- [ ] `props-village.glb` — Village Props Set
- [ ] `banner-pole.glb` — Banner Pole
- [ ] `torch.glb` — Torch
- [ ] `boulder.glb` — Siege Boulder
- [ ] `projectiles.glb` — Projectiles Set

Notes for integration (already handled in code): characters face +Z, animations are called by the exact names Idle/Run/Attack/Hit/Death/Celebrate, tower CannonMount/BallistaMount rotate to aim, Barrel pitches, Crystal spins, gate Door.L/Door.R swing, chest Lid opens, pad PadTopMat gets tinted, banner BannerMat gets team colours.