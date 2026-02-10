#!/usr/bin/env python3
"""
Exercise 03: Build an RPG Character — CAPSTONE SOLUTION
=========================================================
A complete RPG battle simulator demonstrating OOP in Python.
"""

import random


class Character:
    """Base RPG character.

    All character types inherit from this class.
    It provides common attributes and basic combat mechanics.
    """

    def __init__(self, name, char_class, hp, attack, defense):
        """Initialize the base character.

        Args:
            name: Character name
            char_class: Class name (for display)
            hp: Base health points
            attack: Base attack power
            defense: Base defense value
        """
        self.name = name
        self.char_class = char_class
        self.hp = hp
        self.max_hp = hp
        self.attack = attack
        self.defense = defense
        self.level = 1
        self.xp = 0

    def is_alive(self):
        """Return True if character has HP remaining."""
        return self.hp > 0

    def take_damage(self, amount):
        """Apply damage reduced by defense (minimum 1 damage).

        Args:
            amount: Raw damage before defense reduction

        Returns:
            int: Actual damage dealt
        """
        # Defense reduces damage, but always take at least 1
        actual = max(1, amount - self.defense)
        self.hp = max(0, self.hp - actual)
        return actual

    def attack_target(self, target):
        """Attack another character with basic attack.

        Args:
            target: Character to attack

        Returns:
            int: Damage dealt
        """
        # Small random variation makes combat less predictable
        damage = self.attack + random.randint(-2, 2)
        actual = target.take_damage(damage)
        print(f"  {self.name} attacks {target.name} for {actual} damage! "
              f"({target.name} HP: {target.hp}/{target.max_hp})")
        return actual

    def gain_xp(self, amount):
        """Add XP and level up if threshold reached.

        Level up every 100 XP: +10 hp, +2 attack, +1 defense.

        Args:
            amount: XP gained
        """
        self.xp += amount
        # Level up for every 100 XP accumulated
        while self.xp >= 100:
            self.xp -= 100
            self.level += 1
            self.max_hp += 10
            self.hp = self.max_hp  # Full heal on level up
            self.attack += 2
            self.defense += 1
            print(f"  🎉 {self.name} leveled up to Lv.{self.level}!")

    def __str__(self):
        """Human-readable character summary."""
        return (f"[Lv.{self.level}] {self.char_class} '{self.name}' — "
                f"HP: {self.hp}/{self.max_hp} | ATK: {self.attack} | DEF: {self.defense}")


class Warrior(Character):
    """Warrior — tanky melee fighter with high HP and attack.

    Bonus: +20 HP, +5 ATK at creation.
    Special: rage_attack deals double damage but hurts self.
    """

    def __init__(self, name, hp=100, attack=15, defense=5):
        """Initialize warrior with bonus HP and attack."""
        # Call parent constructor, then apply warrior bonuses
        super().__init__(name, "Warrior", hp + 20, attack + 5, defense)

    def rage_attack(self, target):
        """Deal DOUBLE damage but take 10 self-damage.

        High risk, high reward — the warrior way.
        """
        damage = self.attack * 2 + random.randint(-2, 2)
        actual = target.take_damage(damage)
        self.hp = max(0, self.hp - 10)  # Self-damage from rage
        print(f"  ⚔️  {self.name} RAGE ATTACKS {target.name} for {actual} damage! "
              f"(Self-damage: 10) ({target.name} HP: {target.hp}/{target.max_hp})")
        return actual


class Mage(Character):
    """Mage — powerful spells, lower health, MP resource.

    Bonus: starts with MP pool.
    Special: fireball costs MP, deals triple attack damage, ignores defense.
    """

    def __init__(self, name, hp=80, attack=12, defense=3, mp=30):
        """Initialize mage with MP."""
        super().__init__(name, "Mage", hp, attack, defense)
        self.mp = mp
        self.max_mp = mp

    def fireball(self, target):
        """Cast fireball: costs 20 MP, deals attack * 3 (ignores defense).

        Falls back to basic attack if not enough MP.
        """
        cost = 20
        if self.mp >= cost:
            self.mp -= cost
            damage = self.attack * 3 + random.randint(-3, 3)
            # Fireball IGNORES defense — apply damage directly
            target.hp = max(0, target.hp - damage)
            print(f"  🔥 {self.name} casts FIREBALL on {target.name} for {damage} damage! "
                  f"({target.name} HP: {target.hp}/{target.max_hp}) [MP: {self.mp}/{self.max_mp}]")
            return damage
        else:
            # Not enough MP — fall back to basic attack
            print(f"  {self.name} is out of MP!", end=" ")
            return self.attack_target(target)

    def __str__(self):
        """Override to include MP in status."""
        base = super().__str__()
        return f"{base} | MP: {self.mp}/{self.max_mp}"


class Healer(Character):
    """Healer — support class that can restore ally HP.

    Bonus: starts with high MP pool.
    Special: heal_ally restores HP to another character.
    """

    def __init__(self, name, hp=90, attack=8, defense=4, mp=40):
        """Initialize healer with MP."""
        super().__init__(name, "Healer", hp, attack, defense)
        self.mp = mp
        self.max_mp = mp

    def heal_ally(self, target):
        """Heal an ally: costs 15 MP, restores 30 HP.

        Cannot exceed target's max_hp.
        """
        cost = 15
        heal_amount = 30
        if self.mp >= cost:
            self.mp -= cost
            old_hp = target.hp
            target.hp = min(target.hp + heal_amount, target.max_hp)
            actual_heal = target.hp - old_hp
            print(f"  💚 {self.name} heals {target.name} for {actual_heal} HP! "
                  f"({target.name} HP: {target.hp}/{target.max_hp}) [MP: {self.mp}/{self.max_mp}]")
            return actual_heal
        else:
            print(f"  {self.name} is out of MP! Cannot heal.")
            return 0

    def __str__(self):
        """Override to include MP in status."""
        base = super().__str__()
        return f"{base} | MP: {self.mp}/{self.max_mp}"


def battle(char1, char2):
    """Run a turn-based battle between two characters.

    Characters alternate attacking until one is defeated.
    The winner gains 50 XP.

    Args:
        char1: First character (attacks first)
        char2: Second character
    """
    print(f"\n--- BATTLE: {char1.name} vs {char2.name} ---\n")
    round_num = 0

    while char1.is_alive() and char2.is_alive():
        round_num += 1
        print(f"Round {round_num}:")

        # Character 1's turn
        # Warrior uses rage attack every 3rd round
        if isinstance(char1, Warrior) and round_num % 3 == 0:
            char1.rage_attack(char2)
        # Mage tries fireball first
        elif isinstance(char1, Mage):
            char1.fireball(char2)
        else:
            char1.attack_target(char2)

        # Check if char2 is dead
        if not char2.is_alive():
            break

        # Character 2's turn
        if isinstance(char2, Warrior) and round_num % 3 == 0:
            char2.rage_attack(char1)
        elif isinstance(char2, Mage):
            char2.fireball(char1)
        else:
            char2.attack_target(char1)

        print()  # Blank line between rounds

    # Determine winner
    print()
    if char1.is_alive():
        winner = char1
        loser = char2
    else:
        winner = char2
        loser = char1

    print(f"💀 {loser.name} has been defeated!")
    print(f"🏆 {winner.name} wins!")
    winner.gain_xp(50)
    print(f"   {winner.name} XP: {winner.xp}/100")

    return winner


def main():
    print("=== RPG Battle Simulator ===\n")

    # Create our characters
    warrior = Warrior("Conan")
    mage = Mage("Merlin")
    healer = Healer("Elara")

    # Display starting stats
    print(warrior)
    print(mage)
    print(healer)

    # Battle 1: Warrior vs Mage
    winner1 = battle(warrior, mage)

    # Show winner's updated stats
    print(f"\n{winner1}")

    # Battle 2: Winner vs Healer
    print("\n" + "=" * 50)
    print("CHAMPIONSHIP ROUND!")
    print("=" * 50)

    # Heal the winner a bit before next fight
    if isinstance(winner1, (Mage, Healer)) or not hasattr(winner1, 'hp'):
        pass
    winner1.hp = min(winner1.hp + 30, winner1.max_hp)
    print(f"\n{winner1.name} recovers 30 HP before the next fight.")
    print(f"{winner1}")
    print(f"{healer}")

    champion = battle(winner1, healer)

    print(f"\n{'=' * 50}")
    print(f"🏆 CHAMPION: {champion}")
    print(f"{'=' * 50}")


if __name__ == "__main__":
    main()
