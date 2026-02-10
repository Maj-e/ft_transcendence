#!/usr/bin/env python3
"""
Exercise 02: Comprehensions — SOLUTION
========================================
"""


def main():
    loot = [
        {"name": "Iron Sword", "type": "weapon", "value": 50},
        {"name": "Health Potion", "type": "consumable", "value": 10},
        {"name": "Gold Ring", "type": "accessory", "value": 200},
        {"name": "Wooden Shield", "type": "weapon", "value": 30},
        {"name": "Mana Potion", "type": "consumable", "value": 15},
        {"name": "Diamond Amulet", "type": "accessory", "value": 500},
        {"name": "Steel Armor", "type": "weapon", "value": 150},
        {"name": "Elixir", "type": "consumable", "value": 75},
    ]

    # 1. List comprehension with filter condition
    #    Syntax: [expression for item in iterable if condition]
    weapon_names = [item["name"] for item in loot if item["type"] == "weapon"]
    print(f"Weapons: {weapon_names}")

    # 2. Filter by value >= 100
    valuable_items = [item["name"] for item in loot if item["value"] >= 100]
    print(f"Valuable (100+): {valuable_items}")

    # 3. Dict comprehension with nested generator
    #    First, get the unique types using a set comprehension
    types = {item["type"] for item in loot}  # set comprehension = unique values
    #    Then, for each type, sum the values of matching items
    total_by_type = {
        t: sum(item["value"] for item in loot if item["type"] == t)
        for t in types
    }
    # Sort by key for consistent output
    total_by_type = dict(sorted(total_by_type.items()))
    print(f"Total by type: {total_by_type}")

    # 4. Simple list comprehension with string formatting
    item_tags = [f"{item['name']} [{item['type']}]" for item in loot]
    print(f"Tags: {item_tags}")


if __name__ == "__main__":
    main()
