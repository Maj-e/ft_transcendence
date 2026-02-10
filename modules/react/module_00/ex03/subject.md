# Exercise 03 — Conditional Rendering

## Quest: The Battle Status

Show different UI elements based on conditions — just like the game HUD
displays different messages depending on the game state.

## Instructions

1. Define a `GameState` type: `'waiting' | 'playing' | 'victory' | 'defeat'`
2. Define a `Player` interface: `{ name: string; hp: number; maxHp: number; isAlive: boolean }`
3. Create a `StatusBanner` component that accepts `{ state: GameState; playerName: string }`:
   - `'waiting'`: Show "⏳ Waiting for players..."
   - `'playing'`: Show "⚔️ {playerName}'s Turn"
   - `'victory'`: Show "🏆 Victory! {playerName} wins!"
   - `'defeat'`: Show "💀 Defeat... {playerName} has fallen"
4. Create a `PlayerStatus` component that accepts `Player`:
   - If `isAlive` is `false`, show "💀 {name} — Fallen" with strikethrough text
   - If `hp < maxHp * 0.25`, show the name in red (critical)
   - If `hp >= maxHp * 0.25`, show the name in green (healthy)
   - Show "🛡️ Full Health!" only when `hp === maxHp`
5. Create `App` that renders `StatusBanner` and 3 `PlayerStatus` components
   with different states

## Key Concepts

```tsx
// Ternary operator
{isAlive ? <span>Alive</span> : <span>Dead</span>}

// Logical AND (show only if true)
{hp === maxHp && <span>Full Health!</span>}

// Early return
if (!player) return null;
```

## Project Reference

From `HUD.tsx`:
```tsx
if (isGameOver) {
  text = winner && !winner.isAI ? '🏆 Victory!' : '💀 Defeat...';
} else if (currentPlayer) {
  text = isPlayerTurn ? `Turn ${turnNumber} — Your Turn` : `${currentPlayer.name}'s Turn`;
}
```

## Files to Submit

```
ex03/
└── App.tsx
```
