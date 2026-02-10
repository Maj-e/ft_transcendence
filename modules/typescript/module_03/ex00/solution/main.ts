// Exercise 00 — The Arcane Codex (Solution)

// --- Type Definitions ---

type Direction = "north" | "south" | "east" | "west";

interface Position {
  x: number;
  y: number;
  facing: Direction;
}

type WeaponType = "melee" | "ranged";
type Handedness = "one" | "two";
type AttackSkill = "melee" | "ranged";

interface Weapon {
  id: string;
  name: string;
  type: WeaponType;
  handedness: Handedness;
  range: number;
  attackSkill: AttackSkill;
}

type SpellSchool = "fire" | "ice" | "lightning" | "arcane" | "heal" | "control";
type SpellTarget = "self" | "enemy" | "ally" | "area";
type CharacterClass = "fighter" | "mage" | "ranger" | "rogue" | "barbarian";

interface Spell {
  id: string;
  name: string;
  class: CharacterClass;
  costMP: number;
  costAP: number;
  cooldown: number;
  school: SpellSchool;
  target: SpellTarget;
  description: string;
}

interface Buff {
  name: string;
  duration: number;
}

interface GamePlayer {
  id: string;
  name: string;
  class: CharacterClass;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  ap: number;
  ac: number;
  position: Position;
  isAlive: boolean;
  weapon: Weapon;
  spells: Spell[];
  buffs: Buff[];
}

// --- Helper Functions ---

function calculateDistance(a: Position, b: Position): number {
  return Math.round(Math.sqrt((b.x - a.x) ** 2 + (b.y - a.y) ** 2));
}

function isMeleeWeapon(weapon: Weapon): boolean {
  return weapon.type === "melee";
}

function isClassSpell(spell: Spell, charClass: CharacterClass): boolean {
  return spell.class === charClass;
}

// --- Game Data ---

const sword: Weapon = {
  id: "one_handed_sword",
  name: "One-Handed Sword",
  type: "melee",
  handedness: "one",
  range: 1,
  attackSkill: "melee",
};

const bow: Weapon = {
  id: "bow",
  name: "Bow",
  type: "ranged",
  handedness: "two",
  range: 8,
  attackSkill: "ranged",
};

const staff: Weapon = {
  id: "staff",
  name: "Staff",
  type: "melee",
  handedness: "two",
  range: 1,
  attackSkill: "melee",
};

const fireball: Spell = {
  id: "mage_fireball",
  name: "Fireball",
  class: "mage",
  costMP: 3,
  costAP: 2,
  cooldown: 3,
  school: "fire",
  target: "area",
  description: "Deal 5 magic damage to target and nearby enemies.",
};

const heal: Spell = {
  id: "mage_heal",
  name: "Heal",
  class: "mage",
  costMP: 6,
  costAP: 2,
  cooldown: 3,
  school: "heal",
  target: "ally",
  description: "Restore 10 HP.",
};

const lightningBolt: Spell = {
  id: "mage_lightning_bolt",
  name: "Lightning Bolt",
  class: "mage",
  costMP: 3,
  costAP: 2,
  cooldown: 2,
  school: "lightning",
  target: "enemy",
  description: "Deal 6 magic damage.",
};

const aldric: GamePlayer = {
  id: "P1",
  name: "Aldric",
  class: "fighter",
  hp: 30,
  maxHp: 30,
  mp: 5,
  maxMp: 5,
  ap: 6,
  ac: 14,
  position: { x: 3, y: 5, facing: "north" },
  isAlive: true,
  weapon: sword,
  spells: [],
  buffs: [
    { name: "Shield of Faith", duration: 2 },
    { name: "Battle Rage", duration: 3 },
  ],
};

const lyra: GamePlayer = {
  id: "P2",
  name: "Lyra",
  class: "mage",
  hp: 20,
  maxHp: 20,
  mp: 15,
  maxMp: 15,
  ap: 4,
  ac: 10,
  position: { x: 7, y: 2, facing: "east" },
  isAlive: true,
  weapon: staff,
  spells: [fireball, heal, lightningBolt],
  buffs: [{ name: "Mage Armor", duration: 3 }],
};

// --- Output ---

console.log("=== Positions ===");
console.log(`Aldric stands at (${aldric.position.x}, ${aldric.position.y}) facing ${aldric.position.facing}`);
console.log(`Lyra stands at (${lyra.position.x}, ${lyra.position.y}) facing ${lyra.position.facing}`);
console.log(`Distance between heroes: ${calculateDistance(aldric.position, lyra.position)}`);

console.log("=== Weapons ===");
for (const w of [sword, bow]) {
  console.log(`${w.name}: ${w.type}, ${w.handedness}-handed, range ${w.range}, skill: ${w.attackSkill}`);
}

console.log("=== Spells ===");
for (const s of [fireball, heal, lightningBolt]) {
  console.log(`[${s.class}] ${s.name} (${s.school}) — ${s.costMP} MP, ${s.costAP} AP, CD: ${s.cooldown}`);
  console.log(`  Target: ${s.target} — ${s.description}`);
}

console.log("=== Game Players ===");
for (const p of [aldric, lyra]) {
  console.log(`[${p.id}] ${p.name} (${p.class}) — HP: ${p.hp}/${p.maxHp}, MP: ${p.mp}/${p.maxMp}, AP: ${p.ap}, AC: ${p.ac}`);
  console.log(`  Position: (${p.position.x}, ${p.position.y}) | Facing: ${p.position.facing} | Alive: ${p.isAlive}`);
  console.log(`  Weapon: ${p.weapon.name}`);
  console.log(`  Spells: ${p.spells.length > 0 ? p.spells.map((s) => s.name).join(", ") : "none"}`);
  console.log(`  Buffs: ${p.buffs.map((b) => `${b.name} (${b.duration} turns)`).join(", ")}`);
}

console.log("=== Validation ===");
console.log("All types compile correctly!");
console.log(`Weapon type guard: ${sword.name} is melee: ${isMeleeWeapon(sword)}`);
console.log(`Spell belongs to class: ${fireball.name} is mage spell: ${isClassSpell(fireball, "mage")}`);
console.log(`Player is alive: ${aldric.name} alive: ${aldric.isAlive}`);
