# Game Frontend Changelog

## 2025-02-14 — Backend Alignment & Feature Update

### Summary
Major frontend update to align with the new backend game-logic rules. Added multiplayer infrastructure, weapon inventory system, improved visuals, and camera controls.

---

### Files Modified

#### `types.ts`
- **GamePlayer interface**: Added `inventory: string[]`, `hasMoved: boolean`, `hasCommitted: boolean` fields
- **DEFAULT_GRID_SIZE**: Changed from `15` to `20` to match backend's 20×20 grid
- **GameMode type**: Added `'local' | 'online'` type
- **GamePhase**: Added `'modeSelect'` and `'lobby'` phases

#### `gameData.ts`
- **New weapons**: Added `two_handed_axe` (melee, range 1, 2H) and `staff` (melee, range 1, 1H) to match backend
- **Fixed `dagger`**: Changed from melee to `type: 'ranged'`, `range: 4`, `attack_skill: 'ranged'`, `animation_key: 'throw'` (throwing knife per backend)
- **Fixed `bow`**: Range changed from 8 → 10 to match backend
- **Removed `wand`**: Not present in backend; mages now use `staff`
- **Class definitions**: Changed `defaultWeapon: string` → `defaultWeapons: string[]` (array of 2 starting weapons)
  - Fighter: `['two_handed_sword', 'dagger']`
  - Barbarian: `['two_handed_axe', 'dagger']`
  - Rogue: `['one_handed_sword', 'dagger']`
  - Ranger: `['bow', 'one_handed_sword']`
  - Mage: `['staff', 'dagger']`

#### `GameEngine.ts`
- **Player creation**: Uses `defaultWeapons[0]` as equipped weapon; sets `inventory = [...defaultWeapons]`; initializes `hasMoved = false`, `hasCommitted = false`
- **Movement**: Now checks `!hasMoved && !hasCommitted` (was AP-based); sets `hasMoved = true`
- **Attack**: Now checks `!hasCommitted` (was AP-based); sets `hasCommitted = true`; auto-calls `endTurn()` on hit (matches backend)
- **`getMovementRange()`**: Gated by `!hasMoved && !hasCommitted`
- **`getAttackRange()` / `getValidTargets()`**: Gated by `!hasCommitted && !alreadyAttacked`
- **`endTurn()`**: Resets `hasMoved = false`, `hasCommitted = false`
- **New `changeWeapon()` method**: Validates weapon is in `inventory`, swaps equipped weapon (free action, no flag cost)
- **`getSnapshot()`**: Now includes `inventory` clone

#### `Game.tsx`
- **Mode selection**: New `modeSelect` phase after name entry — choose "Play Local" or "Play Online"
- **Lobby integration**: `lobby` phase renders `LobbyScreen` component for online mode
- **WeaponsPanel**: Added in left sidebar as a collapsible section
- **Camera recenter**: Floating button (bottom-right) resets camera to default position and orbit target
- **Movement/attack ranges**: Updated to check `hasMoved`/`hasCommitted` flags
- **AI turn loop**: Updated from `actionPoints > 0` to `!hasCommitted` loop condition
- **AI helpers**: `aiTryAttackWithAnim` checks `hasCommitted` instead of `actionPoints`; `aiTryMoveWithAnim` checks `hasMoved || hasCommitted`
- **Hint text**: Updated to "Move first, then attack"

#### `HUD.tsx`
- **Replaced AP pips** with Move/Action status indicators (`✓` / `○` badges)
- **Updated hint text**: Shows context-appropriate messages for new turn system
  - Before move: "Move first (green cells) · Then attack"
  - After move: "Click enemy to attack · Switch weapon (free)"
  - After commit: "Turn complete — end your turn"

#### `ClassSelect.tsx`
- Updated to use `defaultWeapons[0]` (was `defaultWeapon`)
- Shows both starting weapons in the class card (e.g., "Greatsword / Dagger")

#### `PanelPlayer.tsx`
- Replaced AP pips display with Move/Action status badges matching HUD style

#### `MedievalBg.tsx`
- **Random decorations**: Uses seeded pseudo-random (seed=42) for consistent but scattered placement
  - Barrels (8), Crates (6), Hay bales (4), Trees (14), Bushes (10), Weapon racks (3), Training dummies (3)
- **Castle keep**: New `CastleKeep` component — large main building with pitched roof, flanking cylindrical towers with conical roofs + gold tips, keep windows, merlons, banner
- **More wall features**: Mid-wall towers, 4 gates (was 2), 10 banners, 12 torches
- **Taller walls**: Height increased to 3.2

### Files Created

#### `WeaponsPanel.tsx`
- Weapon inventory panel showing all weapons in player's inventory
- Click to switch weapon (free action) — equipped weapon highlighted with "equipped" badge
- Shows weapon icon, name, type, range, handedness, attack skill
- Disabled when not player's turn

#### `LobbyScreen.tsx`
- Multiplayer lobby with Create Room / Join Room modes
- Shows room ID for sharing, player list with class colors
- Start button for host (requires 2+ players)
- Back button to class select

#### `useMultiplayer.ts`
- Custom React hook for REST-based multiplayer
- State: `status`, `gameId`, `playerId`, `serverState`, `error`, `lobbyPlayers`
- Actions: `createGame`, `joinGame`, `sendAction`, `pollState`, `startPolling`, `stopPolling`, `disconnect`
- Polls `GET /api/game/state` every 1.5s for updates

---

### Architecture Decisions

1. **Kept AP system for spells**: The backend uses AP for spell costs (`costAP` field). Movement and attacks now use the flag system (`hasMoved`/`hasCommitted`), but AP is retained for spell compatibility.

2. **REST-based multiplayer**: The backend game-service is REST-only (no WebSocket in game-service). The frontend polls `GET /api/game/state` at 1.5s intervals. The gateway has WebSocket proxy support ready for future use.

3. **Seeded random decorations**: Using a deterministic seed (42) ensures the same decoration layout on every load, while avoiding hardcoded positions.

4. **Camera recenter as floating button**: Added as a standalone floating button rather than inside the ActionBar to keep it always accessible without cluttering the action area.

---

### Collision Rules Verification
Backend enforces that **players cannot pass through occupied cells** via `isEmptyCell()` check in `movePlayer()`. The frontend `getMovementRange()` correctly excludes occupied cells from valid destinations. However, the visual walk path (`orthogonalPath` in `Actions.ts`) does **not** check intermediate cells for blocking — this is a display-only concern since the engine already validates the final destination.
