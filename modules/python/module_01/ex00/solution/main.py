#!/usr/bin/env python3
"""
Exercise 00: Lists and Loops — SOLUTION
=========================================
"""


def main():
    # A list is created with square brackets []
    # Lists are ordered and can contain duplicates
    inventory = ["sword", "shield", "potion", "potion", "gold coin"]

    # 1. append() adds an item to the END of the list
    inventory.append("bow")

    # 2. remove() removes the FIRST occurrence of the value
    #    (only removes one "potion", the second one stays)
    inventory.remove("potion")

    # 3. sort() sorts the list IN PLACE (modifies the original list)
    #    Strings are sorted alphabetically
    inventory.sort()

    # 4. enumerate() returns both the index (i) and value (item)
    #    This is more Pythonic than using range(len(inventory))
    print("=== Inventory ===")
    for i, item in enumerate(inventory):
        print(f"{i}: {item}")

    # 5. len() returns the number of elements in the list
    print(f"\nTotal items: {len(inventory)}")


if __name__ == "__main__":
    main()
