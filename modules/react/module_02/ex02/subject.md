# Exercise 02 — useCallback & useMemo

## Quest: The Optimized War Room

Learn **performance optimization** hooks: `useCallback` for stable function
references and `useMemo` for expensive computations.

## Instructions

1. Create a `PlayerList` component:
   - Receives `players` array and `onSelectPlayer` callback
   - Each player row has a "Select" button
   - Wrap with `React.memo` to prevent unnecessary re-renders
   - Add `console.log('PlayerList rendered')` to track renders

2. Create a `DamageCalculator` component:
   - Computes total damage from an array of attack values
   - Use `useMemo` to memoize the calculation:
     ```tsx
     const totalDamage = useMemo(() => {
       console.log('Computing total damage...');
       return attacks.reduce((sum, atk) => sum + atk.damage, 0);
     }, [attacks]);
     ```
   - Also compute average, min, and max damage with `useMemo`

3. Create `App` (parent) that:
   - Uses `useCallback` for `handleSelectPlayer` to keep stable reference:
     ```tsx
     const handleSelectPlayer = useCallback((id: number) => {
       setSelectedId(id);
     }, []);
     ```
   - Has a counter that updates frequently (to trigger parent re-renders)
   - Observe that `PlayerList` does NOT re-render when counter changes
     (thanks to `useCallback` + `React.memo`)

## Key Concepts

```tsx
// useCallback: memoize a function
const handleClick = useCallback(() => {
  // this function reference stays the same between renders
}, [dependencies]);

// useMemo: memoize a computed value
const expensiveResult = useMemo(() => {
  return heavyComputation(data);
}, [data]);

// React.memo: skip re-rendering if props didn't change
const MyComponent = React.memo(function MyComponent({ data }) { ... });
```

## Project Reference

In a complex game like ft_transcendence, `useCallback` prevents unnecessary
re-renders when passing handlers to `PanelPlayer`, `ActionBar`, and `HUD`.

## Files to Submit

```
ex02/
└── App.tsx
```
