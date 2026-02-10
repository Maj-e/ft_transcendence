# Exercise 03 — Build an RPG Character

## The Final Boss

### Overview

This is the **capstone exercise**. Combine everything you've learned to build a
complete RPG character system with combat.

### Instructions

Create a mini RPG battle simulator with these classes:

#### `Character` (base class)
- Attributes: `name`, `hp`, `max_hp`, `attack`, `defense`, `level` (starts at 1), `xp` (starts at 0)
- Methods:
  - `is_alive()` → bool
  - `take_damage(amount)` → apply damage reduced by defense (min 1 damage)
  - `attack_target(target)` → deal `self.attack` damage to target
  - `gain_xp(amount)` → add XP, level up every 100 XP (+10 hp, +2 attack, +1 defense)
  - `__str__()` → `"[Lv.1] Warrior 'Conan' — HP: 100/100 | ATK: 15 | DEF: 5"`

#### `Warrior(Character)`
- Bonus: +20 hp, +5 attack at creation
- Special: `rage_attack(target)` — deals double damage but takes 10 self-damage

#### `Mage(Character)`
- Attributes: `mp`, `max_mp`
- Bonus: +30 mp at creation
- Special: `fireball(target)` — costs 20 mp, deals attack * 3 damage (ignores defense)

#### `Healer(Character)`
- Attributes: `mp`, `max_mp`
- Bonus: +40 mp at creation
- Special: `heal_ally(target)` — costs 15 mp, restores 30 hp to target

#### Battle function: `battle(char1, char2)`
- Characters take turns attacking until one dies
- Print each action
- Winner gains 50 XP

### Expected Output (simplified)
```
$ python3 main.py
=== RPG Battle Simulator ===

[Lv.1] Warrior 'Conan' — HP: 120/120 | ATK: 20 | DEF: 5
[Lv.1] Mage 'Merlin' — HP: 80/80 | ATK: 12 | DEF: 3 | MP: 30/30

--- BATTLE: Conan vs Merlin ---

Round 1:
  Conan attacks Merlin for 17 damage! (Merlin HP: 63/80)
  Merlin casts Fireball on Conan for 36 damage! (Conan HP: 84/120)

Round 2:
  Conan attacks Merlin for 17 damage! (Merlin HP: 46/80)
  Merlin attacks Conan for 7 damage! (Conan HP: 77/120)

...

Conan wins! Gained 50 XP. (50/100)
```

### Hints

- Build and test ONE class at a time. Don't try to do everything at once.
- The `battle()` function is OUTSIDE the classes (it's a regular function)
- Use `while char1.is_alive() and char2.is_alive()` for the battle loop
- For Mage's fireball: check mp before casting, fall back to normal attack

### Bonus

- Add a `Rogue` class with `backstab()` (triple damage, 30% chance to miss)
- Add random damage variation: `damage = base_damage + random.randint(-3, 3)`
- Create a tournament with 4 characters
