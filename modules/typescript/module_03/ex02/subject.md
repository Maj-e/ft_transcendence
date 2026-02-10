# Exercise 02 — The Herald's Call

## 📜 Quest

In the real project, the frontend and backend communicate through **WebSocket events**.
When a player moves, an event fires. When someone attacks, another event fires.
The server listens for these events and broadcasts updates to all clients.

This **event-driven architecture** uses the **Event Emitter** pattern — and in
TypeScript, we can make it **fully type-safe**. No more guessing what data an event
carries.

```typescript
// Without types — what data does "playerMoved" carry? Who knows!
emitter.on("playerMoved", (data) => { /* data is 'any' 😱 */ });

// With types — the compiler knows EXACTLY what each event carries
emitter.on("playerMoved", (data) => {
  // data is { playerId: string; position: Position } ✅
});
```

## 🎯 Objective

Build a fully type-safe event emitter using TypeScript generics and mapped types.

## Expected Output
```
=== Type-Safe Event Emitter ===
Registering event handlers...
[playerJoined] Aldric joined the game!
[playerJoined] Lyra joined the game!
[playerMoved] Aldric moved to (5, 3) facing north
[playerAttacked] Aldric attacks Lyra for 15 physical damage
[spellCast] Lyra casts Fireball at (5, 3) for 20 damage
[playerDamaged] Lyra took 15 damage (HP: 20 → 5)
[playerDamaged] Aldric took 20 damage (HP: 30 → 10)
[playerDefeated] Lyra has been defeated by Aldric!
[turnChanged] Turn 2 → 3, Active: Aldric
[gameOver] Game over! Winner: Aldric
=== Event Count ===
Total events fired: 10
playerJoined: 2
playerMoved: 1
playerAttacked: 1
spellCast: 1
playerDamaged: 2
playerDefeated: 1
turnChanged: 1
gameOver: 1
=== Removing Listeners ===
Removed playerJoined listener
[playerJoined] — no listeners (removed)
=== Once Listeners ===
[ONCE] First blood! Aldric draws first blood against Lyra
(Second attack — once listener already removed, no output)
```

## 📝 Instructions

1. Define an **event map** interface that describes ALL events and their payloads:
```typescript
interface GameEvents {
  playerJoined: { playerId: string; name: string };
  playerMoved: { playerId: string; name: string; x: number; y: number; facing: string };
  playerAttacked: { attackerId: string; attacker: string; targetId: string; target: string; damage: number; damageType: string };
  spellCast: { casterId: string; caster: string; spell: string; targetX: number; targetY: number; damage: number };
  playerDamaged: { playerId: string; name: string; damage: number; oldHp: number; newHp: number };
  playerDefeated: { playerId: string; name: string; killedBy: string };
  turnChanged: { oldTurn: number; newTurn: number; activePlayer: string };
  gameOver: { winner: string };
}
```

2. Create a generic `TypedEventEmitter<T>` class where T is the event map:
   - `on<K extends keyof T>(event: K, handler: (data: T[K]) => void): void`
   - `once<K extends keyof T>(event: K, handler: (data: T[K]) => void): void`
   - `off<K extends keyof T>(event: K, handler: (data: T[K]) => void): void`
   - `emit<K extends keyof T>(event: K, data: T[K]): void`
   - `listenerCount<K extends keyof T>(event: K): number`

3. Use the emitter to simulate a game session with all event types

## 💡 Hints

- The key insight: `K extends keyof T` constrains K to valid event names
- `T[K]` is the payload type for event K — TypeScript resolves this automatically
- Store handlers as `Map<keyof T, Array<{ handler: Function; once: boolean }>>`
- For `once`: set a flag, and remove after first invocation
- `off` removes a specific handler by reference (use `===` comparison)

## 🔗 Project Connection

The real project uses Socket.IO for WebSocket events. The patterns are identical:
```typescript
socket.on("game:playerMoved", (data: PlayerMovedData) => { ... });
socket.emit("game:attack", { targetId, damage });
```
Your `TypedEventEmitter` is the same concept, fully typed.

## How to Run
```bash
npx tsx main.ts
```
