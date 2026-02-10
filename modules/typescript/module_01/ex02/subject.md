# Exercise 02 — The Sacred Enumeration

## 📜 Quest

In the realm, certain values are **fixed and named** — character classes, spell schools,
equipment slots, game phases. Instead of using raw strings (which can be typo'd),
TypeScript provides **enums**: named sets of constants.

```typescript
enum Direction {
  North,    // 0
  South,    // 1
  East,     // 2
  West,     // 3
}

let facing: Direction = Direction.North;
```

**String enums** give explicit string values:
```typescript
enum SpellSchool {
  Fire = "fire",
  Ice = "ice",
  Lightning = "lightning",
}
```

## 🎯 Objective

Model game constants using enums and use them in typed structures.

## Expected Output
```
=== Character Classes ===
0: Fighter
1: Mage
2: Ranger
3: Rogue
4: Barbarian
=== Spell Schools ===
fire: Fire
ice: Ice
lightning: Lightning
arcane: Arcane
heal: Healing
=== Game Phase ===
Current phase: lobby
Phase is: Waiting for players...
Transitioning to: character_select
Phase is: Choose your hero!
Transitioning to: battle
Phase is: Fight!
Transitioning to: game_over
Phase is: Victory or defeat!
=== Equipment Slots ===
Aldric's Equipment:
  mainHand: Flamebrand
  offHand: Tower Shield
  armor: Dragon Scale Mail
  ring: Ring of Strength
  amulet: empty
=== Enum Reverse Mapping ===
CharacterClass[0] = Fighter
CharacterClass[2] = Ranger
CharacterClass["Fighter"] = 0
```

## 📝 Instructions

1. Create a **numeric enum** `CharacterClass` with: Fighter, Mage, Ranger, Rogue, Barbarian
2. Create a **string enum** `SpellSchool` with: Fire="fire", Ice="ice", Lightning="lightning", Arcane="arcane", Heal="heal"
3. Create a **string enum** `GamePhase` with: Lobby="lobby", CharacterSelect="character_select", Battle="battle", GameOver="game_over"
4. Create a **string enum** `EquipmentSlot` with: MainHand="mainHand", OffHand="offHand", Armor="armor", Ring="ring", Amulet="amulet"
5. Write a function `getPhaseMessage(phase: GamePhase): string` that returns a different message for each phase
6. Create a `Record<EquipmentSlot, string>` for a hero's equipment (use "empty" for empty slots)
7. Demonstrate **reverse mapping** on the numeric enum
8. Print everything as shown

## 💡 Hints

- Numeric enums auto-increment: `Fighter = 0`, `Mage = 1`, etc.
- String enums need **explicit values** for each member
- Numeric enums support **reverse mapping**: `CharacterClass[0]` → `"Fighter"`
- String enums do NOT support reverse mapping
- `Record<K, V>` creates an object type with keys of type K and values of type V
- Use a `switch` statement for `getPhaseMessage`

## 🔗 Project Connection

The project's `shared/types.ts` uses string enums:
```typescript
export enum RolUsuario {
  ADMIN = 'ADMIN',
  JUGADOR = 'JUGADOR',
  INVITADO = 'INVITADO'
}
```

## How to Run
```bash
npx tsx main.ts
```
