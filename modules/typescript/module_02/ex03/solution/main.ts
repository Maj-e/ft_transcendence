// Exercise 03 — The Alchemist's Transformations (Solution)

// 1. Full Spell interface
interface Spell {
  name: string;
  school: string;
  costMP: number;
  costAP: number;
  cooldown: number;
  target: string;
  description: string;
}

// 2. Pick — only name and school
type SpellPreview = Pick<Spell, "name" | "school">;

// 3. Omit — everything except cooldown
type SpellWithoutCooldown = Omit<Spell, "cooldown">;

// 4. Partial — all properties optional
type SpellUpdate = Partial<Spell>;

function updateSpell(spell: Spell, update: SpellUpdate): Spell {
  return { ...spell, ...update };
}

// 5. CharacterSheet with optional fields + Required version
interface CharacterSheet {
  name: string;
  class: string;
  level: number;
  hp: number;
  mp: number;
  str: number;
  dex: number;
  int: number;
  guild?: string;
  title?: string;
}

type CompleteCharacterSheet = Required<CharacterSheet>;

// 6. Record types
type DamageResistances = Record<string, number>;
type InventoryCount = Record<string, number>;

// 7. Readonly config
interface GameConfig {
  maxPlayers: number;
  turnTime: number;
  mapSize: number;
}

type ImmutableGameConfig = Readonly<GameConfig>;

// 8. Combined utility types
interface Hero {
  name: string;
  class: string;
  level: number;
  hp: number;
  mp: number;
}

type CharacterSummary = Partial<Pick<Hero, "name" | "class" | "level">>;

// --- Data & Output ---

const fireball: Spell = {
  name: "Fireball",
  school: "fire",
  costMP: 3,
  costAP: 2,
  cooldown: 3,
  target: "area",
  description: "Deal 5 magic damage to target and nearby enemies.",
};

console.log("=== Full Spell ===");
console.log(`${fireball.name} [${fireball.school}] — Cost: ${fireball.costMP} MP, ${fireball.costAP} AP — CD: ${fireball.cooldown} — Target: ${fireball.target}`);
console.log(fireball.description);

// Pick
console.log("=== Pick: Spell Preview (name + school only) ===");
const previews: SpellPreview[] = [
  { name: "Fireball", school: "fire" },
  { name: "Lightning Bolt", school: "lightning" },
  { name: "Heal", school: "heal" },
];
for (const p of previews) {
  console.log(`${p.name} (${p.school})`);
}

// Omit
console.log("=== Omit: Spell Without Cooldown ===");
const noCd: SpellWithoutCooldown = {
  name: "Fireball",
  school: "fire",
  costMP: 3,
  costAP: 2,
  target: "area",
  description: "Deal 5 magic damage to target and nearby enemies.",
};
console.log(`${noCd.name} [${noCd.school}] — Cost: ${noCd.costMP} MP, ${noCd.costAP} AP — Target: ${noCd.target}`);

// Partial
console.log("=== Partial: Spell Update ===");
console.log(`Before: ${fireball.name} — Cost: ${fireball.costMP} MP, CD: ${fireball.cooldown}`);
const updated = updateSpell(fireball, { costMP: 5, cooldown: 4 });
console.log(`After update (costMP: 5, cooldown: 4): ${updated.name} — Cost: ${updated.costMP} MP, CD: ${updated.cooldown}`);

// Required
console.log("=== Required: Complete Character Sheet ===");
const completeSheet: CompleteCharacterSheet = {
  name: "Aldric",
  class: "Paladin",
  level: 10,
  hp: 120,
  mp: 40,
  str: 18,
  dex: 12,
  int: 10,
  guild: "Order of the Silver Dawn",
  title: "Dragon Slayer",
};
console.log(`${completeSheet.name} the ${completeSheet.class} (Level ${completeSheet.level})`);
console.log(`HP: ${completeSheet.hp} | MP: ${completeSheet.mp} | STR: ${completeSheet.str} | DEX: ${completeSheet.dex} | INT: ${completeSheet.int}`);
console.log(`Guild: ${completeSheet.guild} | Title: ${completeSheet.title}`);

// Record
console.log("=== Record: Damage Resistances ===");
const dragonResist: DamageResistances = {
  fire: 90,
  ice: 20,
  lightning: 50,
  physical: 60,
  magic: 30,
};
console.log("Dragon resistances:");
for (const [type, pct] of Object.entries(dragonResist)) {
  console.log(`  ${type}: ${pct}%`);
}

console.log("=== Record: Inventory Count ===");
const inventory: InventoryCount = {
  "Health Potion": 5,
  "Mana Potion": 3,
  "Elixir": 1,
  "Antidote": 2,
};
console.log("Aldric's bags:");
for (const [item, count] of Object.entries(inventory)) {
  console.log(`  ${item}: ${count}`);
}

// Readonly
console.log("=== Readonly: Immutable Config ===");
const config: ImmutableGameConfig = {
  maxPlayers: 4,
  turnTime: 30,
  mapSize: 20,
};
// config.maxPlayers = 8;  // ❌ Cannot assign to 'maxPlayers' because it is read-only
console.log(`Game config: maxPlayers=${config.maxPlayers}, turnTime=${config.turnTime}, mapSize=${config.mapSize}`);

// Combined
console.log("=== Combining Utility Types ===");
const summary: CharacterSummary = {
  name: "Aldric",
  class: "Paladin",
  // level is optional — not set
};
console.log("Character Summary (Pick + Partial):");
console.log(`  Name: ${summary.name}`);
console.log(`  Class: ${summary.class}`);
console.log(`  Level: ${summary.level ?? "not set"}`);
