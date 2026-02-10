# Exercise 02 — The Alchemist's Workshop (Types & Operators)

## 📜 Quest

The alchemist needs help cataloging potions. You must understand the different
**types** of ingredients and how to **combine** them with operators.

## 📖 Theory

### Primitive Types
| Type | Example | typeof |
|------|---------|--------|
| `string` | `"Fire Sword"` | `"string"` |
| `number` | `42`, `3.14` | `"number"` |
| `boolean` | `true`, `false` | `"boolean"` |
| `undefined` | `undefined` | `"undefined"` |
| `null` | `null` | `"object"` (JS quirk!) |

### Operators
```javascript
// Arithmetic
5 + 3   // 8
10 - 4  // 6
6 * 7   // 42
15 / 4  // 3.75
15 % 4  // 3 (remainder)
2 ** 3  // 8 (exponent)

// Comparison (ALWAYS use === and !==)
5 === 5    // true (strict equality)
5 === "5"  // false (different types)
5 == "5"   // true (AVOID! type coercion)
10 > 5     // true
3 <= 3     // true

// Logical
true && false  // false (AND)
true || false  // true (OR)
!true          // false (NOT)
```

## 🎯 Objective

Create a potion crafting calculator.

## Expected Output
```
=== Alchemist's Workshop ===
Potion: Health Elixir
Type of potion name: string
Base power: 25
Boost multiplier: 1.5
Final power: 37.5
Type of final power: number
Is powerful (> 30)? true
Type of isPowerful: boolean
=== Ingredient Check ===
Has dragon scale: true
Has phoenix feather: false
Can brew legendary potion: false
Can brew standard potion: true
=== Type Quirks ===
typeof undefined: undefined
typeof null: object
null === undefined: false
null == undefined: true
```

## 📝 Instructions

1. Create variables for potion name, base power (25), and boost multiplier (1.5)
2. Calculate final power: `basePower * boostMultiplier`
3. Use `typeof` to check types
4. Create boolean variables for ingredients and use `&&` / `||`
5. Demonstrate the `null` vs `undefined` quirks

## How to Run
```bash
node main.js
```
