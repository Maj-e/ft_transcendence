# Exercise 01 — Lifting State Up

## Quest: The Guild Party Manager

Learn the pattern of **lifting state up** — moving shared state to the
nearest common ancestor so multiple children can read and modify it.

## Instructions

1. Create a `GuildManager` (parent) component that holds:
   - `const [gold, setGold] = useState(100)` — shared guild gold
   - `const [members, setMembers] = useState<string[]>(['Thorin', 'Merlin'])`

2. Create a `GoldDisplay` (child) component:
   - Receives `gold` as a prop
   - Shows current gold amount

3. Create a `Shop` (child) component:
   - Receives `gold` and `onPurchase: (cost: number, item: string) => void` as props
   - Shows 3 items with prices: Potion (10g), Sword (30g), Shield (25g)
   - "Buy" button calls `onPurchase` — parent decides if there's enough gold
   - Disable "Buy" button when insufficient gold

4. Create a `MemberList` (child) component:
   - Receives `members` and `onAddMember: (name: string) => void` and `onRemove: (name: string) => void`
   - Shows the member list
   - Input + button to add a new member
   - "Remove" button next to each member

5. `GuildManager` passes state and callbacks down as props

## Key Concepts

```
GuildManager (holds state: gold, members)
├── GoldDisplay (reads gold)
├── Shop (reads gold, calls onPurchase)
└── MemberList (reads members, calls onAdd/onRemove)
```

- State lives in the **nearest common ancestor**
- Children communicate with parent via **callback props**
- Data flows **down** (props), events flow **up** (callbacks)

## Project Reference

In ft_transcendence, `Game.tsx` holds all game state and passes it to:
```tsx
<PanelPlayer player={selectedPlayer} />
<ActionBar isPlayerTurn={...} onEndTurn={handleEndTurn} onRestart={handleRestart} />
```

## Files to Submit

```
ex01/
└── App.tsx
```
