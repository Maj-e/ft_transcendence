// Exercise 01 — The Inventory List (Solution)

const items: string[] = ["Health Potion", "Mana Potion", "Elixir", "Antidote"];
const damageRolls: number[] = [8, 12, 6, 20, 15];
const totalDamage: number = damageRolls.reduce((sum, n) => sum + n, 0);

const weapon: [string, number, boolean] = ["Flamebrand", 45, true];
const armor: [string, number, boolean] = ["Dragon Scale Mail", 30, true];
const ring: [string, number, boolean] = ["Ring of Wisdom", 15, false];

const party: Array<[string, number]> = [
  ["Aldric", 5],
  ["Lyra", 3],
  ["Theron", 7],
];

console.log("=== Inventory ===");
console.log(`Items: ${items.join(", ")}`);
console.log(`Item count: ${items.length}`);
console.log(`Damage rolls: ${damageRolls.join(", ")}`);
console.log(`Total damage: ${totalDamage}`);

console.log("=== Equipment Slots ===");
console.log(`Weapon: ${weapon[0]} (ATK: ${weapon[1]}, Equipped: ${weapon[2]})`);
console.log(`Armor: ${armor[0]} (DEF: ${armor[1]}, Equipped: ${armor[2]})`);
console.log(`Ring: ${ring[0]} (BONUS: ${ring[1]}, Equipped: ${ring[2]})`);

console.log("=== Party Members ===");
for (const [name, level] of party) {
  console.log(`${name} (Level ${level})`);
}
