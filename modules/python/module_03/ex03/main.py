#!/usr/bin/env python3
"""
Exercise 03: Build an RPG Character — CAPSTONE
================================================
Create a full RPG battle system with classes and inheritance.

Instructions:
- Implement Character, Warrior, Mage, Healer classes
- Implement battle() function
- Run a demo battle in main()

This is the final boss. Take your time. Build one class at a time.

Write your code below:
"""


class Character:
    """Base RPG character."""

    def __init__(self, name, hp, attack, defense):
        # YOUR CODE HERE
        pass

    def is_alive(self):
        pass

    def take_damage(self, amount):
        pass

    def attack_target(self, target):
        pass

    def gain_xp(self, amount):
        pass

    def __str__(self):
        pass


class Warrior(Character):
    """Warrior — tanky melee fighter."""

    def __init__(self, name, hp, attack, defense):
        # YOUR CODE HERE
        pass

    def rage_attack(self, target):
        pass


class Mage(Character):
    """Mage — powerful spells, fragile health."""

    def __init__(self, name, hp, attack, defense, mp):
        # YOUR CODE HERE
        pass

    def fireball(self, target):
        pass


class Healer(Character):
    """Healer — supports allies with healing."""

    def __init__(self, name, hp, attack, defense, mp):
        # YOUR CODE HERE
        pass

    def heal_ally(self, target):
        pass


def battle(char1, char2):
    """Run a turn-based battle between two characters."""
    # YOUR CODE HERE
    pass


def main():
    print("=== RPG Battle Simulator ===\n")
    # Create characters and run battles
    # YOUR CODE HERE
    pass


if __name__ == "__main__":
    main()
