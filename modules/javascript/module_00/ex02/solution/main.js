// Exercise 02 — The Alchemist's Workshop (Types & Operators) — Solution

const potionName = "Health Elixir";
const basePower = 25;
const boostMultiplier = 1.5;
const finalPower = basePower * boostMultiplier;
const isPowerful = finalPower > 30;

console.log("=== Alchemist's Workshop ===");
console.log(`Potion: ${potionName}`);
console.log(`Type of potion name: ${typeof potionName}`);
console.log(`Base power: ${basePower}`);
console.log(`Boost multiplier: ${boostMultiplier}`);
console.log(`Final power: ${finalPower}`);
console.log(`Type of final power: ${typeof finalPower}`);
console.log(`Is powerful (> 30)? ${isPowerful}`);
console.log(`Type of isPowerful: ${typeof isPowerful}`);

console.log("=== Ingredient Check ===");
const hasDragonScale = true;
const hasPhoenixFeather = false;
const canBrewLegendary = hasDragonScale && hasPhoenixFeather;
const canBrewStandard = hasDragonScale || hasPhoenixFeather;

console.log(`Has dragon scale: ${hasDragonScale}`);
console.log(`Has phoenix feather: ${hasPhoenixFeather}`);
console.log(`Can brew legendary potion: ${canBrewLegendary}`);
console.log(`Can brew standard potion: ${canBrewStandard}`);

console.log("=== Type Quirks ===");
console.log(`typeof undefined: ${typeof undefined}`);
console.log(`typeof null: ${typeof null}`);
console.log(`null === undefined: ${null === undefined}`);
console.log(`null == undefined: ${null == undefined}`);
