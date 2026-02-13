# CHANGELOG — Game Frontend Rewrite

## v2.0.0 — Full Game Implementation (Complete Rewrite)

### Architecture
- **Removed** dependency on `lib/socket.ts` and `lib/api.ts` for game logic.
- **Added** `GameEngine.ts` — self-contained local game engine that faithfully
  implements all rules from `game-logic/`. When the real backend is ready, replace
  engine calls with socket/API events.
- **Added** `types.ts` — single source of truth for every TypeScript type, interface,
  constant, and THEME color used across the game frontend.
- **Added** `gameData.ts` — static data definitions mirroring `game-logic/data/*.json`
  and `game-logic/srcs/systems/characterClasses/*.js`.
- **Added** `Actions.ts` — pure utility module (8-direction BFS pathfinding + range helpers).

### Game Engine (`GameEngine.ts`)
Implements all systems from `game-logic/`:
- **d20 Combat System**  
  - Roll d20 + attack modifier vs Armor Class.  
  - Natural 1 = critical miss (always misses).  
  - Natural 20 = critical hit (always hits, double damage).  
  - Damage = d6 + stat modifier (STR/DEX/INT based on weapon skill).
- **Chebyshev Distance** for all movement & range calculations (8-directional).
- **5 Character Classes** with correct base stats:
  - Fighter (STR 7, DEX 5, CON 7, INT 4 | melee 2)
  - Ranger (STR 5, DEX 7, CON 5, INT 5 | ranged 2)
  - Mage (STR 4, DEX 5, CON 4, INT 8 | magic 2)
  - Rogue (STR 5, DEX 8, CON 4, INT 5 | melee 1, ranged 1)
  - Barbarian (STR 8, DEX 5, CON 6, INT 3 | melee 3)
- **Derived Stats** from `game-logic/srcs/systems/gameMechanics/recomputeStats.js`:
  - AC = 10 + dex_mod
  - Initiative = dex_mod
  - Movement = 6 + dex_mod
  - maxHP = 15 + CON × 2
  - Melee ATK = melee + str_mod
  - Ranged ATK = ranged + dex_mod
  - Magic ATK = magic + int_mod
- **5 Weapons** (original 3 + dagger & wand for rogue/mage).
- **5 Passive Talents** (one per class, imported from `data/talents.json`).
- **3 Temporal Buffs** with tick-down and stat recomputation each turn.
- **Turn Management**: initiative-based ordering, AP reset, buff ticking.
- **AI Opponent Behaviour**: attack if in range → move toward nearest enemy → repeat.
- **Win/Loss Detection**: game over when all humans or all AI are defeated.

### UI Components
| File | Description |
|---|---|
| `Game.tsx` | Main orchestrator. Phase state machine: nameEntry → classSelect → playing → gameOver. |
| `ClassSelect.tsx` | 5-card class selection screen with stat bars, descriptions, and weapon preview. |
| `Boards.tsx` | 3D board with medieval green palette. Highlights: movement (green), attack (red), selected (gold), hover. |
| `PlayerMesh.tsx` | Loads KayKit GLB models per class. HP bar + name plate via drei `Html`. Selection ring + turn pulse. Enemy tinting. |
| `PanelPlayer.tsx` | Full RPG stats panel: HP bar, AP pips, base stats, derived stats, weapon, talent, buffs. |
| `ActionPanel.tsx` | Popup when clicking any unit. Shows enemy info + Attack button if in range. |
| `CombatLog.tsx` | Auto-scrolling combat log with color-coded entry types. |
| `HUD.tsx` | Turn banner (top), action bar (bottom), turn order sidebar. |

### Visual Theme
- Medieval dark brown/gold palette throughout all panels and overlays.
- `THEME` constants in `types.ts` for consistent styling.
- Class-specific colors (Fighter=steel blue, Ranger=green, Mage=purple, 
  Rogue=red, Barbarian=orange).
- 3D board with checkerboard grass green pattern.

### KayKit 3D Models
- **Fighter** → `Knight.glb`
- **Ranger** → `Ranger.glb`
- **Mage** → `Mage.glb`
- **Rogue** → `Rogue_Hooded.glb`
- **Barbarian** → `Barbarian.glb`
- Models loaded via Vite `new URL(path, import.meta.url)` for correct asset resolution.
- `useGLTF.preload()` for all models on module load.
- Enemy characters tinted red via material cloning.

### Gameplay Flow
1. **Name Entry**: Dark-themed form with medieval styling.
2. **Class Selection**: 5 cards with stat preview bars. Click to select, "Enter Battle" to start.
3. **Playing**:
   - Click your character to select → green cells show movement range.
   - Click a green cell to move (costs 1 AP).
   - Click an enemy to see their info popup → "Attack" button if in weapon range (costs 1 AP).
   - "End Turn" button to pass.
   - AI enemies take turns automatically with visual delay.
   - Combat results appear in the log and as damage to HP bars.
4. **Game Over**: Victory/Defeat banner + "New Game" button.

### Files Superseded
- Old `Player.tsx` → replaced by `PlayerMesh.tsx` + `types.ts`.
- Old `Start.tsx` → absorbed into `Game.tsx` phase flow.
- Old `Actions.tsx` → replaced by `Actions.ts` (8-dir, pure utility, no JSX).

---

## v1.x — Previous Implementation (Legacy)
- Optimistic movement with mock socket.
- 4-direction BFS pathfinding.
- Basic grey-shade board.
- Single player box (no classes, no combat).
- Socket-based state sync with rollback animations.
