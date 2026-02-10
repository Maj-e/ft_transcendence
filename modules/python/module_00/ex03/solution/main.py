#!/usr/bin/env python3
"""
Exercise 03: Conditionals — SOLUTION
======================================
"""

import random  # For the bonus critical hit


def main():
    print("=== Battle Calculator ===")

    # Get input and convert to integers
    attack = int(input("Enter your attack power: "))
    armor = int(input("Enter enemy armor: "))

    # Calculate damage — max() ensures it never goes below 0
    # max(a, b) returns whichever is larger
    damage = max(0, attack - armor)

    # BONUS: Random critical hit (1 in 5 chance)
    is_crit = random.randint(1, 5) == 1
    if is_crit and damage > 0:
        damage *= 2  # Double the damage
        print("\n🔥 CRITICAL HIT! 🔥")

    # Print the damage value
    print(f"\nDamage dealt: {damage}")

    # Use if/elif/else to print the appropriate message
    # Python checks each condition in order, stops at the first True
    if damage == 0:
        print("The attack was completely blocked!")
    elif damage < 10:
        print("A scratch! Barely felt it.")
    elif damage < 30:
        print("A solid hit!")
    elif damage < 50:
        print("Critical strike! Devastating blow!")
    else:  # damage >= 50
        print("LEGENDARY HIT! The enemy is obliterated!")


if __name__ == "__main__":
    main()
