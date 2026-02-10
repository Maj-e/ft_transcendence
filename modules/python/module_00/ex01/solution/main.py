#!/usr/bin/env python3
"""
Exercise 01: Variables and Types — SOLUTION
=============================================
"""


def main():
    # Define variables with different types
    name = "Gandalf"          # str  — text/string
    level = 42                # int  — whole number
    health = 100.5            # float — decimal number
    is_alive = True           # bool — True or False

    # Print the character sheet using f-strings
    # f-strings let you embed expressions inside {} within a string
    print("=== Character Sheet ===")
    print(f"Name: {name} (type: {type(name)})")
    print(f"Level: {level} (type: {type(level)})")
    print(f"Health: {health} (type: {type(health)})")
    print(f"Alive: {is_alive} (type: {type(is_alive)})")

    # NOTE: type() returns the class of the value
    # str  → <class 'str'>
    # int  → <class 'int'>
    # float → <class 'float'>
    # bool → <class 'bool'>


if __name__ == "__main__":
    main()
