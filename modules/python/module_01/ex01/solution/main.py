#!/usr/bin/env python3
"""
Exercise 01: Dictionaries — SOLUTION
======================================
"""


def main():
    # Dictionaries use curly braces {} with key: value pairs
    # Keys must be unique and immutable (strings, numbers, tuples)
    stats = {
        "name": "Frodo",
        "class": "Hobbit",
        "strength": 8,
        "intelligence": 14,
        "dexterity": 12,
        "charisma": 16,
    }

    # Print header using dictionary access with []
    print(f"=== {stats['name']} the {stats['class']} ===")

    # Collect only the numeric stats for calculations
    # isinstance() checks if a value is of a certain type
    numeric_stats = {}
    for key, value in stats.items():
        if isinstance(value, int):
            numeric_stats[key] = value
            print(f"{key}: {value}")

    # Calculate average: sum of values / count of values
    average = sum(numeric_stats.values()) / len(numeric_stats)
    print(f"\nAverage stat: {average}")

    # Find the highest stat using max() with a key function
    # max() on a dict returns the key with the highest value
    # key=numeric_stats.get tells max() to compare by VALUE, not key
    highest_key = max(numeric_stats, key=numeric_stats.get)
    print(f"Highest stat: {highest_key} ({numeric_stats[highest_key]})")

    # Add a new key-value pair — just assign it
    print("\n[Adding luck: 10]")
    numeric_stats["luck"] = 10
    print(f"Updated stats: {numeric_stats}")


if __name__ == "__main__":
    main()
