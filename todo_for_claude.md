02/02/2026 (1)

# TODO FOR CLAUDE — Exhaustive Game Code Review

> **Context**: This file documents every bug, inconsistency, and issue found after an exhaustive
> line-by-line review of the game code (backend game-logic, backend game-service, backend game_chat,
> and all frontend Game pages). Each issue includes **exact file paths, line numbers, root cause
> analysis, and a concrete fix description**. A new Claude session should be able to pick up any
> task and resolve it without guessing.

---

## Architecture Overview (read this first)

| Layer | Tech | Entry point |
|-------|------|-------------|
| **Backend game-logic** | Pure JS ES modules | `backend/game-logic/srcs/` — TurnManager, combat, castSpell, CharacterFactory, BaseClass, character classes |
| **Backend game-service** | NestJS TypeScript | `backend/game-service/src/game/` — GameInstance, GameService, GameController (REST at `/api/game/*`) |
| **Backend game_chat** | NestJS TypeScript | `backend/services/game_chat/src/` — separate microservice at `/api/game_chat/messages` |
| **Frontend** | React + TypeScript + Three.js (R3F) | `frontend/src/pages/Game/` — Game.tsx orchestrator, useMultiplayer.ts (REST polling), GameEngine.ts (local mode) |

**Communication model**: All game actions use REST polling (500 ms interval via `useMultiplayer.ts`).
There is NO WebSocket/Socket.IO for game state. `frontend/src/lib/socket.ts` exists but is unused by the game.

**Player IDs**: Backend uses string userIds (`anon-${Date.now()}-${random}`) sent via `X-User-Id` header.
Frontend `GamePlayer.id` is typed as `string | number` but many state variables assume `number`.

---

## CRITICAL BUGS

### 1. Game instantly deleted on finish — no 20-second countdown on server

**Files**:
- `backend/game-service/src/game/game.service.ts` — `performGameAction()` (around line 63) and `leaveGame()` (around line 83)

**Problem**: When a game action causes game-over, `performGameAction()` checks `if (game.status === 'finished') this.games.delete(gameId)` immediately. Same in `leaveGame()`. This means:
- The game is deleted from the server's `Map` before anyone can poll the final state
- The frontend's 20-second countdown timer (Game.tsx line 857) polls a game that no longer exists → 404
- Spectators get kicked immediately
- The "Game Over" screen may never render because the next poll fails

**Root cause**: `_checkGameOver()` in `game.instance.ts` (line 167) sets `this.status = 'finished'` but does NOT set a `gameOverAt` timestamp. The service then deletes based on status alone.

**Fix**:
1. In `game.instance.ts` `_checkGameOver()`: add `this.gameOverAt = Date.now();`
2. In `game.instance.ts` `state()`: include `gameOverAt: this.gameOverAt ?? null` in the returned object
3. In `game.service.ts`: do NOT delete the game immediately when `status === 'finished'`. Instead, keep it alive for 30 seconds.
4. Add a scheduled cleanup (setInterval or NestJS @Cron) that deletes games where `Date.now() - game.gameOverAt > 30000`.
5. In `game.service.ts` `listGames()`: keep showing finished games (remove the `g.status !== 'finished'` filter, or filter by age instead).

---

### 2. Chat is GLOBAL — no room/game scoping

**Files**:
- `backend/services/game_chat/src/game_chat.service.ts` — entire file (48 lines)
- `backend/services/game_chat/src/game_chat.controller.ts` — entire file (37 lines)
- `frontend/src/pages/Game/useGameChat.ts` — entire file

**Problem**: The chat microservice has a single flat `messages: ChatMessage[]` array with no concept of rooms or game IDs. The controller has no gameId/roomId parameter. The frontend polls `/api/game_chat/messages` globally. All players in all concurrent games share one chat.

**Root cause**: The service was designed as a global chat, never upgraded to per-room.

**Fix**:
1. In `game_chat.service.ts`: change `messages` to `Map<string, ChatMessage[]>` keyed by roomId. Add roomId parameter to `getMessages()`, `addMessage()`, and `clear()`.
2. In `game_chat.controller.ts`: add `@Param('roomId')` or `@Query('roomId')` to all endpoints. Example: `GET /messages?roomId=abc&since=5` and `POST /messages { roomId, sender, text }`.
3. In `useGameChat.ts`: accept a `gameId` parameter, include it in all fetch URLs. Currently the hook is instantiated in `RightSidebar.tsx` — pass `gameId` from Game.tsx.
4. In `GameChatPanel.tsx`: no changes needed (pure presentation component).

---

### 3. `summary()` returns `undefined` for player classType

**Files**:
- `backend/game-service/src/game/game.instance.ts` — `summary()` method, line 222
- `backend/game-logic/srcs/systems/characterClasses/BaseClass.js` — line 13: `this.className = ""`

**Problem**: `summary()` serializes players as `{ classType: p.classType }` but the BaseClass (and all subclasses) define `this.className`, NOT `this.classType`. The property `p.classType` is `undefined` on all raw player objects.

**Note**: `turnManager.getGameState()` (turnManager.js line 326) correctly maps `classType: p.className`. The `state()` method in game.instance.ts spreads `...this.turnManager.getGameState()` so the full game state IS correct. Only `summary()` is broken.

**Impact**: The room browser in `PhaseScreens.tsx` (`RoomCard` component) displays `classType: undefined` for all players, and team-mode player badges show no class info.

**Fix**: In `game.instance.ts` `summary()` line 222, change:
```typescript
classType: p.classType,
```
to:
```typescript
classType: p.className,
```

---

### 4. Player ID type mismatch — 39 TypeScript compile errors

**Files**:
- `frontend/src/pages/Game/Game.tsx` — 39 errors throughout
- `frontend/src/pages/Game/types.ts` — `GamePlayer.id` typed as `string | number`

**Problem**: The backend sends player IDs as strings (e.g., `"anon-1234567890-0.5678"`). Frontend `GamePlayer.id` is `string | number`. But many state variables, refs, and React hooks in Game.tsx are typed as `number` only:
- `useState<Set<number>>` for `dyingIds`, `prevAliveRef`, `prevLeftGameRef`
- `useState<number | null>` for `selectedPlayerId`
- `Record<number, PlayerAnim>` for `playerAnims`
- `Set<number>` for `animatingPlayersRef`

All 39 errors are variations of `Type 'string | number' is not assignable to type 'number'`.

**Fix** (choose ONE approach):

**Option A** (recommended — normalize to strings): Change all ID types to `string`:
- `GamePlayer.id: string` in types.ts
- `useState<Set<string>>` for dyingIds, prevAliveRef, prevLeftGameRef
- `useState<string | null>` for selectedPlayerId
- `Record<string, PlayerAnim>` for playerAnims
- `Set<string>` for animatingPlayersRef
- Update all downstream components (TurnBanner `humanPlayerId: string`, etc.)

**Option B** (coerce IDs on receipt): When mapping server players in Game.tsx, coerce `id` to number if possible, or keep as string. This requires touching fewer types but is fragile.

---

### 5. Spectator classType not stored — all spectators render as Knight

**Files**:
- `backend/game-service/src/game/game.instance.ts` — `addSpectator()` line 197
- `frontend/src/pages/Game/MedievalBg.tsx` — `WallSpectator` component, `CLASS_MODEL_MAP` (line 403)

**Problem**: `addSpectator()` only stores `{ id: userId, name }`. No `classType` property. When `state()` sends spectator data to the frontend, `MedievalBg.tsx` tries `CLASS_MODEL_MAP[spec.classType]` which is `undefined`, so all spectators fall back to `SPECTATOR_FALLBACK` (Knight.glb).

**Fix**:
1. In `game.instance.ts` `addSpectator()`: accept a `classType` parameter and store it:
   ```typescript
   addSpectator(userId: string, name: string, classType: string = 'fighter') {
       this.spectators.push({ id: userId, name, classType });
   }
   ```
2. In `game.controller.ts` spectate endpoint: read classType from request body and pass to addSpectator.
3. In `useMultiplayer.ts` `joinSpectator()`: send classType in the POST body.
4. In Game.tsx: pass the user's selected classType when calling joinSpectator.

---

## IMPORTANT ISSUES

### 6. Double turn advancement on attack (backend auto-advance + frontend auto-endTurn)

**Files**:
- `backend/game-logic/srcs/systems/gameMechanics/turnManager.js` — `_handleAttack()` returns `{ _endTurn: true }` (line 397), then `performAction()` calls `this.nextTurn()` when it sees `_endTurn: true`
- `frontend/src/pages/Game/Game.tsx` — auto-end-turn `useEffect` (lines 542-556) watches `humanPlayer.hasCommitted`

**Problem**: When a player attacks:
1. Backend `_handleAttack()` sets `hasCommitted = true` and returns `{ _endTurn: true }`
2. Backend `performAction()` sees `_endTurn` and calls `nextTurn()` → turn advances
3. Frontend receives the updated state with `hasCommitted = true`
4. Frontend `useEffect` at line 542 triggers: "if hasCommitted → auto-send endTurn in 300ms"
5. Frontend sends `{ type: 'endTurn' }` to server
6. Server receives endTurn but the active player has already changed → either rejected or advances AGAIN

**Impact**: The turn may advance twice, skipping the next player's turn.

**Fix**: Remove the auto-endTurn `useEffect` for online mode entirely. The backend already handles turn advancement after attacks. The frontend should only show a hint ("Turn complete") and let the player manually press End Turn if they haven't attacked yet and want to pass. OR, modify the backend to NOT auto-advance turn on attack (remove `_endTurn` logic) and let the frontend always explicitly end turns.

**Recommended approach**: In the `useEffect` at Game.tsx line ~542, add a guard:
```typescript
if (gameMode === 'online') return; // Backend already handles endTurn after attack
```

---

### 7. occupiedTeamCells shows ALL team cells regardless of range

**Files**:
- `frontend/src/pages/Game/Game.tsx` — search for `occupiedTeamCells` computation
- `frontend/src/pages/Game/Boards.tsx` — `Cell` component applies team color emissive

**Problem**: `occupiedTeamCells` is computed as the positions of ALL alive players that have a `teamId`. Board.tsx then highlights these cells with the team's emissive color. This means every allied player's cell glows with the team color at all times, regardless of whether they're in attack range or relevant to the current action.

**User expectation**: Team coloring should only appear in the context of attack/spell range (e.g., "these are the ally targets you can buff").

**Fix**: Modify the `occupiedTeamCells` computation to only include team players within the current weapon/spell range of the active player. Or remove it entirely and rely on `TeamRing` on the player meshes for team identification.

---

### 8. Backend spellIds don't match frontend SPELLS dict keys

**Files**:
- `backend/game-logic/data/spells.json` — uses `spellId` format like `mage_teleport`, `mage_magic_missile`, `mage_fireball`
- `frontend/src/pages/Game/gameData.ts` — SPELLS dict uses keys like `teleport`, `magic_missile`, `fireball`
- `backend/game-logic/srcs/systems/gameMechanics/spellSystem.js` — indexes by both `spell.id` (sp01) and `spell.spellId` (mage_teleport), and also by short name extracted from spellId
- `backend/game-logic/srcs/systems/gameMechanics/CharacterFactory.js` — assigns spells by short name via `spellSystem.getSpell()`

**Problem**: When the server state sends a player's spell list (array of string IDs), the IDs might be `mage_magic_missile` (backend format) but the frontend SPELLS dict expects `magic_missile` (short format). If the IDs don't match, `PanelPlayer.tsx` can't resolve spell metadata to display name/description, and `LeftSidebar.tsx` self-cast/area panels can't find the spells.

**However**: The server's `state()` method includes `spellCatalog: getAllSpells()` which is the FULL backend spell catalog. In online mode, `Game.tsx` uses `mpState.serverState.spellCatalog` for spell lookups (lines 975-977). So if the catalog keys match the player's spell array entries, it SHOULD work.

**Investigation needed**: Verify that `getAllSpells()` returns a dict keyed by the same IDs that are in each player's `spells` array. If `spells` contains `"mage_magic_missile"` but `spellCatalog` keys are `"sp11"`, there's a mismatch. Check how `CharacterFactory.create()` populates the spell list — it should use the same keys that `spellCatalog` uses.

**Fix**: Ensure a single canonical spell ID is used everywhere. The cleanest approach: use short names (`magic_missile`, `fireball`) everywhere. Update `spells.json` to use these as the primary ID, and update `CharacterFactory.js` accordingly.

---

### 9. Backend `heal` spell target is `ally` but frontend expects `self`

**Files**:
- `backend/game-logic/data/spells.json` — spell `sp05` ("Heal"): `"target": "ally"`
- `backend/game-logic/data/spells.json` — spell `sp06` ("Healing Word"): `"target": "ally"`
- `frontend/src/pages/Game/gameData.ts` — SPELLS `heal`: `target: 'self'`, SPELLS `healing_word`: `target: 'self'`
- `frontend/src/pages/Game/LeftSidebar.tsx` — self-cast panel filters `spell.target === 'self'`

**Problem**: The backend defines Heal and Healing Word as `ally`-targeted (can target any ally). The frontend defines them as `self`-targeted. In online mode, if `spellCatalog` from the server has `target: "ally"`, then `LeftSidebar.tsx` won't show these spells in the "Self-cast Spells" section (it filters by `target === 'self'`).

**Note**: `castSpell.js` handles `target === 'ally'` → resolves to self if no explicit target given. So the backend behavior is correct for healing yourself. The issue is in the frontend UI not displaying the option.

**Fix**:
1. In `LeftSidebar.tsx`: expand the self-cast filter to include `target === 'self' || target === 'ally'`
2. OR change backend spells.json to `target: "self"` for heal/healing_word if they should only target self

---

### 10. Frontend TALENTS dict is incomplete — active talents not defined

**Files**:
- `frontend/src/pages/Game/gameData.ts` — TALENTS dict (lines 147-213): only has 5 passive talents
- `backend/game-logic/data/talents.json` — has 20 talents (15 passive + 5 active: whirlwind_attack, shield_bash, battle_cry, parry, second_wind)
- `frontend/src/pages/Game/PanelPlayer.tsx` — `TALENTS[tid]` lookup (line ~275)

**Problem**: When backend sends a player's `talents` array containing active talent IDs (e.g., `fighter_whirlwind_attack`), the frontend's `TALENTS[tid]` returns `undefined`. PanelPlayer shows "Unknown" for these talents.

**Fix**: Sync the frontend TALENTS dict with all talents from `talents.json`. Include at minimum: `id`, `name`, `type`, `class`, `effects`, `description`.

---

### 11. Frontend BUFFS dict doesn't match backend buffs

**Files**:
- `frontend/src/pages/Game/gameData.ts` — BUFFS dict (lines 218-270): has 8 buffs (strength_potion, haste, battle_focus, mage_armor_buff, frost_slow, + debuffs)
- `backend/game-logic/data/buffs.json` — has only 3 buffs: `barbarian_rage`, `stunned`, `battle_focus`
- `frontend/src/pages/Game/PanelPlayer.tsx` — `BUFFS[ab.id]` lookup (last section)

**Problem**: Buff IDs from the backend (`barbarian_rage`, `stunned`) don't exist in the frontend BUFFS dict (which has `strength_potion`, `stun_debuff`). Only `battle_focus` overlaps. When a player has backend buffs applied, PanelPlayer can't resolve their name/description.

**Fix**: Sync both dicts. Choose one as source of truth (backend buffs.json) and mirror in frontend.

---

### 12. No `gameOverAt` timestamp in backend state

**Files**:
- `backend/game-service/src/game/game.instance.ts` — `_checkGameOver()` (line 167), `state()` (line 137)
- `frontend/src/pages/Game/Game.tsx` — countdown effect (lines 847-870)

**Problem**: Backend never sets or sends `gameOverAt`. Frontend tries to read `ss?.gameOverAt` (line 855) which is always `undefined`. Falls back to `localGameOverRef.current ??= Date.now()`, but this:
- Drifts between clients (each sets their own local time)
- Can be wrong if the client joins late (spectator sees long-finished game)

**Fix**:
1. Add `gameOverAt: number | null = null` to GameInstance class
2. In `_checkGameOver()`: set `this.gameOverAt = Date.now()` when game ends
3. In `state()`: include `gameOverAt: this.gameOverAt`

---

### 13. `reconnect()` resets isDead without validation

**Files**:
- `backend/game-service/src/game/game.instance.ts` — `reconnect()` lines 62-67

**Problem**: `reconnect()` unconditionally sets `player.leftGame = false; player.isDead = false;` regardless of:
- Whether the game is over
- Whether the player was legitimately killed (not just disconnected)
- HP is not restored (still 0)
- No check if player's team already lost

A player who was killed in combat can reconnect and become a 0-HP zombie that breaks game-over detection.

**Fix**:
```typescript
reconnect(userId: string) {
    const player = this.getPlayer(userId);
    if (!player) return { success: false, message: "Player not in this game" };
    if (this.status === 'finished') return { success: false, message: "Game already over" };
    // Only allow reconnect for players who left voluntarily (not killed)
    if (player.leftGame && player.currentHP > 0) {
        player.leftGame = false;
        player.isDead = false;
    }
    return { success: true, playerId: userId, state: this.state() };
}
```

---

### 14. BaseClass uses undefined functions (getItem, getSpell, findElementById)

**Files**:
- `backend/game-logic/srcs/systems/characterClasses/BaseClass.js` — lines 250, 264, 275, 316

**Problem**: Several methods call functions that are not imported:
- `equipEquipment()` line ~250: calls `getItem(itemId)` — not imported
- `equipSpell()` line ~264: calls `getSpell(spellId)` — not imported
- `equipPotion()` line ~275: calls `getItem(itemId)` — not imported
- `buyCustomizationElement()` line ~316: calls `findElementById(elementId)` — this is defined as `this.findElementById()` at line 338, but called without `this.`

These are for the shop system, which appears to be under development. They will throw ReferenceError if called.

**Fix**: Add imports at the top of BaseClass.js:
```javascript
import { getSpell } from '../gameMechanics/spellSystem.js';
// import { getItem } from '../gameMechanics/itemSystem.js';  // if exists
```
And change `findElementById(elementId)` to `this.findElementById(elementId)` at line 316.

---

## MODERATE ISSUES

### 15. `doAnimatedAttack` plays sound BEFORE server confirms hit/miss

**Files**:
- `frontend/src/pages/Game/useGameActions.ts` — `doAnimatedAttack`, online branch (lines 110-117)

**Problem**: In online mode, the function plays `playSoundMeleeHit()` or `playSoundRangedHit()` BEFORE calling `mpActions.sendAction({ type: 'attack', targetId })`. The attack might miss or fail, but the "hit" sound already played.

**Fix**: Move sound play after the `sendAction` call, and use the response to determine hit/miss:
```typescript
const result = await mpActions.sendAction({ type: 'attack', targetId });
// Use actionLog from next poll to determine sound, or check result
```
Alternatively, accept the optimistic sound as a design choice (most games do this for responsiveness).

---

### 16. Weapons.json typo: `precission_bow` should be `precision_bow`

**Files**:
- `backend/game-logic/data/weapons.json` — line 89: key is `"precission_bow"` (double 's')
- Any code referencing this weapon ID must use the misspelled version

**Fix**: Rename key to `precision_bow` and update all references (check CharacterFactory.js for ranger's default weapons).

---

### 17. `@game/logic` module resolution error

**Files**:
- `backend/game-service/src/game/game.instance.ts` — line 1
- `backend/game-service/tsconfig.json` — paths configuration

**Problem**: TypeScript error `Cannot find module '@game/logic'`. The path alias is likely configured in tsconfig.json but the IDE/compiler can't resolve it. This may be resolved at build time via NestJS paths plugin or webpack alias, but it causes IDE errors.

**Fix**: Verify the `paths` mapping in `backend/game-service/tsconfig.json`:
```json
{
  "compilerOptions": {
    "paths": {
      "@game/logic": ["../game-logic/srcs/index.js"]
    }
  }
}
```
Also consider adding a `types.d.ts` declaration file for the game-logic module.

---

### 18. Lobby system exists but is unused by frontend

**Files**:
- `backend/game-service/src/lobby/lobby.controller.ts` — REST endpoints at `/api/lobby/*`
- `backend/game-service/src/lobby/lobby.manager.ts` — createLobby, joinLobby, startGame
- Frontend uses `/api/game/create`, `/api/game/:gameId/join` directly (useMultiplayer.ts)

**Problem**: There are TWO parallel systems for room management:
1. **Game controller**: create room → join → start (used by frontend)
2. **Lobby controller**: create lobby → join → select character → ready → start (unused)

This creates confusion and dead code.

**Fix**: Either integrate the lobby system into the frontend flow (it has better features: character selection, ready system) or remove the lobby code entirely.

---

### 19. Mage MP recovery rate may be too low

**Files**:
- `backend/game-logic/srcs/systems/characterClasses/mage.js` — line 27: `this.magicPointsRecoveredPerTurn = 1`
- Spell costs in spells.json: range from 1 MP (Magic Missile) to 7 MP (Teleport)

**Problem**: Mage starts with 10 MP and recovers 1/turn. After casting 2-3 spells, the mage is out of MP for many turns. A Fireball (5 MP) + Lightning Bolt (3 MP) uses 8/10 MP in 2 turns, then it takes 8 turns to fully recover. The mage becomes a weak melee fighter for the majority of the game.

**This is a balance concern, not a bug.** Consider increasing recovery to 2/turn or adding MP potions.

---

### 20. Frontend `LeftSidebar.tsx` spell sections may filter out valid spells

**Files**:
- `frontend/src/pages/Game/LeftSidebar.tsx` — Self-cast Spells section and Area Spells section

**Problem**: In online mode, spells are looked up from `spellCatalog` (server data). The sections filter by:
- Self-cast: `spell.target === 'self'` — this misses `ally`-targeted self-heals
- Area: `spell.target === 'area'` — this works if backend uses same target type

Combined with issue #9 (heal targets differ), some spells may not appear in any panel.

**Fix**: In `LeftSidebar.tsx`, expand the self-cast filter:
```typescript
const selfSpells = playerSpells.filter(s => s.target === 'self' || s.target === 'ally');
```

---

### 21. Spectator can't join from room browser if game is already in-progress

**Files**:
- `frontend/src/pages/Game/PhaseScreens.tsx` — `JoinTypeScreen`, `RoomCard` component
- `frontend/src/pages/Game/Game.tsx` — `startGame` function (lines ~600-650)

**Problem**: When a user clicks the 👁 (spectate) button on an in-progress room from `RoomCard`, the flow calls `onSelectJoinType('spectate', room.gameId)`. In Game.tsx, this triggers `startGame()` with `onlineJoinType === 'spectate'`. That function:
1. Calls `mpActions.joinSpectator(gameId, playerName, classType)` which POSTs to `/api/game/:gameId/spectate`
2. If successful, sets phase to `'lobby'`
3. The lobby phase then detects `started === true` from polling and transitions to `playing`

This flow WORKS but requires the spectator to go through the class-select screen first (since classType is needed). However, `addSpectator()` on the backend doesn't use classType (issue #5), so the class selection is meaningless.

**Improvement**: Skip class-select for spectators, or use it for their wall model appearance.

---

## MINOR / CODE QUALITY

### 22. `socket.ts` is imported but not used for game actions

**Files**:
- `frontend/src/lib/socket.ts` — Socket.IO client setup

The game uses pure REST polling. Socket.IO is set up but never used for game state. Consider removing it or migrating to it for real-time updates (would eliminate the 500ms polling delay).

---

### 23. GameEngine.ts (872 lines) duplicates backend logic

**Files**:
- `frontend/src/pages/Game/GameEngine.ts` — full local game engine
- `backend/game-logic/srcs/systems/gameMechanics/turnManager.js` — authoritative game logic

The frontend has a complete, standalone game engine for "local" (vs AI) mode. It duplicates all backend rules (d20 combat, spell casting, talent system, etc.). Over time, these will drift. This is acceptable if local mode is treated as a separate feature, but any backend rule changes must be mirrored.

---

### 24. Consistent naming: `alive` vs `isDead` vs `leftGame`

**Files**:
- Backend BaseClass: `this.isDead = false`
- Backend turnManager: `p.isDead` checks
- Frontend types: `alive: boolean` (inverted logic)
- Frontend Game.tsx: maps `alive: sp.alive ?? !sp.isDead` (line 313)
- Backend game.instance.ts leave(): sets both `isDead = true` and `leftGame = true`

The mixed naming and inverted booleans make the code confusing. Consider standardizing on one property.

---

### 25. THEME constants defined in types.ts — should be in a separate theme file

**Files**:
- `frontend/src/pages/Game/types.ts` — `THEME` object with colors, gradients, teamColors

This file mixes game type definitions with UI theme constants. Consider extracting THEME into its own file.

---

## SUMMARY TABLE

| # | Severity | File(s) | Issue |
|---|----------|---------|-------|
| 1 | **CRITICAL** | game.service.ts | Game deleted instantly on finish — no countdown |
| 2 | **CRITICAL** | game_chat.service.ts, useGameChat.ts | Chat is global — no room scoping |
| 3 | **CRITICAL** | game.instance.ts summary() | classType is undefined (uses wrong property) |
| 4 | **CRITICAL** | Game.tsx | 39 TypeScript errors: string\|number vs number for player IDs |
| 5 | **CRITICAL** | game.instance.ts addSpectator() | Spectator classType not stored |
| 6 | **IMPORTANT** | turnManager.js, Game.tsx | Double turn advancement (backend auto + frontend auto) |
| 7 | **IMPORTANT** | Game.tsx, Boards.tsx | Team cells colored regardless of range |
| 8 | **IMPORTANT** | spells.json, gameData.ts | Backend/frontend spell ID format mismatch |
| 9 | **IMPORTANT** | spells.json, LeftSidebar.tsx | heal target "ally" vs "self" filtering |
| 10 | **IMPORTANT** | gameData.ts, talents.json | Frontend TALENTS dict missing active talents |
| 11 | **IMPORTANT** | gameData.ts, buffs.json | Frontend BUFFS dict doesn't match backend |
| 12 | **IMPORTANT** | game.instance.ts, Game.tsx | No gameOverAt timestamp in server state |
| 13 | **IMPORTANT** | game.instance.ts | reconnect() resets isDead without checks |
| 14 | **IMPORTANT** | BaseClass.js | Uses undefined functions (getItem, getSpell) |
| 15 | **MODERATE** | useGameActions.ts | Sound plays before server confirms hit |
| 16 | **MODERATE** | weapons.json | Typo: precission_bow |
| 17 | **MODERATE** | game.instance.ts | @game/logic module resolution error |
| 18 | **MODERATE** | lobby.controller.ts | Lobby system unused by frontend |
| 19 | **MODERATE** | mage.js | MP recovery rate too low (balance) |
| 20 | **MODERATE** | LeftSidebar.tsx | Spell filter misses ally-targeted self-heals |
| 21 | **MODERATE** | PhaseScreens.tsx, Game.tsx | Spectate flow requires unnecessary class-select |
| 22 | **MINOR** | socket.ts | Socket.IO unused for game |
| 23 | **MINOR** | GameEngine.ts | Duplicates backend logic |
| 24 | **MINOR** | types.ts, BaseClass.js | alive vs isDead naming inconsistency |
| 25 | **MINOR** | types.ts | THEME mixed with type definitions |

---

## RECOMMENDED FIX ORDER

1. **Issue #4** — Fix TypeScript ID type errors first (unblocks all other work)
2. **Issue #1** — Game deletion / countdown (most impactful user-facing bug)
3. **Issue #12** — Add gameOverAt (required for #1)
4. **Issue #3** — Fix summary() classType (one-line fix)
5. **Issue #6** — Fix double turn advancement
6. **Issue #2** — Add room-scoped chat
7. **Issue #5** — Store spectator classType
8. **Issues #8-11** — Sync backend/frontend data dicts (spells, talents, buffs)
9. **Issue #13** — Fix reconnect validation
10. **Issue #7** — Team cell range filtering
11. Remaining moderate/minor issues














02/02/2026 (2)


los paneles no tienen todos acceso a la ruedita, asi que no puedo ver entero lo que proponen...

cuando player 1 y 2 estan en modo online y el 1 crea una sala, el 2 no ve esa sala creada, solo la ve si sale del modo online y vuelve a entrar, yo quiero que se actualice directo...

cuando una partida en multi teams esta terminada y un jugador sale, no puede volver a entrar como espectador, deberia poder

te voy a pasar mas archivos para el barbarian, aqui parece que esta su pecho pero lo demas no, y que el barbarian antiguo esta alli por debajo, mira en el nuevo kaykit


todavia hay un problem en la terminal que corregir

parece que ha cambiado el tamano del circulillo pequeno con color del equipo en multi teams, ahora se superpone con el grande amarillo propio, esta mal

en modo online, el mago sigue sin poder usar sus spells. no me aparecen cuando quiero atacar, no se si es problema del back o del front , estoy hablando de los directos. los de area no me aparece la area en morado como en la ia. problema

y los spells normales tampoco

tampoco veo los ataques especiales o talentos especiales de los demas personajes y deja el panel del player mas chiquito, asi hay espacio para los demas paneles

acabo de abandonar con mi perso en multi teams, pero mi perso sigue vivo...

vuelve a mirar los 25 errores que piensas que corregiste antes y verifica que estan bien. vuelve a ver todos los errores que te mande antes. tambien mira todo el backend del juego y adapta el front del juego por si falta algo. el chat ya esta bien, no hay que mirarlo. si hay que hacer un cambio en algun lugar, verifica que funciona para vs ia, vs ffa y vs teams, hay cosas que son para los 3...











02/02/2026 (3)

cuando estamos en la sala, entro de espectador, y luego salgo, sigo apareciendo como espectador, hay que quitara los que salen

lo mismo pasa como player. entre, sali, y sigo apareciendo alli

el barbarian grande en modo espectador sigue feo mal hecho, como jugador ya esta bien. aunque sus armas ya no se ven, no hay una arma especial para el barbarian grande ? en el back o front o en el kaykit ? 

en modo multi teams, cuando abandone con el utlimo poayer de un equipo, no parece que la partida esta terminada, para los demas jugadores sigue apareciendo como vivo, y al abandonar con todo el mundo, la partida sigue apareciendo en los games in progress

se necesita un scroll para todos los paneles, quedan paneles sin scrolls...

la animacion del barbarian grande esta mal, no se que le pasa, parece que ataca despues que el otro recibe el dano

he vuelto como espectador a una partida ya terminada, y en vez de tener el mismo contador que los demas que seguian a dentro, se reinicio en 20
mira en ffa y en teams

hay acciones que lo espectadores no pueden ver, otras que si, esta mal, tienen que ver todo, igual que los jugadores

 [SFX] play() error: The play() request was interrupted by a call to pause(). https://goo.gl/LdLk22 /src/pages/Game/sounds/kenney_impact-sounds/Audio/impactGlass_heavy_002.ogg
(anonymous) @ src/pages/Game/useSound.ts:144Understand this warning
api/game/HITZKJ/state:1  Failed to load resource: the server responded with a status of 404 (Not Found)Understand this error
api/game/HITZKJ/spectate/leave:1  Failed to load resource: the server responded with a status of 404 (Not Found)Understand this error
2 THREE.WebGLRenderer: Context Lost.

Failed to load resource: the server responded with a status of 502 (Bad Gateway)Understand this error
api/auth/me:1  Failed to load resource: the server responded with a status of 502 (Bad Gateway)Understand this error
5chunk-C7FTFSQ7.js?v=587fe29d:712 THREE.WebGLRenderer: Context Lost.
useSound.ts:195 [SFX] play() error: The play() request was interrupted by a call to pause(). https://goo.gl/LdLk22 /src/pages/Game/sounds/kenney_impact-sounds/Audio/impactGlass_heavy_000.ogg
(anonymous) @ useSound.ts:195Understand this warning
api/game/HITZKJ/state:1  Failed to load resource: the server responded with a status of 404 (Not Found)Understand this error
api/game/HITZKJ/spectate/leave:1  Failed to load resource: the server responded with a status of 404 (Not Found)Understand this error
chunk-C7FTFSQ7.js?v=587fe29d:712 THREE.WebGLRenderer: Context Lost.
chunk-WUJ5LHKX.js?v=587fe29d:17705 Warning: Each child in a list should have a unique "key" prop.

Check the render method of `PanelPlayer`. See https://reactjs.org/link/warning-keys for more information.
    at div
    at PanelPlayer (https://localhost:8443/src/pages/Game/PanelPlayer.tsx:204:39)
    at div
    at div
    at Collapsible (https://localhost:8443/src/pages/Game/Collapsible.tsx:4:39)
    at div
    at LeftSidebar (https://localhost:8443/src/pages/Game/LeftSidebar.tsx:8:3)
    at div
    at Game (https://localhost:8443/src/pages/Game/Game.tsx:78:29)
    at RenderedRoute (https://localhost:8443/node_modules/.vite/deps/react-router-dom.js?v=70cd6e17:6355:26)
    at Routes (https://localhost:8443/node_modules/.vite/deps/react-router-dom.js?v=70cd6e17:7222:3)
    at Router (https://localhost:8443/node_modules/.vite/deps/react-router-dom.js?v=70cd6e17:7152:13)
    at BrowserRouter (https://localhost:8443/node_modules/.vite/deps/react-router-dom.js?v=70cd6e17:10363:3)
    at App
console.error @ chunk-WUJ5LHKX.js?v=587fe29d:17705Understand this error
3chunk-C7FTFSQ7.js?v=587fe29d:712 THREE.WebGLRenderer: Context Lost.
api/game/8YMF0H/state:1  Failed to load resource: the server responded with a status of 404 (Not Found)Understand this error
api/game/8YMF0H/spectate/leave:1  Failed to load resource: the server responded with a status of 404 (Not Found)Understand this error
chunk-C7FTFSQ7.js?v=587fe29d:712 THREE.WebGLRenderer: Context Lost.

Creating React root and rendering App
api/auth/me:1  Failed to load resource: the server responded with a status of 502 (Bad Gateway)Understand this error
api/auth/me:1  Failed to load resource: the server responded with a status of 502 (Bad Gateway)Understand this error
chunk-C7FTFSQ7.js?v=587fe29d:712 THREE.WebGLRenderer: Context Lost.
chunk-WUJ5LHKX.js?v=587fe29d:17705 Warning: Each child in a list should have a unique "key" prop.

Check the render method of `PanelPlayer`. See https://reactjs.org/link/warning-keys for more information.
    at div
    at PanelPlayer (https://localhost:8443/src/pages/Game/PanelPlayer.tsx:204:39)
    at div
    at div
    at Collapsible (https://localhost:8443/src/pages/Game/Collapsible.tsx:4:39)
    at div
    at LeftSidebar (https://localhost:8443/src/pages/Game/LeftSidebar.tsx:8:3)
    at div
    at Game (https://localhost:8443/src/pages/Game/Game.tsx:78:29)
    at RenderedRoute (https://localhost:8443/node_modules/.vite/deps/react-router-dom.js?v=70cd6e17:6355:26)
    at Routes (https://localhost:8443/node_modules/.vite/deps/react-router-dom.js?v=70cd6e17:7222:3)
    at Router (https://localhost:8443/node_modules/.vite/deps/react-router-dom.js?v=70cd6e17:7152:13)
    at BrowserRouter (https://localhost:8443/node_modules/.vite/deps/react-router-dom.js?v=70cd6e17:10363:3)
    at App
console.error @ chunk-WUJ5LHKX.js?v=587fe29d:17705Understand this error
4chunk-C7FTFSQ7.js?v=587fe29d:712 THREE.WebGLRenderer: Context Lost.
api/game/8YMF0H/state:1  Failed to load resource: the server responded with a status of 404 (Not Found)Understand this error
api/game/8YMF0H/spectate/leave:1  Failed to load resource: the server responded with a status of 404 (Not Found)Understand this error
chunk-C7FTFSQ7.js?v=587fe29d:712 THREE.WebGLRenderer: Context Lost.

varios errores todavia

tambien quiero que resuelvas el problema de la terminal. que cuando se haga make all, este el visual feliz con el codigo




