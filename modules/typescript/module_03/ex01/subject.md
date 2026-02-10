# Exercise 01 — The Engine of Fate

## 📜 Quest

The heart of any game is its **engine** — the system that manages game state, processes
actions, and enforces rules. In TypeScript, we build this with **generics** so the
engine can work with different game configurations.

The real project's game engine manages:
- Game phase transitions (lobby → character select → battle → game over)
- Player state (HP, MP, position, buffs)
- Turn order and action points
- Combat resolution

You'll build a simplified version that demonstrates the same patterns.

## 🎯 Objective

Build a generic game state manager that tracks state transitions, maintains history,
and enforces type-safe operations.

## Expected Output
```
=== Game State Manager ===
Initial state: lobby
Players: 0, Phase: lobby
[STATE] lobby → waiting (Added player: Aldric)
[STATE] waiting → waiting (Added player: Lyra)
Players: 2, Phase: waiting
[STATE] waiting → ready (All players ready)
[STATE] ready → battle (Battle begins!)
=== Battle State ===
Turn: 1, Active Player: Aldric
[ACTION] Aldric attacks Lyra for 15 damage
  Lyra HP: 20 → 5
[ACTION] Aldric ends turn
Turn: 2, Active Player: Lyra
[ACTION] Lyra casts Fireball on Aldric for 20 damage
  Aldric HP: 30 → 10
[ACTION] Lyra ends turn
Turn: 3, Active Player: Aldric
[ACTION] Aldric attacks Lyra for 15 damage
  Lyra HP: 5 → 0
  Lyra has been defeated!
[STATE] battle → game_over (Aldric wins!)
=== State History ===
1. lobby
2. waiting
3. waiting
4. ready
5. battle
6. battle (Turn 1)
7. battle (Turn 2)
8. battle (Turn 3)
9. game_over
=== Game Summary ===
Winner: Aldric
Total turns: 3
Final HP — Aldric: 10, Lyra: 0
```

## 📝 Instructions

1. Define game state types:
```typescript
type GamePhase = "lobby" | "waiting" | "ready" | "battle" | "game_over";

interface PlayerState {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  isAlive: boolean;
}

interface GameState {
  phase: GamePhase;
  players: PlayerState[];
  currentTurn: number;
  activePlayerIndex: number;
  winner: string | null;
  history: string[];
}
```

2. Create a `GameStateManager` class with:
   - `private state: GameState`
   - `getState(): Readonly<GameState>` — returns immutable snapshot
   - `addPlayer(name: string, maxHp: number): void`
   - `setReady(): void` — transitions to "ready" state
   - `startBattle(): void` — transitions to "battle"
   - `attack(targetIndex: number, damage: number): void` — deal damage
   - `castSpell(targetIndex: number, spellName: string, damage: number): void`
   - `endTurn(): void` — advance to next living player
   - `private transition(newPhase: GamePhase, reason: string): void`
   - `private checkWinCondition(): void`
   - `private addHistory(entry: string): void`
   - `getHistory(): string[]`
   - `getSummary(): string`

3. Run a complete game simulation as shown in the output

## 💡 Hints

- Use `Readonly<GameState>` to prevent external mutation
- Track state history as an array of strings
- Skip dead players when advancing turns
- The win condition: only one player alive
- `activePlayerIndex` cycles through living players

## How to Run
```bash
npx tsx main.ts
```
