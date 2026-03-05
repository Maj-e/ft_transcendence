# KayKit Adventurers 2.0 — Asset Reference

> All assets are located in `KayKit_Adventurers_2.0_FREE/`

---

## 1. Characters (GLB)

Path: `Characters/gltf/`

| File | Used as | In-game Class |
|------|---------|---------------|
| `Knight.glb` | Fighter model | **fighter** |
| `Ranger.glb` | Ranger model | **ranger** |
| `Mage.glb` | Mage model | **mage** |
| `Rogue_Hooded.glb` | Rogue model | **rogue** |
| `Barbarian.glb` | Barbarian model | **barbarian** |
| `Rogue.glb` | Rogue variant (not used) | — |

### Character Textures

| File | Character |
|------|-----------|
| `knight_texture.png` | Knight / Fighter |
| `ranger_texture.png` | Ranger |
| `mage_texture.png` | Mage |
| `rogue_texture.png` | Rogue |
| `barbarian_texture.png` | Barbarian |

---

## 2. Animations (GLB)

Path: `Animations/gltf/Rig_Medium/`

All animations share a single medium rig and can be retargeted to any character.

### Rig_Medium_General.glb — General Actions

| Clip Name | Description | Used as (AnimState) |
|-----------|-------------|---------------------|
| `Idle_A` | Standing idle (primary) | `idle` |
| `Idle_B` | Standing idle (variant) | — |
| `Death_A` | Death fall (primary) | `death` |
| `Death_B` | Death fall (variant) | — |
| `Hit_A` | Take hit reaction (primary) | `hit` |
| `Hit_B` | Take hit reaction (variant) | — |
| `Interact` | Interact/melee swing | `attack_melee` |
| `Throw` | Throw/ranged attack | `attack_ranged` |
| `PickUp` | Pick up item from ground | `pickup` |
| `Spawn_Air` | Spawn from air (drop in) | `spawn` |
| `Spawn_Ground` | Spawn from ground (rise up) | — |
| `Use_Item` | Use consumable item | `use_item` |

### Rig_Medium_MovementBasic.glb — Movement

| Clip Name | Description | Used as (AnimState) |
|-----------|-------------|---------------------|
| `Walking_A` | Walk (primary) | `walk` |
| `Walking_B` | Walk (variant B) | — |
| `Walking_C` | Walk (variant C) | — |
| `Running_A` | Run (primary) | `run` |
| `Running_B` | Run (variant B) | — |
| `Jump_Full_Short` | Short full jump | — |
| `Jump_Full_Long` | Long full jump | — |
| `Jump_Start` | Jump takeoff | — |
| `Jump_Idle` | Mid-air idle | — |
| `Jump_Land` | Jump landing | — |

---

## 3. Weapons & Items (GLTF)

Path: `Assets/gltf/`

### Swords

| File | Description | Game Weapon ID |
|------|-------------|----------------|
| `sword_1handed.gltf` | One-handed sword | `we01` |
| `sword_2handed.gltf` | Two-handed sword (default color) | `we02` |
| `sword_2handed_color.gltf` | Two-handed sword (colored variant) | — |

### Axes

| File | Description | Game Weapon ID |
|------|-------------|----------------|
| `axe_1handed.gltf` | One-handed axe | — |
| `axe_2handed.gltf` | Two-handed axe | `we06` |

### Bows & Crossbows

| File | Description | Game Weapon ID |
|------|-------------|----------------|
| `bow.gltf` | Bow (no string) | `we03` |
| `bow_withString.gltf` | Bow (with string) | — |
| `crossbow_1handed.gltf` | One-handed crossbow | — |
| `crossbow_2handed.gltf` | Two-handed crossbow | — |

### Arrows & Bolts

| File | Description |
|------|-------------|
| `arrow_bow.gltf` | Single bow arrow |
| `arrow_bow_bundle.gltf` | Bundle of bow arrows |
| `arrow_crossbow.gltf` | Single crossbow bolt |
| `arrow_crossbow_bundle.gltf` | Bundle of crossbow bolts |

### Daggers

| File | Description | Game Weapon ID |
|------|-------------|----------------|
| `dagger.gltf` | Dagger | `we04` |

### Magic Weapons

| File | Description | Game Weapon ID |
|------|-------------|----------------|
| `staff.gltf` | Magic staff | `we05` |
| `wand.gltf` | Magic wand | — |

### Spellbooks

| File | Description |
|------|-------------|
| `spellbook_closed.gltf` | Closed spellbook |
| `spellbook_open.gltf` | Open spellbook |

### Shields

| File | Description |
|------|-------------|
| `shield_badge.gltf` | Badge shield (default) |
| `shield_badge_color.gltf` | Badge shield (colored) |
| `shield_round.gltf` | Round shield (default) |
| `shield_round_barbarian.gltf` | Round barbarian shield |
| `shield_round_color.gltf` | Round shield (colored) |
| `shield_spikes.gltf` | Spiked shield (default) |
| `shield_spikes_color.gltf` | Spiked shield (colored) |
| `shield_square.gltf` | Square shield (default) |
| `shield_square_color.gltf` | Square shield (colored) |

### Miscellaneous Items

| File | Description |
|------|-------------|
| `quiver.gltf` | Arrow quiver (back item) |
| `smokebomb.gltf` | Smokebomb throwable |
| `mug_empty.gltf` | Empty mug (tavern prop) |
| `mug_full.gltf` | Full mug (tavern prop) |

---

## 4. Textures

Path: `Textures/`

| File | Used for |
|------|----------|
| `barbarian_texture.png` | Barbarian character |
| `knight_texture.png` | Knight / Fighter character |
| `mage_texture.png` | Mage character |
| `ranger_texture.png` | Ranger character |
| `rogue_texture.png` | Rogue character |

---

## 5. Weapon-to-Character Mapping (Current Game Logic)

### Default Starting Weapons per Class

| Class | Primary Weapon | Secondary Weapon |
|-------|---------------|-----------------|
| **Fighter** | Two-Handed Sword (`we02`) | Dagger (`we04`) |
| **Ranger** | Bow (`we03`) | One-Handed Sword (`we01`) |
| **Mage** | Staff (`we05`) | Dagger (`we04`) |
| **Rogue** | One-Handed Sword (`we01`) | Dagger (`we04`) |
| **Barbarian** | Two-Handed Axe (`we06`) | Dagger (`we04`) |

### Recommended KayKit Asset → In-Game Weapon Mapping

| Game Weapon | Recommended KayKit GLTF | Notes |
|-------------|-------------------------|-------|
| One-Handed Sword (`we01`) | `sword_1handed.gltf` | Direct match |
| Two-Handed Sword (`we02`) | `sword_2handed.gltf` | Direct match |
| Bow (`we03`) | `bow_withString.gltf` | Use string version for visual |
| Dagger (`we04`) | `dagger.gltf` | Direct match |
| Staff (`we05`) | `staff.gltf` | Direct match |
| Two-Handed Axe (`we06`) | `axe_2handed.gltf` | Direct match |
| Long Bow (`we07`) | `bow_withString.gltf` | Same model, scaled up |
| Precision Bow (`we08`) | `bow_withString.gltf` | Same model |
| War Hammer (`we09`) | `axe_2handed.gltf` | Closest available (no hammer in kit) |

### KayKit Assets NOT Yet Used in Game

These assets are available but have no corresponding in-game weapon:

- `axe_1handed.gltf` — could be a new one-handed axe weapon
- `crossbow_1handed.gltf` — could be a new crossbow weapon
- `crossbow_2handed.gltf` — could be a new heavy crossbow weapon
- `wand.gltf` — could be an alternate mage weapon
- `spellbook_open/closed.gltf` — could be held by mage as off-hand
- All shields — could be equipped for AC bonus
- `smokebomb.gltf` — could be a rogue throwable item
- `quiver.gltf` — could be a visual accessory for ranger

---

## 6. Currently Used in PlayerMesh.tsx

The game currently uses **procedural THREE.js geometries** for weapons (boxes, cylinders, etc.) rather than the KayKit GLTF weapon models. To use the actual KayKit models:

1. Import each weapon GLTF via `useGLTF`
2. Clone the loaded scene for each player instance
3. Attach to the character's hand bone (typically `mixamorigRightHand` or similar)
4. Replace the `createWeaponGroup()` function in PlayerMesh.tsx

---

## 7. Sounds

**KayKit does NOT include any sound files.** The pack only contains 3D models, textures, and animations.

### Recommended Free Sound Sources

| Source | License | URL |
|--------|---------|-----|
| **Freesound.org** | CC0 / CC-BY | https://freesound.org |
| **Kenney.nl** | CC0 (Public Domain) | https://kenney.nl/assets?q=audio |
| **OpenGameArt.org** | CC0 / CC-BY / GPL | https://opengameart.org/art-search-advanced?field_art_type_tid[]=13 |
| **Mixkit** | Free license | https://mixkit.co/free-sound-effects/game/ |
| **Pixabay** | Pixabay License (free) | https://pixabay.com/sound-effects/ |

### Recommended Sound Categories to Download

| Category | Example Sounds | Suggested Format |
|----------|---------------|-----------------|
| **Sword swing** | whoosh, slash, metal swing | `.mp3` / `.ogg` |
| **Sword hit** | metal clang, flesh impact | `.mp3` / `.ogg` |
| **Axe swing** | heavy whoosh | `.mp3` / `.ogg` |
| **Bow release** | string twang, arrow whoosh | `.mp3` / `.ogg` |
| **Arrow impact** | thud, wood hit | `.mp3` / `.ogg` |
| **Dagger throw** | light whoosh | `.mp3` / `.ogg` |
| **Staff hit** | wood thud | `.mp3` / `.ogg` |
| **Magic cast** | energy charge, spell zap | `.mp3` / `.ogg` |
| **Fireball** | fire explosion, flame burst | `.mp3` / `.ogg` |
| **Lightning** | electric zap, thunder crack | `.mp3` / `.ogg` |
| **Heal** | chime, sparkle, positive tone | `.mp3` / `.ogg` |
| **Hit/Damage** | grunt, impact, ouch | `.mp3` / `.ogg` |
| **Death** | death groan, body fall | `.mp3` / `.ogg` |
| **Walk/Run** | footsteps on stone/grass | `.mp3` / `.ogg` |
| **UI** | click, hover, turn notification | `.mp3` / `.ogg` |

### How to Add Sounds to the Project

1. **Download** sound files from the sources above (prefer `.mp3` for browser compatibility)
2. **Create** a folder: `frontend/src/pages/Game/sounds/`
3. **Place** the sound files there, organized by type:
   ```
   sounds/
   ├── weapons/
   │   ├── sword_swing.mp3
   │   ├── sword_hit.mp3
   │   ├── bow_release.mp3
   │   ├── axe_swing.mp3
   │   └── dagger_throw.mp3
   ├── magic/
   │   ├── fireball.mp3
   │   ├── lightning.mp3
   │   ├── heal.mp3
   │   └── generic_cast.mp3
   ├── character/
   │   ├── hit_grunt.mp3
   │   ├── death.mp3
   │   └── footstep.mp3
   └── ui/
       ├── click.mp3
       ├── turn_start.mp3
       └── game_over.mp3
   ```
4. **Import** in your component:
   ```typescript
   const swordSwing = new URL('./sounds/weapons/sword_swing.mp3', import.meta.url).href;
   const audio = new Audio(swordSwing);
   audio.volume = 0.5;
   audio.play();
   ```
5. Or create a **sound manager** hook:
   ```typescript
   // useSounds.ts
   const SOUNDS = {
     sword_swing: new URL('./sounds/weapons/sword_swing.mp3', import.meta.url).href,
     // ...
   };
   export function useSound(key: keyof typeof SOUNDS) {
     return () => { new Audio(SOUNDS[key]).play(); };
   }
   ```

### Kenney Specific Packs (Best for RPG Games)

- **RPG Audio** — https://kenney.nl/assets/rpg-audio (CC0, 51 sounds: hits, coins, potions, UI)
- **Impact Sounds** — https://kenney.nl/assets/impact-sounds (CC0, 60 impact sounds)
- **Interface Sounds** — https://kenney.nl/assets/interface-sounds (CC0, 100+ UI sounds)
