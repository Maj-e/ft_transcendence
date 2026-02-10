#!/usr/bin/env python3
"""
Exercise 03: Error Handling — SOLUTION
========================================
"""


def safe_int_input(prompt):
    """Keep asking for integer input until the user gives a valid number.

    Uses a while True loop with try/except to catch ValueError
    when int() fails on non-numeric input.
    """
    while True:
        try:
            # input() returns a string, int() tries to convert it
            # If the string isn't a valid number, int() raises ValueError
            value = int(input(prompt))
            return value  # Only reached if int() succeeded
        except ValueError:
            # Catches: int("abc"), int("3.14"), int(""), etc.
            print("Invalid input! Please enter a number.")


def get_stat(stats_dict, stat_name):
    """Safely get a stat value from a dictionary.

    Two approaches shown:
    1. try/except KeyError (explicit)
    2. dict.get() with default (Pythonic shortcut)
    """
    # Approach 1: try/except (more explicit, good for learning)
    try:
        value = stats_dict[stat_name]
        return value
    except KeyError:
        # Key doesn't exist in the dictionary
        print(f"{stat_name}: 0 (not found, using default)")
        return 0

    # Approach 2: dict.get() — simpler for this case
    # return stats_dict.get(stat_name, 0)


def divide_loot(total_gold, num_players):
    """Divide gold among players. Handle division by zero.

    ZeroDivisionError occurs when dividing by 0.
    """
    try:
        share = total_gold / num_players
        print(f"{total_gold} gold / {num_players} players = {share} each")
        return share
    except ZeroDivisionError:
        # Can't divide by zero players
        print(f"{total_gold} gold / {num_players} players = Cannot divide by zero! No gold distributed.")
        return 0


def load_character(filename):
    """Try to load a character from a file.

    FileNotFoundError occurs when the file doesn't exist.
    """
    try:
        # open() tries to open the file
        # 'r' means read mode (default)
        with open(filename, 'r') as f:
            data = f.read()
            print(f"Loaded character from '{filename}':")
            print(data)
            return data
    except FileNotFoundError:
        # File doesn't exist
        print(f"Error: Character file '{filename}' not found!")
        return None
    except PermissionError:
        # File exists but we can't read it
        print(f"Error: No permission to read '{filename}'!")
        return None


def main():
    # === Safe Input ===
    print("=== Safe Input ===")
    number = safe_int_input("Enter a number: ")
    print(f"You entered: {number}")

    # === Safe Dict Access ===
    print("\n=== Safe Dict Access ===")
    stats = {"strength": 15, "dexterity": 12, "intelligence": 10}

    # This one exists — works fine
    str_val = get_stat(stats, "strength")
    print(f"strength: {str_val}")

    # This one doesn't exist — triggers the except
    luck_val = get_stat(stats, "luck")

    # === Safe Division ===
    print("\n=== Safe Division ===")
    divide_loot(100, 4)   # Normal case
    divide_loot(100, 0)   # Zero players!

    # === File Loading ===
    print("\n=== File Loading ===")
    load_character("hero.txt")  # File doesn't exist — triggers except


if __name__ == "__main__":
    main()
