# Exercise 03 — Custom Hooks

## Quest: The usePlayer Hook

Extract reusable stateful logic into a **custom hook** — a powerful pattern
for sharing behavior between components.

## Instructions

1. Create a custom hook `usePlayer` that manages a player's state:
   ```tsx
   function usePlayer(initialName: string, initialClass: string, initialMaxHp: number)
   ```
   Returns an object with:
   - `name`, `classType`, `hp`, `maxHp`, `isAlive`
   - `takeDamage(amount: number)` — reduce HP (min 0), set `isAlive = false` when HP reaches 0
   - `heal(amount: number)` — increase HP (max maxHp), set `isAlive = true` if was dead
   - `rename(newName: string)` — change the name

2. Create a `useToggle` hook:
   - `function useToggle(initial: boolean): [boolean, () => void]`
   - Returns `[value, toggleFn]`

3. Create a `PlayerPanel` component that uses `usePlayer`:
   - Shows name (editable with the `rename` function)
   - HP bar with damage/heal buttons
   - Alive/Dead status
   - Uses `useToggle` for a "Show Stats" panel toggle

4. `App` renders two independent `PlayerPanel` components (each with their own state)

## Key Concepts

```tsx
// Custom hooks are just functions that use other hooks
function useCounter(initial: number) {
  const [count, setCount] = useState(initial);
  const increment = () => setCount(c => c + 1);
  const decrement = () => setCount(c => c - 1);
  return { count, increment, decrement };
}

// Use like any hook
function MyComponent() {
  const { count, increment } = useCounter(0);
}
```

- Custom hooks **must** start with `use`
- They can use `useState`, `useEffect`, `useRef`, or other custom hooks
- Each component using the hook gets its **own independent state**

## Project Reference

The project could benefit from a `useGameState` or `usePlayerData` hook to
manage the complex game state in `Game.tsx`.

## Files to Submit

```
ex03/
└── App.tsx
```
