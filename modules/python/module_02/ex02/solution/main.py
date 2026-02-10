#!/usr/bin/env python3
"""
Exercise 02: Modules and Imports — main.py SOLUTION
=====================================================
"""

# Import specific functions from our utils module
# Python looks for utils.py in the same directory
from utils import roll_dice, clamp, format_bar


def main():
    # === Test dice rolls ===
    print("=== Dice Rolls (d20) ===")
    for i in range(1, 6):
        # roll_dice(20) rolls a 20-sided dice
        result = roll_dice(20)
        print(f"Roll {i}: {result}")

    # === Test clamp ===
    print("\n=== Clamp Tests ===")
    # clamp restricts a value to a range [min, max]
    print(f"clamp(150, 0, 100) = {clamp(150, 0, 100)}")   # → 100 (too high)
    print(f"clamp(-5, 0, 100) = {clamp(-5, 0, 100)}")     # → 0 (too low)
    print(f"clamp(50, 0, 100) = {clamp(50, 0, 100)}")     # → 50 (in range)

    # === Test health bars ===
    print("\n=== Health Bars ===")
    print(f"Full:  {format_bar(100, 100)}")
    print(f"Half:  {format_bar(50, 100)}")
    print(f"Low:   {format_bar(20, 100)}")
    print(f"Empty: {format_bar(0, 100)}")


if __name__ == "__main__":
    main()
