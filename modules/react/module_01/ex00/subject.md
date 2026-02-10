# Exercise 00 — useState

## Quest: The HP Counter & Shield Toggle

Learn `useState` — React's way to let components remember and update data.

## Instructions

1. Create a `HealthCounter` component with:
   - `const [hp, setHp] = useState(100)` — current HP (starts at 100)
   - `const [maxHp] = useState(100)` — max HP
   - A "Take Damage (-10)" button that decreases HP by 10 (minimum 0)
   - A "Heal (+15)" button that increases HP by 15 (max 100)
   - An HP bar that visually shows `hp/maxHp`
   - Show current HP as text: `"HP: 85 / 100"`

2. Create a `ShieldToggle` component with:
   - `const [shieldActive, setShieldActive] = useState(false)`
   - A button that toggles the shield on/off
   - When ON: show "🛡️ Shield Active" (green)
   - When OFF: show "Shield Down" (red)

3. `App` renders both components

## Key Concepts

```tsx
import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);     // [value, setter] = useState(initial)
  return <button onClick={() => setCount(count + 1)}>Count: {count}</button>;
}
```

- `useState` returns `[currentValue, setterFunction]`
- Calling the setter **re-renders** the component with the new value
- State is **private** to each component instance
- Never mutate state directly; always use the setter

## Project Reference

`PanelPlayer.tsx` uses `useState` for tooltip visibility:
```tsx
const [show, setShow] = React.useState(false);
```

The HP bar in `PanelPlayer.tsx` calculates percentage from `current` and `max`:
```tsx
const pct = Math.max(0, Math.min(1, current / max));
```

## Files to Submit

```
ex00/
└── App.tsx
```
