#!/usr/bin/env python3
"""
Exercise 02: Modules and Imports — utils.py SOLUTION
=====================================================
"""

import random


def roll_dice(sides=6):
    """Roll a dice with the given number of sides.

    Args:
        sides: Number of sides on the dice (default: 6)

    Returns:
        int: Random number between 1 and sides
    """
    # randint(a, b) returns a random integer N such that a <= N <= b
    return random.randint(1, sides)


def clamp(value, min_val, max_val):
    """Clamp value between min_val and max_val.

    Args:
        value: The value to clamp
        min_val: Minimum allowed value
        max_val: Maximum allowed value

    Returns:
        The clamped value
    """
    # max(min_val, ...) ensures value is at least min_val
    # min(value, max_val) ensures value is at most max_val
    return max(min_val, min(value, max_val))


def format_bar(current, maximum, length=20):
    """Return a health bar string like [████████░░░░] 80/100.

    Args:
        current: Current value (e.g., HP)
        maximum: Maximum value
        length: Total bar length in characters (default: 20)

    Returns:
        str: Formatted health bar string
    """
    # Calculate how many filled vs empty characters
    # Protect against division by zero
    if maximum == 0:
        ratio = 0
    else:
        ratio = current / maximum

    filled = int(ratio * length)
    empty = length - filled

    # Build the bar string using string multiplication
    # "█" * 3 → "███"
    bar = "█" * filled + "░" * empty
    return f"[{bar}] {current}/{maximum}"
