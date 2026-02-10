#!/usr/bin/env python3
"""
Exercise 02: Magic Methods — SOLUTION
=======================================
"""


class Inventory:
    """A game inventory that uses magic methods to behave like a Python container.

    Magic methods let objects work seamlessly with Python's operators
    and built-in functions (print, len, in, +, [], ==).
    """

    def __init__(self, owner):
        """Initialize inventory with owner name and empty items list."""
        self.owner = owner
        self.items = []  # List of {"name": str, "qty": int}

    def add(self, item_name, quantity=1):
        """Add item to inventory. If it exists, increase quantity.

        Args:
            item_name: Name of the item
            quantity: How many to add (default: 1)
        """
        # Check if item already exists
        for item in self.items:
            if item["name"] == item_name:
                item["qty"] += quantity
                return
        # If not found, add new item
        self.items.append({"name": item_name, "qty": quantity})

    def __str__(self):
        """Return human-readable string. Called by print() and str().

        This is what users see when they print(inventory).
        Must RETURN a string, not print it.
        """
        lines = [f"{self.owner}'s Inventory ({len(self)} items):"]
        for item in self.items:
            lines.append(f"  - {item['name']} x{item['qty']}")
        return "\n".join(lines)

    def __len__(self):
        """Return number of unique items. Called by len().

        len(inventory) will call this method.
        """
        return len(self.items)

    def __contains__(self, item_name):
        """Support 'item in inventory' syntax. Called by 'in' operator.

        'Staff' in inventory → calls inventory.__contains__('Staff')
        """
        # any() returns True if any element in the generator is True
        return any(item["name"] == item_name for item in self.items)

    def __add__(self, other):
        """Merge two inventories with + operator. Returns NEW inventory.

        inv1 + inv2 → calls inv1.__add__(inv2)
        IMPORTANT: Don't modify either original inventory!
        """
        # Create a brand new inventory
        combined = Inventory("Combined")

        # Copy items from self
        for item in self.items:
            combined.add(item["name"], item["qty"])

        # Add items from other (add() handles duplicates)
        for item in other.items:
            combined.add(item["name"], item["qty"])

        return combined

    def __getitem__(self, index):
        """Access item by index with [] syntax.

        inventory[0] → calls inventory.__getitem__(0)
        """
        return self.items[index]

    def __eq__(self, other):
        """Check equality with == operator.

        inv1 == inv2 → calls inv1.__eq__(inv2)
        Two inventories are equal if they have the same items.
        """
        if not isinstance(other, Inventory):
            return False
        # Sort both item lists for comparison (by name)
        self_sorted = sorted(self.items, key=lambda x: x["name"])
        other_sorted = sorted(other.items, key=lambda x: x["name"])
        return self_sorted == other_sorted


def main():
    # === Create and fill Gandalf's inventory ===
    print("=== Gandalf's Inventory ===")
    gandalf_inv = Inventory("Gandalf")
    gandalf_inv.add("Staff")
    gandalf_inv.add("Robe")
    gandalf_inv.add("Spell Book", 2)

    # __str__ → print() calls str(gandalf_inv) → calls __str__()
    print(gandalf_inv)

    # __contains__ → "in" operator
    print(f"\nHas Staff? {'Staff' in gandalf_inv}")
    print(f"Has Sword? {'Sword' in gandalf_inv}")

    # __getitem__ → [] operator
    print(f"\nItem at index 0: {gandalf_inv[0]}")

    # __len__ → len() function
    print(f"Total unique items: {len(gandalf_inv)}")

    # === Merging inventories ===
    print("\n=== Merging Inventories ===")
    aragorn_inv = Inventory("Aragorn")
    aragorn_inv.add("Sword")
    aragorn_inv.add("Shield")

    # __add__ → + operator creates a NEW merged inventory
    combined = gandalf_inv + aragorn_inv
    print(combined)

    # __eq__ → == operator
    print(f"\nAre they equal? {gandalf_inv == aragorn_inv}")


if __name__ == "__main__":
    main()
