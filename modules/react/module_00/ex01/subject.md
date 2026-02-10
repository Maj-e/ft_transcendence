# Exercise 01 — Props

## Quest: The Character Card

Learn to pass data between components using **props** — create a reusable
character card component.

## Instructions

1. Create an interface `CharacterProps` with:
   - `name: string`
   - `classType: string`
   - `icon: string`
   - `hp: number`
   - `maxHp: number`
2. Create a `CharacterCard` component that accepts `CharacterProps` and displays:
   - The icon (large text)
   - The name (bold, gold color)
   - The class type
   - An HP bar (a `<div>` showing `hp / maxHp`)
3. Create an `App` component that renders **3 different `CharacterCard` components** with
   different props:
   - `"Thorin"`, Fighter, ⚔️, 45/45
   - `"Merlin"`, Mage, 🔮, 30/35
   - `"Shadow"`, Rogue, 🗡️, 20/32

## Key Concepts

```tsx
// Props are passed like HTML attributes
<CharacterCard name="Thorin" classType="Fighter" icon="⚔️" hp={45} maxHp={45} />

// Received via function parameter
function CharacterCard({ name, classType, icon, hp, maxHp }: CharacterProps) {
  return <div>{name} - {hp}/{maxHp}</div>;
}
```

## Project Reference

From `frontend/src/pages/Game/PanelPlayer.tsx`:
```tsx
interface PanelPlayerProps {
  player: GamePlayer | null;  // props with TypeScript interface
}

export default function PanelPlayer({ player }: PanelPlayerProps) {
  // Destructure props
}
```

The project's `HealthButton` also uses props: `text`, `variant`, `onClick`.

## Expected Output

Three styled character cards displayed side by side, each showing a different character.

## Files to Submit

```
ex01/
└── App.tsx
```
