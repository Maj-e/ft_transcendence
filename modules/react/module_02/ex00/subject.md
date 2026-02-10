# Exercise 00 — Event Handling

## Quest: The Combat Control Panel

Master React event handling — `onClick`, `onChange`, `onSubmit` — to build
interactive UI for the battle arena.

## Instructions

1. Create an `AttackPanel` component:
   - A list of 3 attack buttons: "Melee Strike", "Ranged Shot", "Magic Blast"
   - Each button calls an `onClick` handler that adds a **combat log entry**
   - Log entries stored in `useState<string[]>([])`
   - Display the log as a scrollable list (most recent first)

2. Create a `ChatForm` component:
   - A `<form>` with a text input and submit button
   - `onSubmit` handler that:
     - Calls `e.preventDefault()` (prevent page reload)
     - Adds the message to a messages list
     - Clears the input
   - Display sent messages below the form

3. Create a `RangeSlider` component:
   - `<input type="range">` with `onChange` handler
   - Min 0, max 100, represents "attack power"
   - Shows the current value in real-time
   - Changes color based on value (low=red, mid=yellow, high=green)

## Key Concepts

```tsx
// Event handler with parameter
<button onClick={() => handleAttack('melee')}>Melee</button>

// Form submission
const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  // process form data
};

// Input change
<input onChange={(e) => setValue(e.target.value)} />
```

## Project Reference

From `HUD.tsx` — `ActionBar` receives click handlers as props:
```tsx
<HUDButton label="End Turn" onClick={onEndTurn} color={THEME.gold} />
<HUDButton label="New Game" onClick={onRestart} color={THEME.gold} />
```

## Files to Submit

```
ex00/
└── App.tsx
```
