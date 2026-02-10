// Exercise 03 — The Shapeshifting Types (Solution)

type CharacterClass = "Fighter" | "Mage" | "Ranger" | "Rogue";
type DamageType = "physical" | "magic" | "fire" | "ice";
type AttackRange = "melee" | "ranged";

interface ClassInfo {
  name: CharacterClass;
  range: AttackRange;
  damageType: DamageType;
}

type LootDrop =
  | { type: "gold"; amount: number }
  | { type: "item"; name: string };

type BattleEvent =
  | { kind: "damage"; source: string; amount: number; damageType: DamageType }
  | { kind: "heal"; source: string; amount: number }
  | { kind: "buff"; name: string; duration: number };

type CreatureStatus = "alive" | "dead";

type Creature = {
  name: string;
  status: CreatureStatus;
  hp: number;
};

// --- Data ---

const classes: ClassInfo[] = [
  { name: "Fighter", range: "melee", damageType: "physical" },
  { name: "Mage", range: "ranged", damageType: "magic" },
  { name: "Ranger", range: "ranged", damageType: "physical" },
  { name: "Rogue", range: "melee", damageType: "physical" },
];

const loot: LootDrop[] = [
  { type: "gold", amount: 500 },
  { type: "item", name: "Enchanted Shield" },
  { type: "gold", amount: 150 },
  { type: "item", name: "Health Potion" },
];

const events: BattleEvent[] = [
  { kind: "damage", source: "Aldric", amount: 25, damageType: "physical" },
  { kind: "heal", source: "Lyra", amount: 30 },
  { kind: "buff", name: "Shield of Faith", duration: 3 },
  { kind: "damage", source: "Theron", amount: 18, damageType: "fire" },
];

const creatures: Creature[] = [
  { name: "Aldric", status: "alive", hp: 85 },
  { name: "Goblin", status: "dead", hp: 0 },
  { name: "Lyra", status: "alive", hp: 100 },
  { name: "Dragon", status: "alive", hp: 450 },
];

// --- Output ---

console.log("=== Character Classes ===");
for (const c of classes) {
  console.log(`${c.name}: ${c.range} (${c.damageType})`);
}

console.log("=== Loot Drops ===");
for (const drop of loot) {
  if (drop.type === "gold") {
    console.log(`Gold: ${drop.amount}`);
  } else {
    console.log(`Item: ${drop.name}`);
  }
}

console.log("=== Battle Log ===");
for (const event of events) {
  if (event.kind === "damage") {
    console.log(`[DAMAGE] ${event.source} deals ${event.amount} ${event.damageType} damage`);
  } else if (event.kind === "heal") {
    console.log(`[HEAL] ${event.source} restores ${event.amount} HP`);
  } else {
    console.log(`[BUFF] ${event.name} — Duration: ${event.duration} turns`);
  }
}

console.log("=== Status Check ===");
for (const creature of creatures) {
  console.log(`${creature.name}: ${creature.status} (HP: ${creature.hp})`);
}
