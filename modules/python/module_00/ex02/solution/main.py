#!/usr/bin/env python3
"""
Exercise 02: Input / Output — SOLUTION
========================================
"""


def main():
    print("=== Character Creator ===")

    # input() displays the prompt and waits for user to type + press Enter
    # It ALWAYS returns a string (str)
    name = input("Enter your name: ")
    char_class = input("Enter your class: ")

    # We need to convert the level to an integer for math
    # int() converts a string like "5" to the number 5
    level = int(input("Enter your level: "))

    # BONUS: Ensure level is at least 1
    if level < 1:
        level = 1

    # Calculate health — this is simple math
    health = level * 10

    # Print the summary using f-strings
    print()  # Empty line for readability
    print("--- Your Character ---")
    print(f"Name: {name}")
    print(f"Class: {char_class}")
    print(f"Level: {level}")
    print(f"Health: {health}")
    print(f"Welcome to the adventure, {name} the {char_class}!")


if __name__ == "__main__":
    main()
