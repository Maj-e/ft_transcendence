// Exercise 03 — The Oracle's Discernment (Solution)

// === 1. typeof narrowing ===

function processValue(value: string | number | boolean): void {
  if (typeof value === "string") {
    console.log(`Processing string: "${value}" (length: ${value.length})`);
  } else if (typeof value === "number") {
    console.log(`Processing number: ${value} (doubled: ${value * 2})`);
  } else {
    console.log(`Processing boolean: ${value} (negated: ${!value})`);
  }
}

// === 2. Discriminated union with kind field ===

type Hero = {
  kind: "hero";
  name: string;
  class: string;
  level: number;
  hp: number;
};

type Monster = {
  kind: "monster";
  name: string;
  species: string;
  hp: number;
  damage: number;
};

type NPC = {
  kind: "npc";
  name: string;
  itemCount: number;
  friendly: boolean;
};

type GameEntity = Hero | Monster | NPC;

function describeEntity(entity: GameEntity): void {
  switch (entity.kind) {
    case "hero":
      console.log(`[HERO] ${entity.name} — ${entity.class} (Level ${entity.level}, HP: ${entity.hp})`);
      break;
    case "monster":
      console.log(`[MONSTER] ${entity.name} — ${entity.species} (HP: ${entity.hp}, Damage: ${entity.damage})`);
      break;
    case "npc":
      console.log(`[NPC] ${entity.name} sells ${entity.itemCount} items (friendly: ${entity.friendly})`);
      break;
  }
}

// === 3. Custom type guards ===

interface SpellCaster {
  name: string;
  spells: string[];
}

interface Attacker {
  name: string;
  damage: number;
  damageType: string;
}

type Combatant = SpellCaster | Attacker;

function isSpellCaster(c: Combatant): c is SpellCaster {
  return "spells" in c;
}

function describeCombatant(c: Combatant): void {
  if (isSpellCaster(c)) {
    console.log(`${c.name} can cast spells: ${c.spells.join(", ")}`);
  } else {
    console.log(`${c.name} attacks for ${c.damage} ${c.damageType} damage`);
  }
}

// === 4. Discriminated union with type field ===

type GameAction =
  | { type: "attack"; player: string; damage: number }
  | { type: "cast"; player: string; spell: string; cost: number }
  | { type: "move"; player: string; x: number; y: number }
  | { type: "defend"; player: string; defenseBonus: number };

function processAction(action: GameAction): void {
  switch (action.type) {
    case "attack":
      console.log(`[ATTACK] ${action.player} attacks for ${action.damage} damage`);
      break;
    case "cast":
      console.log(`[CAST] ${action.player} casts ${action.spell} (cost: ${action.cost} MP)`);
      break;
    case "move":
      console.log(`[MOVE] ${action.player} moves to (${action.x}, ${action.y})`);
      break;
    case "defend":
      console.log(`[DEFEND] ${action.player} raises defense by ${action.defenseBonus}`);
      break;
  }
}

// --- Testing ---

console.log("=== typeof Narrowing ===");
processValue("Hello, Adventurer!");
processValue(42);
processValue(true);
processValue("Dragon Slayer");

console.log("=== in Narrowing ===");
const entities: GameEntity[] = [
  { kind: "hero", name: "Aldric", class: "Paladin", level: 10, hp: 120 },
  { kind: "monster", name: "Goblin", species: "beast", hp: 30, damage: 8 },
  { kind: "hero", name: "Lyra", class: "Mage", level: 8, hp: 80 },
  { kind: "monster", name: "Dragon", species: "dragon", hp: 500, damage: 45 },
  { kind: "npc", name: "Merchant Galen", itemCount: 3, friendly: true },
];
for (const entity of entities) {
  describeEntity(entity);
}

console.log("=== Custom Type Guards ===");
const combatants: Combatant[] = [
  { name: "Aldric", spells: ["Fireball", "Heal"] },
  { name: "Goblin", damage: 8, damageType: "physical" },
  { name: "Lyra", spells: ["Lightning Bolt", "Shield"] },
  { name: "Dragon", damage: 45, damageType: "fire" },
];
for (const c of combatants) {
  describeCombatant(c);
}

console.log("=== Discriminated Unions ===");
const actions: GameAction[] = [
  { type: "attack", player: "Aldric", damage: 25 },
  { type: "cast", player: "Lyra", spell: "Fireball", cost: 3 },
  { type: "move", player: "Theron", x: 5, y: 3 },
  { type: "defend", player: "Aldric", defenseBonus: 5 },
];
for (const action of actions) {
  processAction(action);
}
