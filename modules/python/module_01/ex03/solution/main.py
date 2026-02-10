#!/usr/bin/env python3
"""
Exercise 03: Nested Structures — SOLUTION
===========================================
"""


def main():
    # A list of dictionaries — each dict is a character
    # The "skills" value is itself a list (nested structure)
    party = [
        {
            "name": "Aragorn",
            "class": "Warrior",
            "level": 15,
            "skills": ["slash", "block", "charge"],
        },
        {
            "name": "Gandalf",
            "class": "Mage",
            "level": 20,
            "skills": ["fireball", "heal", "teleport"],
        },
        {
            "name": "Legolas",
            "class": "Ranger",
            "level": 14,
            "skills": ["arrow shot", "dodge", "track"],
        },
    ]

    # Print each character — loop over list of dicts
    print("=== The Fellowship ===")
    for char in party:
        # Access dict values with ["key"]
        print(f"{char['name']} ({char['class']}) — Level {char['level']}")

    # Flatten all skills into one list using a nested comprehension
    # This reads as: "for each char in party, for each skill in that char's skills"
    all_skills = [skill for char in party for skill in char["skills"]]
    print(f"\nAll skills: {all_skills}")

    # Find the leader — max() with a lambda key function
    # lambda is a small anonymous function: lambda input: output
    # This tells max() to compare characters by their "level" value
    leader = max(party, key=lambda c: c["level"])
    print(f"\nLeader: {leader['name']} (Level {leader['level']})")

    # Add a new skill to Aragorn
    # First, find Aragorn in the party
    for char in party:
        if char["name"] == "Aragorn":
            char["skills"].append("rally")
            print(f"\nAragorn learned 'rally'!")
            print(f"Aragorn's skills: {char['skills']}")
            break  # Stop looking once we found Aragorn


if __name__ == "__main__":
    main()
