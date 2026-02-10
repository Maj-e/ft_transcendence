#!/usr/bin/env python3
"""
Exercise 02: Magic Methods
==============================
Create an Inventory class with dunder/magic methods.

Instructions:
- Implement Inventory with __str__, __len__, __contains__,
  __add__, __getitem__, __eq__
- Test in main()

Write your code below:
"""


class Inventory:
    """A game inventory using magic methods."""

    def __init__(self, owner):
        # YOUR CODE HERE
        pass

    def add(self, item_name, quantity=1):
        # YOUR CODE HERE
        pass

    def __str__(self):
        # YOUR CODE HERE
        pass

    def __len__(self):
        # YOUR CODE HERE
        pass

    def __contains__(self, item_name):
        # YOUR CODE HERE
        pass

    def __add__(self, other):
        # YOUR CODE HERE
        pass

    def __getitem__(self, index):
        # YOUR CODE HERE
        pass

    def __eq__(self, other):
        # YOUR CODE HERE
        pass


def main():
    print("=== Gandalf's Inventory ===")
    # Create and test inventories
    # YOUR CODE HERE
    pass


if __name__ == "__main__":
    main()
