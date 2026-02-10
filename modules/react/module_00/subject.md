# Module 00 — Components & JSX

## Objective

Learn the foundation of React: **function components** and **JSX** syntax. By the end
of this module you will be able to create components, pass data with props, render
lists, and conditionally show/hide elements.

## Project Context

Every UI element in ft_transcendence is a React component:

```tsx
// frontend/src/pages/Landing/Landing.tsx
export default function Landing() {
  return (
    <div className="landing-container">
      <div className="landing-content">
        <h1>42RPG</h1>
        <p className="subtitle">ft_transcendence</p>
        <div className="action-buttons">
          <LoginButton />          {/* ← Component composition */}
        </div>
      </div>
    </div>
  );
}
```

Notice: a component is just a **function that returns JSX** (HTML-like syntax).

## Key Concepts

- **Function Component** — A JavaScript function that returns JSX
- **JSX** — HTML inside JavaScript. Uses `className` instead of `class`
- **Props** — Read-only data passed from parent to child
- **Keys** — Unique identifiers when rendering lists with `.map()`
- **Conditional Rendering** — Show/hide elements with `&&`, ternary, or early return

## Exercises

| Exercise | Topic                    | Project Reference                          |
| -------- | ------------------------ | ------------------------------------------ |
| `ex00`   | First Component          | `Landing.tsx` — simple function + JSX      |
| `ex01`   | Props                    | `HealthButton` — `text`, `variant`, `onClick` props |
| `ex02`   | Lists & Keys             | `HUD.tsx` — maps `players` array to UI     |
| `ex03`   | Conditional Rendering    | `HUD.tsx` — shows different text based on game state |
