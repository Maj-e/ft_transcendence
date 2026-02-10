# Exercise 01 — The Class Hierarchy (Inheritance)

## 📜 Quest

In the game-logic code, different character classes (Fighter, Mage, Ranger, Rogue,
Barbarian) all share a base structure but have unique abilities. This is **inheritance**
— a child class extends a parent class with `extends` and calls `super()`.

## 📖 Theory

```javascript
// Parent class
class Character {
    constructor(name, hp) {
        this.name = name;
        this.hp = hp;
    }
    greet() {
        return `I am ${this.name}`;
    }
}

// Child class
class Warrior extends Character {
    constructor(name, hp, weapon) {
        super(name, hp);       // Call parent constructor FIRST
        this.weapon = weapon;  // Then add child-specific properties
    }
    // Override parent method
    greet() {
        return `${super.greet()}, wielding ${this.weapon}!`;
    }
    // New method only for Warriors
    battleCry() {
        return "For honor!";
    }
}

const w = new Warrior("Aldric", 100, "Greatsword");
w.greet();     // "I am Aldric, wielding Greatsword!"
w.battleCry(); // "For honor!"
// w instanceof Warrior  → true
// w instanceof Character → true (inheritance chain!)
```

### Key Rules
1. `super()` must be called in the constructor **before** using `this`
2. `super.method()` calls the parent's version of a method
3. Child classes can **override** parent methods
4. Child classes can **add** new methods

## 🎯 Objective

Build a character class hierarchy with a base class and specialized subclasses.

## Expected Output
```
=== Character Classes ===
--- Fighter ---
Aldric the Fighter — HP: 120, ATK: 18, DEF: 14
Special: Shield Bash! Stuns enemy and deals 27 damage
--- Mage ---
Luna the Mage — HP: 80, ATK: 12, DEF: 6, MP: 100
Special: Fireball! Costs 25 MP, deals 36 magic damage (MP left: 75)
--- Ranger ---
Swift the Ranger — HP: 95, ATK: 15, DEF: 8, Arrows: 20
Special: Volley! Fires 3 arrows for 45 total damage (Arrows left: 17)
--- Inheritance Check ---
Is Aldric a Fighter? true
Is Aldric a Character? true
Is Luna a Fighter? false
=== Polymorphism ===
Aldric uses: Shield Bash! Stuns enemy and deals 27 damage
Luna uses: Fireball! Costs 25 MP, deals 36 magic damage (MP left: 50)
Swift uses: Volley! Fires 3 arrows for 45 total damage (Arrows left: 14)
```

## 📝 Instructions

1. Create base `Character` class: `constructor(name, className, hp, attack, defense)`
2. Add `describe()` method to Character
3. Create `Fighter extends Character`: adds DEF bonus, `specialAttack()` = Shield Bash (1.5x damage)
4. Create `Mage extends Character`: adds `mp`, `specialAttack()` = Fireball (costs MP, 3x damage)
5. Create `Ranger extends Character`: adds `arrows`, `specialAttack()` = Volley (fires 3 arrows)
6. Use `instanceof` to check inheritance
7. Loop through all characters and call `specialAttack()` (polymorphism!)

## How to Run
```bash
node main.js
```
