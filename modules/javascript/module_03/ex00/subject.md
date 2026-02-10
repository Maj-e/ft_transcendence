# Exercise 00 — The Hero Class (Classes)

## 📜 Quest

Until now, we've used plain objects to represent heroes. But in the real game-logic
code, heroes are **classes** — blueprints that can create multiple instances with
shared behavior.

## 📖 Theory

```javascript
class Hero {
    // Constructor — called when you do `new Hero(...)`
    constructor(name, hp) {
        this.name = name;   // Instance property
        this.hp = hp;
        this.isAlive = true;
    }

    // Method — shared behavior
    takeDamage(amount) {
        this.hp -= amount;
        if (this.hp <= 0) {
            this.hp = 0;
            this.isAlive = false;
        }
    }

    // Getter — computed property
    get status() {
        return this.isAlive ? "Alive" : "Dead";
    }

    // Static method — belongs to the class, not instances
    static createDefault() {
        return new Hero("Unknown", 100);
    }
}

// Usage
const hero = new Hero("Aldric", 120);
hero.takeDamage(30);       // hero.hp = 90
console.log(hero.status);  // "Alive"
const npc = Hero.createDefault(); // Static method call
```

### `this` Keyword
Inside a class, `this` refers to the **current instance**:
```javascript
class Weapon {
    constructor(name) {
        this.name = name; // `this` = the new object being created
    }
    describe() {
        return `Weapon: ${this.name}`; // `this` = the object calling the method
    }
}
```

## 🎯 Objective

Create a `Hero` class with stats, methods, and a battle system.

## Expected Output
```
=== Creating Heroes ===
Hero: Aldric (Fighter) — HP: 120/120, ATK: 18, DEF: 12
Hero: Luna (Mage) — HP: 80/80, ATK: 25, DEF: 6
=== Battle! ===
Aldric attacks Luna for 19 damage! (25 - 6 defense)
Luna HP: 61/80
Luna attacks Aldric for 13 damage! (25 - 12 defense)
Aldric HP: 107/120
Aldric attacks Luna for 19 damage!
Luna HP: 42/80
Luna attacks Aldric for 13 damage!
Aldric HP: 94/120
=== Heal ===
Luna heals for 20 HP!
Luna HP: 62/80
=== Status ===
Aldric: Alive (HP: 94/120)
Luna: Alive (HP: 62/80)
=== Static Method ===
Default hero: Unknown (Fighter) — HP: 100/100
```

## 📝 Instructions

1. Create a `Hero` class with: `constructor(name, className, hp, attack, defense)`
2. Store `maxHp = hp` for reference
3. Method: `takeDamage(amount)` — reduce HP by `(amount - this.defense)`, minimum 1 damage, HP can't go below 0
4. Method: `attackTarget(target)` — calls `target.takeDamage(this.attack)`, prints result
5. Method: `heal(amount)` — restore HP up to maxHp
6. Getter: `status` — returns "Alive" or "Dead"
7. Static method: `createDefault()` — returns a basic Fighter hero

## How to Run
```bash
node main.js
```
