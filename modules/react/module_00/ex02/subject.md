# Exercise 02 — Lists & Keys

## Quest: The Spell Book

Render a list of spells dynamically using `.map()` and understand why React
needs unique `key` props.

## Instructions

1. Define a `Spell` interface: `{ id: string; name: string; type: string; damage: number; mpCost: number }`
2. Create a `spells` array with at least 5 spells:
   - `"Fireball"` (damage, 40 dmg, 15 MP)
   - `"Ice Shield"` (buff, 0 dmg, 10 MP)
   - `"Lightning Bolt"` (damage, 35 dmg, 12 MP)
   - `"Heal"` (heal, 0 dmg, 20 MP)
   - `"Shadow Strike"` (damage, 50 dmg, 25 MP)
3. Create a `SpellCard` component that receives spell data via props
4. Create `App` that:
   - Maps over the `spells` array
   - Renders a `SpellCard` for each spell
   - Uses `spell.id` as the `key` prop

## Key Concepts

```tsx
// .map() transforms an array into JSX elements
const items = data.map(item => (
  <SpellCard key={item.id} spell={item} />
));
```

- `key` must be a **unique, stable identifier** (use `id`, not array index)
- Without `key`, React can't efficiently update lists
- `key` is NOT passed as a prop to the component

## Project Reference

`HUD.tsx` maps over players to render player cards:
```tsx
{Array.from({ length: humanPlayer.defaultActionPoints }, (_, i) => (
  <div key={i} style={{ width: 14, height: 14, borderRadius: '50%', ... }} />
))}
```

The game's `data/spells.json` defines real spells with similar structure.

## Expected Output

A list of 5 spell cards, each showing the spell name, type, damage, and MP cost.

## Files to Submit

```
ex02/
└── App.tsx
```
