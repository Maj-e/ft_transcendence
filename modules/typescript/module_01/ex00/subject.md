# Exercise 00 — The Immutable Artifact

## 📜 Quest

Some properties should **never change** once set — a hero's race, a weapon's base
type, or a quest's ID. TypeScript's `readonly` modifier enforces this at compile time.

Other properties might not always exist — a hero might not have a nickname, or a
weapon might not have a special enchantment. That's what `?` (optional) is for.

```typescript
interface Artifact {
  readonly id: number;       // Can never be reassigned
  readonly name: string;     // Immutable after creation
  enchantment?: string;      // May or may not exist
  charges?: number;          // Optional
}
```

## 🎯 Objective

Create game entities with readonly and optional properties. Demonstrate that readonly
prevents reassignment at compile time.

## Expected Output
```
=== Artifact Registry ===
[001] Excalibur — Legendary Sword
  Enchantment: Holy Fire
  Charges: unlimited
[002] Staff of Wisdom — Ancient Staff
  Enchantment: Arcane Insight
  Charges: 10
[003] Iron Shield — Common Shield
  Enchantment: none
  Charges: unlimited
=== Hero Profile ===
Aldric [HUMAN-001]
Title: Dragon Slayer
Nickname: The Brave
Guild: Order of the Silver Dawn
=== Hero Profile ===
Lyra [ELF-042]
Title: Archmage
Nickname: none
Guild: none
=== Readonly Test ===
Cannot modify artifact.name — readonly property!
Cannot modify hero.id — readonly property!
```

## 📝 Instructions

1. Define interface `Artifact` with:
   - `readonly id: number`
   - `readonly name: string`
   - `readonly category: string`
   - `enchantment?: string` (optional)
   - `charges?: number` (optional)

2. Define interface `HeroProfile` with:
   - `readonly id: string`
   - `readonly name: string`
   - `title: string`
   - `nickname?: string` (optional)
   - `guild?: string` (optional)

3. Create an array of 3 artifacts and 2 hero profiles
4. Print each, showing "none" or "unlimited" when optional fields are missing
5. Demonstrate readonly by trying to reassign (in a comment) and printing the message

## 💡 Hints

- Check optional properties: `artifact.enchantment ?? "none"` (nullish coalescing)
- Or use: `artifact.enchantment ? artifact.enchantment : "none"`
- `readonly` only prevents **reassignment**, not mutation of nested objects
- Format the id with padding: `String(id).padStart(3, "0")` for `001`

## How to Run
```bash
npx tsx main.ts
```
