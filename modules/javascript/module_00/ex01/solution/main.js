// Exercise 01 — The Hero's Identity (Variables) — Solution

const heroName = "Aldric";
const heroClass = "Fighter";
let level = 1;
let hp = 120;
let mp = 30;
let isAlive = true;

console.log("=== Hero Registration ===");
console.log(`Name: ${heroName}`);
console.log(`Class: ${heroClass}`);
console.log(`Level: ${level}`);
console.log(`HP: ${hp}`);
console.log(`MP: ${mp}`);
console.log(`Is Alive: ${isAlive}`);
console.log("=== Registration Complete ===");

level++;
hp += 20;

console.log(`${heroName} leveled up! New level: ${level}`);
console.log(`${heroName} gained HP! New HP: ${hp}`);
