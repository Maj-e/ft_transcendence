# Exercise 00 — First Component

## Quest: The Hero Banner

Create your first React function component — a hero banner for the 42RPG game.

## Instructions

1. Create a function component called `App` that returns JSX
2. The component should render:
   - A `<div>` with `className="banner"`
   - Inside it: an `<h1>` with `"Welcome to 42RPG"`
   - A `<p>` with `"A medieval battle arena built with React"`
   - A `<button>` with text `"Enter the Arena"`
3. Export `App` as the default export

## Key Concepts

```tsx
// A React component is just a function that returns JSX
function App() {
  return (
    <div>
      <h1>Hello World</h1>
    </div>
  );
}
```

- JSX looks like HTML but it's JavaScript
- Use `className` instead of `class`
- Components must return a **single root element** (or use `<>...</>` fragments)
- Component names must start with a **capital letter**

## Project Reference

From `frontend/src/pages/Landing/Landing.tsx`:
```tsx
export default function Landing() {
  return (
    <div className="landing-container">
      <div className="landing-content">
        <h1>42RPG</h1>
        <p className="subtitle">ft_transcendence</p>
      </div>
    </div>
  );
}
```

## Expected Output

When rendered in a browser:
```
Welcome to 42RPG
A medieval battle arena built with React
[Enter the Arena]
```

## Files to Submit

```
ex00/
└── App.tsx
```
