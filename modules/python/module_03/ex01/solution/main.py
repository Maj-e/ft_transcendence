#!/usr/bin/env python3
"""
Exercise 01: Inheritance — SOLUTION
=====================================
"""


class Character:
    """Base character class — all characters share these features."""

    def __init__(self, name, hp, mp):
        """Initialize base character attributes.

        Args:
            name: Character name
            hp: Health points (also sets max_hp)
            mp: Mana points (also sets max_mp)
        """
        self.name = name
        self.hp = hp
        self.max_hp = hp    # Store the maximum for reference
        self.mp = mp
        self.max_mp = mp

    def take_damage(self, amount):
        """Reduce HP by amount (minimum 0).

        Args:
            amount: Raw damage to take
        """
        self.hp = max(0, self.hp - amount)
        print(f"{self.name} takes {amount} damage! HP: {self.hp}/{self.max_hp}")

    def is_alive(self):
        """Return True if character still has HP."""
        return self.hp > 0

    def status(self):
        """Print current character status."""
        print(f"{self.name}: {self.hp}/{self.max_hp} HP | {self.mp}/{self.max_mp} MP")


class Warrior(Character):
    """Warrior — tanks damage with armor, uses shield bash.

    Inherits from Character and adds armor-based damage reduction.
    """

    def __init__(self, name, hp, mp, armor):
        """Initialize warrior with armor.

        Args:
            name, hp, mp: Passed to Character.__init__
            armor: Damage reduction value
        """
        # super() calls the PARENT class (Character)
        # This runs Character.__init__ to set up name, hp, mp
        super().__init__(name, hp, mp)
        self.armor = armor  # Warrior-specific attribute

    def take_damage(self, amount):
        """Override: reduce damage by armor before applying.

        This demonstrates POLYMORPHISM — same method name,
        different behavior than the parent class.
        """
        # Calculate actual damage after armor reduction
        actual_damage = max(0, amount - self.armor)
        print(f"{self.name} takes {actual_damage} damage! "
              f"({amount} - {self.armor} armor) HP: ", end="")
        # Update HP directly (we handle the print ourselves)
        self.hp = max(0, self.hp - actual_damage)
        print(f"{self.hp}/{self.max_hp}")

    def shield_bash(self):
        """Shield bash: costs 10 MP, deals 20 damage."""
        cost = 10
        if self.mp >= cost:
            self.mp -= cost
            print(f"{self.name} uses Shield Bash! (-{cost} MP) Deals 20 damage!")
            return 20
        else:
            print(f"{self.name} doesn't have enough MP for Shield Bash!")
            return 0


class Mage(Character):
    """Mage — casts powerful spells, can meditate to restore MP.

    Inherits from Character and adds spell_power.
    """

    def __init__(self, name, hp, mp, spell_power):
        """Initialize mage with spell power.

        Args:
            name, hp, mp: Passed to Character.__init__
            spell_power: Base spell damage multiplier
        """
        super().__init__(name, hp, mp)
        self.spell_power = spell_power

    def cast_fireball(self):
        """Cast fireball: costs 25 MP, deals spell_power * 2 damage."""
        cost = 25
        if self.mp >= cost:
            self.mp -= cost
            damage = self.spell_power * 2
            print(f"{self.name} casts Fireball! (-{cost} MP) Deals {damage} damage!")
            return damage
        else:
            print(f"{self.name} doesn't have enough MP for Fireball!")
            return 0

    def meditate(self):
        """Restore 20 MP (not exceeding max_mp)."""
        restore = 20
        self.mp = min(self.mp + restore, self.max_mp)
        print(f"{self.name} meditates... +{restore} MP ({self.mp}/{self.max_mp})")


def main():
    print("=== Battle Test ===")

    # Create characters — Warrior and Mage are also Characters
    warrior = Warrior("Conan", 120, 30, armor=10)
    mage = Mage("Merlin", 80, 100, spell_power=25)

    # Show initial status
    warrior.status()
    mage.status()

    # Test damage (warrior's armor reduces damage)
    print()
    warrior.take_damage(15)    # 15 - 10 armor = 5 actual
    mage.take_damage(30)       # No armor, full 30 damage

    # Test abilities
    print()
    warrior.shield_bash()
    mage.cast_fireball()
    mage.meditate()

    # Final status
    print()
    warrior.status()
    mage.status()


if __name__ == "__main__":
    main()
