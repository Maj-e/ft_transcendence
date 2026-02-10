# Exercise 03 — Build a Game HUD Panel

## Quest: The PanelPlayer Replica

Build a **PanelPlayer** component inspired by the actual
`frontend/src/pages/Game/PanelPlayer.tsx` — the RPG stats panel that displays
a character's full information.

## Instructions

Build a complete `PanelPlayer` component with these sections:

1. **Header**: Character icon (emoji), name (gold), class label (colored)
2. **HP Bar**: Green/yellow/red based on percentage, animated width, `"HP: 45/50"` text
3. **MP Bar**: Blue gradient bar, `"MP: 20/25"` text
4. **AP Pips**: Circular dots — filled gold when available, empty gray when spent
5. **Base Stats**: Two-column layout showing STR, DEX, CON, INT, WIS values
6. **Derived Stats**: Armor Class, Movement, Initiative (computed from base stats)
7. **Equipment**: Current weapon name and type

### Data Structure

```tsx
interface Player {
  name: string;
  classType: 'fighter' | 'ranger' | 'mage' | 'rogue' | 'barbarian';
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  ap: number;
  maxAp: number;
  stats: { str: number; dex: number; con: number; int: number; wis: number };
  weapon: { name: string; type: string };
}
```

### Sub-components to create:
- `HPBar` — Horizontal bar with color based on percentage
- `MPBar` — Blue gradient bar
- `APPips` — Row of circular dots
- `StatRow` — Label-value pair with flex layout
- `PanelPlayer` — Main panel composing all sub-components

## Project Reference

Study the actual `PanelPlayer.tsx` — it uses:
- Inline CSS objects (no CSS files)
- `THEME` constants for colors
- Sub-components: `HPBar`, `MPBar`, `APPips`, `StatRow`
- Computed derived stats from base stats
- Conditional styling (HP color changes with %)

```tsx
// From PanelPlayer.tsx
function HPBar({ current, max }: { current: number; max: number }) {
  const pct = Math.max(0, Math.min(1, current / max));
  const color = pct > 0.5 ? THEME.hpGreen : pct > 0.25 ? THEME.hpYellow : THEME.hpRed;
  // ...
}
```

## Expected Output

A complete dark-themed RPG stats panel, similar to what appears on the left side
of the game screen in ft_transcendence.

## Files to Submit

```
ex03/
└── App.tsx
```
