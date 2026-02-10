# Exercise 01 — The Hero's Identity (Variables)

## 📜 Quest

Before entering the dungeon, every hero must register their identity at the guild.
In JavaScript, we store information in **variables**.

## 📖 Theory

JavaScript has three ways to declare variables:

| Keyword | Scope | Reassignable | Hoisted | Use It? |
|---------|-------|-------------|---------|---------|
| `const` | Block | ❌ No | ❌ | ✅ Default choice |
| `let` | Block | ✅ Yes | ❌ | ✅ When you need to reassign |
| `var` | Function | ✅ Yes | ✅ (danger!) | ❌ Never in modern JS |

### Why NOT `var`?
```javascript
// var is hoisted and function-scoped — leads to bugs
console.log(x); // undefined (no error! dangerous!)
var x = 5;

// let/const are block-scoped — safer
console.log(y); // ReferenceError (good! catches bugs)
let y = 5;
```

## 🎯 Objective

Create a hero registration card using variables.

## Expected Output
```
=== Hero Registration ===
Name: Aldric
Class: Fighter
Level: 1
HP: 120
MP: 30
Is Alive: true
=== Registration Complete ===
Aldric leveled up! New level: 2
Aldric gained HP! New HP: 140
```

## 📝 Instructions

1. Use `const` for values that won't change (name, class)
2. Use `let` for values that will change (level, hp, mp, isAlive)
3. After printing the registration card, increase level by 1 and hp by 20
4. Print the updated values

## 💡 Hints

- `const heroName = "Aldric";`
- `let level = 1; level++;` increments by 1
- `let hp = 120; hp += 20;` adds 20

## How to Run
```bash
node main.js
```
