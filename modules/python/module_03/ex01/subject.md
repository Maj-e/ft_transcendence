# Exercise 01 — Inheritance

## Class Hierarchy

### Concepts

```python
class Parent:
    def __init__(self, name):
        self.name = name

    def greet(self):
        return f"I am {self.name}"

class Child(Parent):           # Child inherits from Parent
    def __init__(self, name, age):
        super().__init__(name)  # Call Parent's __init__
        self.age = age          # Add Child-specific attribute

    def greet(self):            # Override Parent's method
        return f"I am {self.name}, age {self.age}"
```

- **Inheritance**: `class Child(Parent)` — Child gets all of Parent's methods
- **`super()`**: calls the parent class's method
- **Override**: redefine a method in the child to change behavior
- **Polymorphism**: same method name, different behavior per class

### Instructions

Create a character class hierarchy:

#### Base class: `Character`
- `__init__(self, name, hp, mp)` — stores name, hp, max_hp, mp, max_mp
- `take_damage(self, amount)` — reduce hp (min 0), print damage taken
- `is_alive(self)` — return True if hp > 0
- `status(self)` — print name, hp/max_hp, mp/max_mp

#### Child class: `Warrior(Character)`
- Extra attribute: `armor` (int)
- Override `take_damage`: reduce damage by armor first, then call parent
- New method: `shield_bash(self)` — costs 10 mp, deals 20 damage, print it

#### Child class: `Mage(Character)`
- Extra attribute: `spell_power` (int)
- New method: `cast_fireball(self)` — costs 25 mp, deals `spell_power * 2` damage, print it
- New method: `meditate(self)` — restore 20 mp (not exceeding max_mp)

### Expected Output
```
$ python3 main.py
=== Battle Test ===
Conan: 120/120 HP | 30/30 MP
Merlin: 80/80 HP | 100/100 MP

Conan takes 5 damage! (15 - 10 armor) HP: 115/120
Merlin takes 30 damage! HP: 50/80

Conan uses Shield Bash! (-10 MP) Deals 20 damage!
Merlin casts Fireball! (-25 MP) Deals 50 damage!
Merlin meditates... +20 MP (95/100)

Conan: 120/120 HP | 20/30 MP
Merlin: 80/80 HP | 95/100 MP
```

### Hints

- `super().__init__(name, hp, mp)` calls Character's constructor
- `max(0, amount - self.armor)` for armor reduction
- Check `self.mp >= cost` before casting spells
