#!/usr/bin/env python3
"""
Exercise 00: Functions Basics — SOLUTION
==========================================
"""


def calculate_damage(base_power, multiplier=1.0):
    """Calculate and return damage dealt.

    Args:
        base_power: Base damage value (int or float)
        multiplier: Damage multiplier, defaults to 1.0

    Returns:
        int: Rounded damage value
    """
    # round() converts float to nearest int
    return round(base_power * multiplier)


def heal(current_hp, max_hp, amount):
    """Heal a character, not exceeding max HP.

    Args:
        current_hp: Current health points
        max_hp: Maximum health points
        amount: Amount to heal

    Returns:
        int: New HP value (capped at max_hp)
    """
    # min() ensures we don't go over max_hp
    return min(current_hp + amount, max_hp)


def is_critical(roll):
    """Return True if roll is 18 or above (d20 critical).

    Args:
        roll: The dice roll value (1-20)

    Returns:
        bool: True if critical hit
    """
    return roll >= 18


def cast_spell(spell_name, power, is_crit=False):
    """Cast a spell, print it, return damage dealt.

    Args:
        spell_name: Name of the spell
        power: Base power of the spell
        is_crit: Whether this is a critical hit

    Returns:
        int: Total damage dealt
    """
    # Ternary expression: value_if_true if condition else value_if_false
    total = power * 2 if is_crit else power
    crit_text = " (CRIT!)" if is_crit else ""
    print(f"Casting '{spell_name}' with power {power}{crit_text}... Damage: {total}")
    return total


def main():
    print("=== Spell Book Tests ===")

    # Test calculate_damage
    dmg = calculate_damage(30, 1.5)
    print(f"Damage: {dmg}")

    # Test heal — should cap at max_hp
    healed = heal(80, 100, 30)  # 80 + 30 = 110, but max is 100
    print(f"Heal: 80/100 HP → {healed}/100 HP")

    # Test is_critical
    print(f"Critical roll 19: {is_critical(19)}")
    print(f"Critical roll 10: {is_critical(10)}")

    # Test cast_spell
    print()  # Empty line
    cast_spell("Fireball", 30)
    cast_spell("Fireball", 30, is_crit=True)


if __name__ == "__main__":
    main()
