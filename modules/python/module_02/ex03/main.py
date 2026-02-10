#!/usr/bin/env python3
"""
Exercise 03: Error Handling
==============================
Build robust functions that handle errors gracefully.

Instructions:
- Implement safe_int_input, get_stat, divide_loot, load_character
- Handle specific exceptions in each function

Write your code below:
"""


def safe_int_input(prompt):
    """Keep asking for integer input until valid. Return the int."""
    # YOUR CODE HERE
    pass


def get_stat(stats_dict, stat_name):
    """Safely get a stat from dict. Return 0 if not found."""
    # YOUR CODE HERE
    pass


def divide_loot(total_gold, num_players):
    """Divide gold among players. Handle zero players."""
    # YOUR CODE HERE
    pass


def load_character(filename):
    """Try to load a character file. Handle file not found."""
    # YOUR CODE HERE
    pass


def main():
    print("=== Safe Input ===")
    # Test safe_int_input (comment out if you don't want interactive input)

    print("\n=== Safe Dict Access ===")
    # Test get_stat

    print("\n=== Safe Division ===")
    # Test divide_loot

    print("\n=== File Loading ===")
    # Test load_character
    pass


if __name__ == "__main__":
    main()
