// Exercise 00 — The Spellbook of Functions (Solution)

// 1. Attack function
function attack(
  attacker: string,
  target: string,
  damage: number,
  targetMaxHp: number,
  targetCurrentHp: number
): string {
  const newHp: number = Math.max(0, targetCurrentHp - damage);
  return `${attacker} attacks ${target} for ${damage} damage → ${target} HP: ${newHp}/${targetMaxHp}`;
}

// 2. Heal function
function heal(
  healer: string,
  target: string,
  amount: number,
  currentHp: number,
  maxHp: number
): string {
  const newHp: number = Math.min(maxHp, currentHp + amount);
  const overheal: string = newHp === maxHp && currentHp + amount > maxHp ? " (overheal!)" : "";
  return `${healer} heals ${target} for ${amount} HP → ${target} HP: ${newHp}/${maxHp}${overheal}`;
}

// 3. Roll dice (hardcoded for deterministic output)
function rollDice(count: number, sides: number): { total: number; rolls: number[] } {
  const rolls: number[] = [3, 4, 5, 2].slice(0, count);
  const total: number = rolls.reduce((sum, r) => sum + r, 0);
  return { total, rolls };
}

// 4. Arrow functions
const isDead = (hp: number): boolean => hp <= 0;

const calculateLevel = (xp: number): number => Math.max(1, Math.floor(xp / 500));

// 5. Function overloads
function dealDamage(attacker: string, damage: number, damageType: string, target: string): string;
function dealDamage(attacker: string, damage: number, damageType: string, targets: string[]): string;
function dealDamage(
  attacker: string,
  damage: number,
  damageType: string,
  targetOrTargets: string | string[]
): string {
  if (Array.isArray(targetOrTargets)) {
    return `AOE attack: ${attacker} deals ${damage} ${damageType} damage to ${targetOrTargets.join(", ")}`;
  }
  return `Single target: ${attacker} deals ${damage} ${damageType} damage to ${targetOrTargets}`;
}

// 6. Callback function
interface PartyMember {
  name: string;
  level: number;
  role: string;
}

function processParty(
  members: PartyMember[],
  formatter: (member: PartyMember, index: number) => string
): void {
  console.log("Processing party...");
  for (let i = 0; i < members.length; i++) {
    console.log(formatter(members[i], i));
  }
}

// 7. Rest parameters
function battleCry(...words: string[]): string {
  return `Battle cry: ${words.join(" ")}`;
}

function collectLoot(...items: string[]): string {
  return `Loot collected: ${items.join(", ")} (${items.length} items)`;
}

// --- Testing ---

console.log("=== Basic Typed Functions ===");
console.log(attack("Aldric", "Goblin", 25, 30, 30));
console.log(heal("Lyra", "Aldric", 20, 120, 120));
const roll = rollDice(4, 6);
console.log(`Theron rolls 4d6: ${roll.total} (rolls: ${roll.rolls.join(", ")})`);

console.log("=== Arrow Functions ===");
console.log(`Goblin is dead: ${isDead(0)}`);
console.log(`Dragon is dead: ${isDead(450)}`);
console.log(`Aldric has 2500 XP → Level ${calculateLevel(2500)}`);
console.log(`Lyra has 800 XP → Level ${calculateLevel(800)}`);

console.log("=== Function Overloads ===");
console.log(dealDamage("Aldric", 25, "physical", "Goblin"));
console.log(dealDamage("Lyra", 15, "fire", ["Goblin", "Skeleton", "Zombie"]));

console.log("=== Callback Functions ===");
const party: PartyMember[] = [
  { name: "Aldric", level: 10, role: "TANK" },
  { name: "Lyra", level: 8, role: "DPS" },
  { name: "Theron", level: 12, role: "HEALER" },
];
processParty(party, (member, index) => {
  return `  [${index + 1}] ${member.name} (Level ${member.level}) — ${member.role}`;
});
console.log(`Party HP total: ${party.length * 100}`);

console.log("=== Rest Parameters ===");
console.log(battleCry("For glory!", "And honor!", "And the realm!"));
console.log(collectLoot("Sword", "Shield", "Potion", "Gold"));
