# Exercise 00 — The Hero's Typed Identity

## 📜 Quest

In JavaScript, you declared variables without caring about types. But in the typed
realm of TypeScript, every variable carries its type like a badge of honor.

Type annotations tell the compiler **exactly** what kind of value a variable holds:
```typescript
let heroName: string = "Aldric";
let level: number = 1;
let isAlive: boolean = true;
```

## 🎯 Objective

Create a hero's character sheet using properly typed variables. Print their stats to
the terminal.

## Expected Output
```
=== Hero Character Sheet ===
Name: Aldric the Brave
Class: Paladin
Level: 1
HP: 120
MP: 40
Is Alive: true
Experience: 0
Gold: 50.75
=== End of Sheet ===
```

## 📝 Instructions

1. Declare a `heroName` variable of type `string` with value `"Aldric the Brave"`
2. Declare a `heroClass` variable of type `string` with value `"Paladin"`
3. Declare a `level` variable of type `number` with value `1`
4. Declare `hp` of type `number` with value `120`
5. Declare `mp` of type `number` with value `40`
6. Declare `isAlive` of type `boolean` with value `true`
7. Declare `experience` of type `number` with value `0`
8. Declare `gold` of type `number` with value `50.75`
9. Print everything using `console.log()` and template literals

## 💡 Hints

- The syntax is: `let variableName: type = value;`
- `number` covers both integers AND decimals (no separate `int`/`float`)
- `boolean` is lowercase — not `Boolean` or `Bool`
- Try assigning `hp = "full"` and see what the compiler says!

## 🔗 Project Connection

In `shared/types.ts`, every property in every interface has a type annotation:
```typescript
export interface Usuario {
  id: string;       // ← type annotation
  email: string;
  nombre: string;
  rol: RolUsuario;  // ← even custom types
}
```

## How to Run
```bash
npx tsx main.ts
```
