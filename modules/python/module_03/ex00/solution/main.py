#!/usr/bin/env python3
"""
Exercise 00: Classes and Objects — SOLUTION
=============================================
"""


class Weapon:
    """An RPG weapon with name, damage, type, and upgradeable level."""

    def __init__(self, name, damage, weapon_type):
        """Initialize the weapon.

        Args:
            name: Name of the weapon
            damage: Base damage value
            weapon_type: 'melee' or 'ranged'
        """
        # 'self' is the instance being created
        # These are INSTANCE ATTRIBUTES — each weapon has its own values
        self.name = name
        self.damage = damage
        self.weapon_type = weapon_type
        self.level = 1  # Default starting level (not a parameter)

    def upgrade(self):
        """Upgrade: +1 level, +5 damage. Print upgrade message."""
        self.level += 1
        self.damage += 5
        print(f"{self.name} upgraded to level {self.level}! Damage: {self.damage}")

    def describe(self):
        """Print formatted weapon description."""
        print(f"{self.name} [{self.weapon_type}] — Damage: {self.damage} (Lv.{self.level})")

    def is_better_than(self, other):
        """Compare this weapon's damage to another weapon.

        Args:
            other: Another Weapon instance

        Returns:
            bool: True if this weapon has higher damage
        """
        # 'self' is THIS weapon, 'other' is the weapon we're comparing to
        return self.damage > other.damage


def main():
    print("=== Weapon Test ===")

    # Create instances (objects) of the Weapon class
    # Each call to Weapon() runs __init__ and returns a new object
    sword = Weapon("Excalibur", 25, "melee")
    bow = Weapon("Long Bow", 18, "ranged")

    # Call methods on the objects using dot notation
    sword.describe()
    bow.describe()

    # Upgrade the sword twice
    print()
    sword.upgrade()  # Level 2, Damage 30
    sword.upgrade()  # Level 3, Damage 35

    print()
    sword.describe()

    # Compare weapons
    print()
    print(f"Is Excalibur better than Long Bow? {sword.is_better_than(bow)}")
    print(f"Is Long Bow better than Excalibur? {bow.is_better_than(sword)}")


if __name__ == "__main__":
    main()
