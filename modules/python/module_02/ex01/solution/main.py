#!/usr/bin/env python3
"""
Exercise 01: Lambda, Map, Filter — SOLUTION
=============================================
"""


def main():
    equipment = [
        {"name": "Bronze Sword", "power": 10, "durability": 50},
        {"name": "Iron Shield", "power": 5, "durability": 80},
        {"name": "Steel Axe", "power": 25, "durability": 40},
        {"name": "Wooden Bow", "power": 8, "durability": 20},
        {"name": "Diamond Staff", "power": 40, "durability": 90},
        {"name": "Leather Helm", "power": 3, "durability": 60},
    ]

    print("=== Blacksmith Workshop ===")

    # 1. map(function, iterable) applies the function to each item
    #    lambda item: item["name"].upper() → gets name and uppercases it
    #    list() converts the map object to a list (so we can print it)
    all_names = list(map(lambda item: item["name"].upper(), equipment))
    print(f"All items: {all_names}")

    # 2. filter(function, iterable) keeps items where function returns True
    #    lambda item: item["power"] >= 10 → True for powerful items
    powerful = list(filter(lambda item: item["power"] >= 10, equipment))
    powerful_names = [item["name"] for item in powerful]
    print(f"\nPowerful items (10+): {powerful_names}")

    # 3. sorted() returns a NEW sorted list (doesn't modify original)
    #    key= tells sorted what value to compare by
    #    reverse=True means highest first (descending)
    by_durability = sorted(equipment, key=lambda item: item["durability"], reverse=True)
    print("\nSorted by durability:")
    for item in by_durability:
        print(f"  {item['name']} (durability: {item['durability']})")

    # 4. Define a lambda that adds 5 to a power value
    forge_bonus = lambda power: power + 5

    # 5. Use map() to apply forge_bonus to all power values
    #    First extract the power values, then apply the bonus
    forged = list(map(forge_bonus, [item["power"] for item in equipment]))
    print(f"\nForged power values: {forged}")


if __name__ == "__main__":
    main()
