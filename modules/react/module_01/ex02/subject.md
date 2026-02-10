# Exercise 02 — useRef

## Quest: The Enchanted Focus & Render Counter

Learn `useRef` — hold values that persist across renders **without** causing
re-renders, and access DOM elements directly.

## Instructions

1. Create a `FocusInput` component:
   - `const inputRef = useRef<HTMLInputElement>(null)`
   - A text input with `ref={inputRef}`
   - A "Focus the Enchanted Input" button
   - When clicked, call `inputRef.current?.focus()` to focus the input
   - Bonus: also select all text with `inputRef.current?.select()`

2. Create a `RenderCounter` component:
   - `const renderCount = useRef(0)`
   - `const [name, setName] = useState('')`
   - Use `useEffect` to increment `renderCount.current` on every render
   - Display the render count — notice it updates **without causing extra renders**
   - Show input for typing a character name

3. Create a `PreviousValue` component:
   - `const [hp, setHp] = useState(100)`
   - `const previousHp = useRef(100)`
   - On each render, save the old HP to `previousHp.current`
   - Display: `"Current HP: 85, Previous HP: 100"`
   - Buttons to change HP

## Key Concepts

```tsx
const myRef = useRef(initialValue);
// myRef.current = mutable value that persists between renders
// Changing myRef.current does NOT cause a re-render

const domRef = useRef<HTMLInputElement>(null);
// domRef.current = the actual DOM element
<input ref={domRef} />
domRef.current?.focus();
```

## Project Reference

The project uses `useRef` for the Three.js canvas and game state:
```tsx
const canvasRef = useRef<HTMLCanvasElement>(null);
```

## Files to Submit

```
ex02/
└── App.tsx
```
