# Module 02 — Patterns

## Objective

Learn essential React **patterns** used in real applications: event handling,
state lifting, performance optimization, and building complex UI components.

## Project Context

The ft_transcendence game uses all these patterns:

```tsx
// Event handling — ActionBar buttons
<HUDButton label="End Turn" onClick={onEndTurn} color={THEME.gold} />

// Lifting state — Game.tsx owns state, passes to child panels
<PanelPlayer player={selectedPlayer} />
<ActionBar isPlayerTurn={isPlayerTurn} onEndTurn={handleEndTurn} />

// Performance — PanelPlayer re-renders only when player data changes
// useCallback for stable event handlers passed to children
```

## Key Concepts

- **Event Handling** — `onClick`, `onChange`, `onSubmit` with handler functions
- **Lifting State Up** — Move shared state to the nearest common ancestor
- **`useCallback`** — Memoize functions to prevent unnecessary child re-renders
- **`useMemo`** — Memoize expensive computed values
- **Component Composition** — Build complex UIs from small, focused components

## Exercises

| Exercise | Topic               | Project Reference                          |
| -------- | ------------------- | ------------------------------------------ |
| `ex00`   | Event Handling       | Click attacks, form inputs                 |
| `ex01`   | Lifting State Up     | Parent-child communication pattern         |
| `ex02`   | useCallback & useMemo | Performance optimization                 |
| `ex03`   | Game HUD Panel       | Build a `PanelPlayer` like the project     |
