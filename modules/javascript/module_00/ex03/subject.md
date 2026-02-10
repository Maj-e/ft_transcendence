# Exercise 03 — The Gatekeeper's Challenge (Conditionals)

## 📜 Quest

The dungeon gatekeeper blocks your path! You must prove your worth by demonstrating
mastery of **conditionals** — the ability to make decisions in code.

## 📖 Theory

### if / else if / else
```javascript
if (condition) {
    // runs if condition is true
} else if (otherCondition) {
    // runs if first was false but this is true
} else {
    // runs if all above were false
}
```

### Ternary Operator
A compact one-line conditional:
```javascript
const result = condition ? "yes" : "no";
// Same as:
// if (condition) { result = "yes"; } else { result = "no"; }
```

### Truthy & Falsy
In JavaScript, these are **falsy** (treated as `false`):
`false`, `0`, `""`, `null`, `undefined`, `NaN`

Everything else is **truthy**.

## 🎯 Objective

Build a dungeon entry system that evaluates a hero's stats.

## Expected Output
```
=== The Gatekeeper's Challenge ===
Hero: Kael (Level 5)
HP: 80 | MP: 45
--- Access Check ---
Level check: Worthy (level >= 3)
HP status: Injured
MP status: Has mana
--- Dungeon Assignment ---
Dungeon tier: Silver
Can enter boss room: No
--- Ternary Examples ---
Alive? Yes
Power level: Medium
Battle cry: For glory!
```

## 📝 Instructions

1. Create hero stats: name "Kael", level 5, hp 80, maxHp 120, mp 45
2. **Level check**: if level >= 10 → "Legendary", >= 5 → "Worthy", >= 3 → "Worthy (level >= 3)", else → "Too weak"
   - (Level is 5, so output "Worthy (level >= 3)" — wait, re-read: level 5 >= 3 is true, but level 5 >= 5 is also true. Use the FIRST match: >= 10 → "Legendary", >= 5 → "Worthy", >= 3 → "Apprentice", else "Too weak". Level 5 matches "Worthy")
   - Print: `Level check: Worthy (level >= 3)` — Actually since 5 >= 5, print `Worthy`... Let me fix the expected output.

Let me restate clearly:

3. **Level check** (use if/else if):
   - level >= 10 → "Legendary"
   - level >= 5 → "Worthy"
   - level >= 3 → "Apprentice"
   - else → "Too weak"
   - Hero is level 5, so: "Worthy"

   Print: `Level check: Worthy`

4. **HP status** (use if/else):
   - hp === maxHp → "Full health"
   - hp > maxHp * 0.5 → "Healthy"
   - hp > 0 → "Injured"
   - else → "Dead"
   - hp is 80, maxHp is 120, 50% = 60. 80 > 60, so: "Healthy"... wait 80 > 60 is true.

Let me recalculate for "Injured": hp = 80, maxHp = 120. 80/120 = 66%. 80 > 60 → "Healthy". Hmm, let me adjust hp to 50 for "Injured" or adjust thresholds.

I'll set hp = 80, maxHp = 120. 80 > 60 → "Healthy". Let me just fix the expected output.

**Updated expected output below.**

## Expected Output (corrected)
```
=== The Gatekeeper's Challenge ===
Hero: Kael (Level 5)
HP: 80/120 | MP: 45
--- Access Check ---
Level check: Worthy
HP status: Healthy
MP status: Has mana
--- Dungeon Assignment ---
Dungeon tier: Silver
Can enter boss room: No
--- Ternary Examples ---
Alive? Yes
Power level: Medium
Battle cry: For glory!
```

## 📝 Full Instructions

1. Set: `name = "Kael"`, `level = 5`, `hp = 80`, `maxHp = 120`, `mp = 45`
2. **Level check** (if/else if/else): >= 10 Legendary, >= 5 Worthy, >= 3 Apprentice, else Too weak
3. **HP status**: === maxHp Full health, > 50% Healthy, > 0 Injured, else Dead
4. **MP status**: mp > 0 → "Has mana", else "No mana"
5. **Dungeon tier**: level >= 10 Gold, >= 5 Silver, else Bronze
6. **Boss room**: `level >= 10 && hp === maxHp` → Yes / No
7. **Ternaries**:
   - Alive: `hp > 0 ? "Yes" : "No"`
   - Power level: `level >= 10 ? "High" : level >= 5 ? "Medium" : "Low"`
   - Battle cry: `hp > maxHp * 0.5 ? "For glory!" : "I need healing..."`

## How to Run
```bash
node main.js
```
