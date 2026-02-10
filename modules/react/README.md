# React — Learning Track

## What is React?

**React** is a JavaScript library for building **user interfaces** through reusable
**components**. Instead of writing one giant HTML page, you break your UI into small,
independent pieces — each managing its own rendering logic.

### Core Ideas

| Concept           | Description                                                       |
| ----------------- | ----------------------------------------------------------------- |
| **Components**    | Functions that return JSX (HTML-like syntax). Building blocks of UI |
| **JSX**           | `<div className="hero">` — HTML written inside JavaScript         |
| **Props**         | Data passed from parent to child: `<Player name="Gandalf" />`     |
| **State**         | Internal data that changes over time: `useState(0)`               |
| **Hooks**         | Functions like `useState`, `useEffect` that add features to components |
| **Virtual DOM**   | React updates only what changed, not the entire page               |

---

## Role in the ft_transcendence Project

The **entire frontend** is built with React 18 + TypeScript + Vite:

```
frontend/src/
├── main.tsx              ← Entry: createRoot(container).render(<App />)
├── App.tsx               ← Router: Landing, Home, Game, Stats, Monitor, Web
├── pages/
│   ├── Landing/
│   │   └── Landing.tsx   ← Function component with CSS import
│   ├── home/
│   │   └── Home.tsx      ← Async event handlers, component composition
│   └── Game/
│       ├── Game.tsx      ← Main game scene with react-three-fiber (3D)
│       ├── PanelPlayer.tsx ← Complex props, sub-components, derived state
│       ├── HUD.tsx       ← Conditional rendering, array mapping
│       ├── ActionPanel.tsx
│       └── types.ts      ← TypeScript interfaces for game data
├── components/
│   ├── HealthButton/     ← Reusable button with props (text, variant, onClick)
│   └── LoginButton/      ← Authentication component
└── lib/
    ├── api.ts            ← HTTP fetch functions
    └── socket.ts         ← WebSocket connection
```

### Technologies Used
- **React 18** — Latest with `createRoot` API and `StrictMode`
- **Vite** — Lightning-fast dev server and bundler
- **react-three-fiber** — React renderer for Three.js (3D game scene)
- **react-router-dom** — Client-side routing (`<Routes>`, `<Route>`)
- **TypeScript** — Type-safe components with interfaces

---

## Learning Resources

### Documentation
- [react.dev — Official Tutorial](https://react.dev/learn)
- [react.dev — API Reference](https://react.dev/reference/react)
- [Vite — Getting Started](https://vitejs.dev/guide/)

### Video Tutorials
- [Fireship — React in 100 Seconds](https://www.youtube.com/watch?v=Tn6-PIqc4UM)
- [freeCodeCamp — React Course (YouTube)](https://www.youtube.com/watch?v=bMknfKXIFA8)
- [Jack Herrington — React Advanced Patterns](https://www.youtube.com/@jherr)

---

## Module Overview

| Module      | Topic                  | Exercises |
| ----------- | ---------------------- | --------- |
| `module_00` | Components & JSX       | 4         |
| `module_01` | State & Hooks          | 4         |
| `module_02` | Patterns               | 4         |

Each exercise has:
- `subject.md` — Instructions and expected output
- Starter files (`App.tsx`)
- `solution/` — Complete reference implementation

> **RPG Theme**: All exercises use a medieval fantasy setting. You'll build
> character cards, spell inventories, health bars, and game HUD panels — just
> like the actual ft_transcendence game components!

---

## How to Run Exercises

Each exercise is a standalone `App.tsx`. To run one:

```bash
# 1. Create a temp Vite project (once)
npm create vite@latest react-sandbox -- --template react-ts
cd react-sandbox && npm install

# 2. Copy the exercise file
cp modules/react/module_00/ex00/solution/App.tsx react-sandbox/src/App.tsx

# 3. Run it
cd react-sandbox && npm run dev
```

Or use an online playground like [StackBlitz](https://stackblitz.com/) or
[CodeSandbox](https://codesandbox.io/).
