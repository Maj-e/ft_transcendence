# Exercise 02 — The Ancient Blueprints

## 📜 Quest

An **abstract class** is a blueprint — it defines what a class MUST have, but can't
be created directly. Like the concept of "Weapon" — you can't hold a generic "weapon",
but you CAN hold a Sword, Bow, or Staff. Each follows the weapon blueprint.

```typescript
abstract class Weapon {
  abstract attack(): string;     // Subclasses MUST implement this
  
  describe(): string {           // Shared functionality
    return `This is a ${this.name}`;
  }
}

class Sword extends Weapon {
  attack(): string {             // REQUIRED implementation
    return "Slash!";
  }
}

// const w = new Weapon();       // ❌ Cannot create an abstract class
const s = new Sword();           // ✅ This works
```

## 🎯 Objective

Build a character class hierarchy using abstract classes and polymorphism.

## Expected Output
```
=== Character Roster ===
[Fighter] Aldric — HP: 120, MP: 20, ATK: 18, DEF: 15
  Special: Power Strike → Deals 36 damage! (Cost: 5 MP)
  Battle Cry: "For honor and glory!"
[Mage] Lyra — HP: 70, MP: 120, ATK: 8, DEF: 6
  Special: Arcane Blast → Deals 40 magic damage! (Cost: 15 MP)
  Battle Cry: "By the arcane arts!"
[Ranger] Theron — HP: 90, MP: 50, ATK: 14, DEF: 10
  Special: Rain of Arrows → Deals 42 damage to all enemies! (Cost: 10 MP)
  Battle Cry: "Nature guides my aim!"
[Rogue] Shadow — HP: 80, MP: 40, ATK: 16, DEF: 8
  Special: Backstab → Deals 48 critical damage! (Cost: 8 MP)
  Battle Cry: "You won't see me coming!"
=== Combat Round ===
Aldric attacks Goblin for 18 physical damage
Lyra attacks Goblin for 8 magic damage
Theron attacks Goblin for 14 physical damage
Shadow attacks Goblin for 16 physical damage
=== Special Abilities ===
Aldric → Power Strike → Deals 36 damage! (Cost: 5 MP)
Lyra → Arcane Blast → Deals 40 magic damage! (Cost: 15 MP)
Theron → Rain of Arrows → Deals 42 damage to all enemies! (Cost: 10 MP)
Shadow → Backstab → Deals 48 critical damage! (Cost: 8 MP)
=== Polymorphism ===
Party battle cries:
  "For honor and glory!"
  "By the arcane arts!"
  "Nature guides my aim!"
  "You won't see me coming!"
```

## 📝 Instructions

1. Create an **abstract class** `GameCharacter` with:
   - Protected properties: `hp`, `mp`, `atk`, `def`
   - Constructor takes: `public name: string`, `public className: string`, hp, mp, atk, def
   - **Abstract method**: `specialAbility(): string`
   - **Abstract method**: `getBattleCry(): string`
   - **Concrete method**: `basicAttack(target: string): string` → uses atk
   - **Concrete method**: `describe(): string` → formatted status line

2. Create **concrete subclasses**:
   - `Fighter` (hp:120, mp:20, atk:18, def:15) — special: "Power Strike" (double atk damage, 5 MP)
   - `Mage` (hp:70, mp:120, atk:8, def:6) — special: "Arcane Blast" (40 magic damage, 15 MP)
   - `Ranger` (hp:90, mp:50, atk:14, def:10) — special: "Rain of Arrows" (triple atk damage, 10 MP)
   - `Rogue` (hp:80, mp:40, atk:16, def:8) — special: "Backstab" (triple atk damage, 8 MP)

3. Create an array of `GameCharacter[]` and use **polymorphism** — call the same methods
   on different subclasses

## 💡 Hints

- `abstract class` and `abstract method()` — no body for abstract methods
- `extends` to inherit from the abstract class
- `super(name, className, hp, mp, atk, def)` in the subclass constructor
- Polymorphism: a `GameCharacter[]` can hold Fighter, Mage, Ranger, Rogue
- Calling `char.specialAbility()` calls the right subclass method automatically

## 🔗 Project Connection

The game engine uses this pattern — `Player` is the base, with different character
classes (Fighter, Mage, Ranger, Rogue, Barbarian) providing different abilities.

## How to Run
```bash
npx tsx main.ts
```
