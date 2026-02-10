# Module 01 — State & Hooks

## Objective

Learn React's **hooks** system — the mechanism that gives function components
the ability to hold state, run side effects, and interact with the DOM.

## Project Context

The ft_transcendence game frontend uses hooks extensively:

```tsx
// From PanelPlayer.tsx — useState for tooltip visibility
const [show, setShow] = React.useState(false);

// From Game.tsx — useEffect for WebSocket connection
useEffect(() => {
  const socket = io("ws://localhost:3000");
  return () => { socket.disconnect(); }; // cleanup
}, []);

// From Game.tsx — useRef for canvas/Three.js scene
const canvasRef = useRef<HTMLCanvasElement>(null);
```

## Key Concepts

- **`useState`** — Declare reactive state: `const [count, setCount] = useState(0)`
- **`useEffect`** — Run code after render (fetch, subscribe, timers). Return a cleanup function.
- **`useRef`** — Hold a mutable value that persists across renders without triggering re-render
- **Custom Hooks** — Extract reusable stateful logic into `useXxx()` functions

## Exercises

| Exercise | Topic          | Project Reference                              |
| -------- | -------------- | ---------------------------------------------- |
| `ex00`   | useState       | HP counter, toggle shield                      |
| `ex01`   | useEffect      | Auto-save, timer cleanup                       |
| `ex02`   | useRef         | DOM focus, render counter                      |
| `ex03`   | Custom Hooks   | `usePlayer` hook for character management      |
