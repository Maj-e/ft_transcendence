# Exercise 03 — Nested Structures

## Building a Party

### Concepts

- Lists can contain dicts, dicts can contain lists
- Access nested data: `party[0]["skills"][1]`
- Loop through nested structures with nested `for` loops

### Instructions

Create and manage an **adventuring party**:

1. Create a list `party` containing 3 character dicts. Each character has:
   - `"name"` (str)
   - `"class"` (str)
   - `"level"` (int)
   - `"skills"` (list of strings)

   Use these characters:
   - `"Aragorn"`, `"Warrior"`, level `15`, skills: `["slash", "block", "charge"]`
   - `"Gandalf"`, `"Mage"`, level `20`, skills: `["fireball", "heal", "teleport"]`
   - `"Legolas"`, `"Ranger"`, level `14`, skills: `["arrow shot", "dodge", "track"]`

2. Print each character's name, class, and level
3. Print ALL skills across all characters (flattened list)
4. Find and print the character with the highest level
5. Add a new skill `"rally"` to Aragorn's skills
6. Print Aragorn's updated skills

### Expected Output
```
$ python3 main.py
=== The Fellowship ===
Aragorn (Warrior) — Level 15
Gandalf (Mage) — Level 20
Legolas (Ranger) — Level 14

All skills: ['slash', 'block', 'charge', 'fireball', 'heal', 'teleport', 'arrow shot', 'dodge', 'track']

Leader: Gandalf (Level 20)

Aragorn learned 'rally'!
Aragorn's skills: ['slash', 'block', 'charge', 'rally']
```

### Hints

- Flatten skills: `[skill for char in party for skill in char["skills"]]`
- Find leader: `max(party, key=lambda c: c["level"])`
- Find Aragorn: loop through party and check `char["name"] == "Aragorn"`
