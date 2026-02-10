# Exercise 01 — The Guarded Fortress

## 📜 Quest

In the real world, a castle has **public gates** (anyone can enter), **private vaults**
(only the king enters), and **protected armories** (the royal family has access).

TypeScript classes work the same way:

```typescript
class Castle {
  public name: string;           // Anyone can access
  private treasureCount: number; // Only this class
  protected guards: number;      // This class + subclasses

  constructor(name: string) {
    this.name = name;
    this.treasureCount = 100;
    this.guards = 50;
  }
}
```

**Parameter properties** are a shorthand — declare and assign in the constructor:
```typescript
class Hero {
  constructor(
    public name: string,        // automatically this.name = name
    private hp: number,         // automatically this.hp = hp
    protected mp: number,       // automatically this.mp = mp
  ) {}
}
```

## 🎯 Objective

Build a character class system with proper access modifiers and encapsulation.

## Expected Output
```
=== Character Creation ===
Created: Aldric the Paladin (HP: 120, MP: 40)
Created: Lyra the Mage (HP: 80, MP: 100)
=== Public Access ===
Aldric — Level: 1, Alive: true
Lyra — Level: 1, Alive: true
=== Combat ===
Aldric takes 30 damage → HP: 90/120
Aldric takes 100 damage → HP: 0/120
Aldric is dead!
Lyra casts Heal on Lyra → restored 25 HP (MP: 95/100)
Lyra casts Fireball → 30 fire damage! (MP: 85/100)
Lyra: not enough MP for Meteor Storm (need 200, have 85)
=== Level Up ===
Aldric leveled up to 2! HP: 130/130, MP: 45/45
Aldric leveled up to 3! HP: 140/140, MP: 50/50
=== Inventory (Private) ===
Aldric picks up: Iron Sword
Aldric picks up: Health Potion
Aldric picks up: Shield
Aldric's inventory (3 items): Iron Sword, Health Potion, Shield
Aldric uses: Health Potion
Aldric's inventory (2 items): Iron Sword, Shield
```

## 📝 Instructions

1. Create a `Character` class with:
   - **Public**: `name: string`, `characterClass: string`
   - **Private**: `hp: number`, `maxHp: number`, `mp: number`, `maxMp: number`, `inventory: string[]`
   - **Protected**: `level: number`, `baseHp: number`, `baseMp: number`
   - Use **parameter properties** in the constructor for name and characterClass
   - Set hp, maxHp, mp, maxMp from the base values passed in

2. **Public methods**:
   - `isAlive(): boolean`
   - `getStatus(): string` → returns "Name — Level: X, Alive: Y"
   - `takeDamage(amount: number): string`
   - `castHeal(target: string, amount: number, cost: number): string`
   - `castDamageSpell(spellName: string, damage: number, damageType: string, cost: number): string`
   - `levelUp(): string` (increases level, maxHp += 10, maxMp += 5, restore to max)

3. **Private methods**:
   - `spendMp(amount: number): boolean` (returns false if not enough)

4. **Public inventory methods** (accessing private inventory):
   - `addItem(item: string): string`
   - `useItem(item: string): string`
   - `showInventory(): string`

## 💡 Hints

- Parameter properties: `constructor(public name: string)` is the same as declaring + assigning
- Private members can only be accessed via public methods — this is **encapsulation**
- Use `Math.max(0, ...)` to clamp HP to zero
- Use `Math.min(maxHp, ...)` to cap healing

## How to Run
```bash
npx tsx main.ts
```
