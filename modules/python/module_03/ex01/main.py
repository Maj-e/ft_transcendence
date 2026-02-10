#!/usr/bin/env python3
"""
Exercise 01: Inheritance
==========================
Create a character class hierarchy with Warrior and Mage.

Instructions:
- Implement Character (base), Warrior, and Mage (children)
- Test in main()

Write your code below:
"""


class Character:
    """Base character class."""

    def __init__(self, name, hp, mp):
        # YOUR CODE HERE
        pass

    def take_damage(self, amount):
        # YOUR CODE HERE
        pass

    def is_alive(self):
        # YOUR CODE HERE
        pass

    def status(self):
        # YOUR CODE HERE
        pass


class Warrior(Character):
    """Warrior — high armor, shield bash."""

    def __init__(self, name, hp, mp, armor):
        # YOUR CODE HERE
        pass

    def take_damage(self, amount):
        # YOUR CODE HERE (reduce by armor, then call super)
        pass

    def shield_bash(self):
        # YOUR CODE HERE
        pass


class Mage(Character):
    """Mage — spell power, fireball, meditate."""

    def __init__(self, name, hp, mp, spell_power):
        # YOUR CODE HERE
        pass

    def cast_fireball(self):
        # YOUR CODE HERE
        pass

    def meditate(self):
        # YOUR CODE HERE
        pass


def main():
    print("=== Battle Test ===")
    # Create characters, test abilities
    # YOUR CODE HERE
    pass


if __name__ == "__main__":
    main()
