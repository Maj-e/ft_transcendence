# Exercise 01 — useEffect

## Quest: The Auto-Save & Battle Timer

Learn `useEffect` — run code **after** a component renders, and how to
**clean up** when a component unmounts.

## Instructions

1. Create a `BattleTimer` component:
   - `const [seconds, setSeconds] = useState(0)`
   - `const [isRunning, setIsRunning] = useState(false)`
   - Use `useEffect` with `setInterval` to increment seconds every 1000ms
     **only when** `isRunning` is `true`
   - Return a **cleanup function** that calls `clearInterval`
   - Show the timer as `"Battle Time: 0:42"` format
   - Toggle button: "Start Timer" / "Pause Timer"
   - "Reset" button to set seconds back to 0

2. Create an `AutoSave` component:
   - `const [text, setText] = useState('')`
   - `const [saveStatus, setSaveStatus] = useState('Unsaved')`
   - Use `useEffect` to "auto-save" (set status to "Saving...") 1 second after
     `text` changes (debounce pattern)
   - After "saving", set status to `"Saved ✓"` after 500ms
   - Clean up the timeout on unmount or when text changes again
   - Show a `<textarea>` and the save status

## Key Concepts

```tsx
useEffect(() => {
  // Runs after every render (or when deps change)
  const id = setInterval(() => { ... }, 1000);

  return () => {
    // Cleanup: runs before next effect or on unmount
    clearInterval(id);
  };
}, [dependency]); // Only re-run when dependency changes
```

- **Empty deps `[]`** → runs once on mount, cleanup on unmount
- **With deps `[x]`** → runs when `x` changes
- **No deps** → runs after every render (rarely wanted)

## Project Reference

The project uses `useEffect` for WebSocket connections:
```tsx
useEffect(() => {
  const socket = io("ws://localhost:3000");
  return () => { socket.disconnect(); }; // Cleanup!
}, []);
```

## Files to Submit

```
ex01/
└── App.tsx
```
