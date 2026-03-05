# Backend Missing Features

This document lists features and systems that are **not yet implemented** in the backend game-service but are referenced in the game-logic library or expected by the frontend. **No backend code was modified.**

---

## 1. WebSocket Support in Game-Service

**Status**: Not implemented  
**Impact**: HIGH  

The `game-service` is currently REST-only (`GET /api/game/state`, `POST /api/game/join`, `POST /api/game/action`). There is no WebSocket gateway or event broadcasting.

The API Gateway (`gateway/`) already has WebSocket proxy support configured, but the game-service has no WebSocket handler to receive those connections.

**What's needed**:
- A WebSocket gateway in the NestJS game-service (e.g., `@WebSocketGateway()`)
- Event broadcasting for: `gameStateUpdated`, `playerJoined`, `playerLeft`, `turnChanged`, `actionResolved`
- Client can subscribe to game events instead of polling

**Frontend workaround**: REST polling every 1.5 seconds via `useMultiplayer.ts` hook.

---

## 2. Room / Lobby System

**Status**: Not implemented  
**Impact**: HIGH  

The game-service has a **single shared `TurnManager` instance**. All players join the same game. There is no concept of rooms, lobbies, or multiple concurrent game instances.

**What's needed**:
- A `RoomManager` that creates/destroys `TurnManager` instances per room
- Room CRUD endpoints: `POST /api/game/room/create`, `POST /api/game/room/join/:roomId`, `GET /api/game/room/:roomId/state`
- Room lifecycle (waiting → playing → finished → cleanup)
- Max players per room validation

**Frontend workaround**: `LobbyScreen.tsx` UI is built but relies on a single game instance. Multiple concurrent games are not possible.

---

## 3. Spell Casting Wiring in TurnManager

**Status**: Partially implemented  
**Impact**: MEDIUM  

The `castSpell.js` system in `game-logic` is fully implemented with:
- AP/MP cost validation
- Target type resolution (self/enemy/ally/area)
- Damage, healing, buff, debuff, teleport, summon effects
- Cooldown tracking

However, in `TurnManager.resolveAction()`, the `'castSpell'` case is present but may not be fully wired to the REST endpoint. The game-service `GameService.performAction()` passes actions through, but spell resolution hasn't been tested end-to-end.

**What's needed**:
- Verify `castSpell` action flows correctly through `performAction → TurnManager → castSpell.js`
- Ensure cooldowns are correctly tracked per player
- Add spell action validation in the REST layer

---

## 4. Cooldown Tick System

**Status**: Not called  
**Impact**: MEDIUM  

`cooldownTick.js` exists in `game-logic/srcs/systems/` and reduces all spell cooldowns by 1 each turn. However, it's unclear if `TurnManager.nextTurn()` actually calls `cooldownTick()` on each player.

**What's needed**:
- Call `cooldownTick(player)` at the start or end of each turn in `TurnManager.nextTurn()`

---

## 5. Buff Tick System

**Status**: Not called  
**Impact**: MEDIUM  

`buffTick.js` exists and handles:
- Duration decrement for active buffs
- Buff expiration and stat recomputation
- Periodic damage/heal effects

But like cooldowns, it's unclear if `nextTurn()` calls `buffTick()`.

**What's needed**:
- Call `buffTick(player)` during turn transitions in `TurnManager`

---

## 6. Stat Recomputation Automation

**Status**: Manual only  
**Impact**: LOW  

`recomputeStats.js` exists to recalculate derived stats (AC, movement, attack bonuses) after buff/debuff changes. It should be called automatically whenever buffs change, but currently must be called manually.

**What's needed**:
- Auto-call `recomputeStats(player)` after `buffTick`, `castSpell` (buff effects), and equipment changes

---

## 7. Initiative Roll During Join

**Status**: Not implemented  
**Impact**: LOW  

The game-logic has `initiativeRoll.js` that rolls d20 + initiative bonus to determine turn order. However, `TurnManager` appears to use join order for turn sequence rather than rolling initiative.

**What's needed**:
- Roll initiative for each player during game start
- Sort turn order by initiative roll results
- Optionally re-roll at the start of each round

---

## 8. Multiple AI Opponents Configuration

**Status**: Limited  
**Impact**: LOW  

The backend `GameService.onModuleInit()` spawns a fixed set of enemies. There's no endpoint to configure the number or types of AI opponents.

**What's needed**:
- Endpoint or room configuration for AI count/difficulty
- AI class selection variety

---

## 9. Talent System Activation

**Status**: Data only  
**Impact**: LOW  

`talents.json` has 15 talents with passive/active triggers, but the activation system in `activateTalent.js` may not be wired into the turn/action flow.

**What's needed**:
- Wire passive talents to trigger on relevant events (on_attack, on_hit, on_kill, etc.)
- Active talent usage as an action type in `TurnManager`

---

## 10. Death and Respawn

**Status**: Partial  
**Impact**: LOW  

Players have `alive` flag but there's no respawn system. Once dead, a player stays dead until game resets.

**What's needed** (if desired):
- Respawn timer or next-round respawn
- Death penalty (XP loss, stat debuff, etc.)

---

## Summary Priority

| # | Feature | Priority | Effort |
|---|---------|----------|--------|
| 1 | WebSocket in game-service | HIGH | Medium |
| 2 | Room/Lobby system | HIGH | High |
| 3 | Spell casting wiring | MEDIUM | Low |
| 4 | Cooldown tick | MEDIUM | Low |
| 5 | Buff tick | MEDIUM | Low |
| 6 | Stat recomputation | LOW | Low |
| 7 | Initiative roll | LOW | Low |
| 8 | AI configuration | LOW | Medium |
| 9 | Talent activation | LOW | Medium |
| 10 | Death/Respawn | LOW | Medium |
