// Exercise 01 — The Enchanted Container (Solution)

// 1. Generic identity function
function identity<T>(value: T): T {
  return value;
}

// 2. Generic container class
class Container<T> {
  private items: T[] = [];
  readonly name: string;

  constructor(name: string) {
    this.name = name;
  }

  add(item: T): void {
    this.items.push(item);
    console.log(`[${this.name}] Added: ${item}`);
  }

  getAll(): T[] {
    return [...this.items];
  }

  first(): T | undefined {
    return this.items[0];
  }

  last(): T | undefined {
    return this.items[this.items.length - 1];
  }

  count(): number {
    return this.items.length;
  }
}

// 3. Generic Pair interface
interface Pair<K, V> {
  key: K;
  value: V;
}

// 4. Generic filter function
function filterBy<T>(items: T[], predicate: (item: T) => boolean): T[] {
  return items.filter(predicate);
}

// --- Testing ---

console.log("=== Generic Identity ===");
console.log(`String: ${identity<string>("Hello, Adventurer!")}`);
console.log(`Number: ${identity<number>(42)}`);
console.log(`Boolean: ${identity<boolean>(true)}`);

console.log("=== Generic Container ===");
const potionBag = new Container<string>("Potion Bag");
potionBag.add("Health Potion");
potionBag.add("Mana Potion");
potionBag.add("Elixir");
console.log(`${potionBag.name} contains ${potionBag.count()} items: ${potionBag.getAll().join(", ")}`);
console.log(`First: ${potionBag.first()}, Last: ${potionBag.last()}`);

const weaponRack = new Container<string>("Weapon Rack");
weaponRack.add("Sword");
weaponRack.add("Bow");
console.log(`${weaponRack.name} contains ${weaponRack.count()} items: ${weaponRack.getAll().join(", ")}`);

console.log("=== Generic Pair ===");
const weaponDamage: Pair<string, number> = { key: "Flamebrand", value: 45 };
const spellCost: Pair<string, number> = { key: "Fireball", value: 3 };
const heroLevel: Pair<string, number> = { key: "Aldric", value: 10 };

console.log(`Weapon: ${weaponDamage.key} → Damage: ${weaponDamage.value}`);
console.log(`Spell: ${spellCost.key} → Cost: ${spellCost.value} MP`);
console.log(`Hero: ${heroLevel.key} → Level: ${heroLevel.value}`);

console.log("=== Generic Filter ===");
interface WeaponInfo { name: string; damage: number; }
interface SpellInfo { name: string; costMP: number; }

const weapons: WeaponInfo[] = [
  { name: "Flamebrand", damage: 45 },
  { name: "Iron Dagger", damage: 12 },
  { name: "Thunder Hammer", damage: 38 },
  { name: "Wooden Staff", damage: 8 },
];

const spells: SpellInfo[] = [
  { name: "Fireball", costMP: 5 },
  { name: "Healing Word", costMP: 1 },
  { name: "Lightning Bolt", costMP: 4 },
  { name: "Shield", costMP: 2 },
];

const highDamage = filterBy(weapons, (w) => w.damage >= 30);
console.log(`High damage weapons: ${highDamage.map((w) => `${w.name} (${w.damage})`).join(", ")}`);

const cheapSpells = filterBy(spells, (s) => s.costMP <= 2);
console.log(`Cheap spells: ${cheapSpells.map((s) => `${s.name} (${s.costMP} MP)`).join(", ")}`);
