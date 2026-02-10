// Exercise 02 — The Ancient Blueprints (Solution)

abstract class GameCharacter {
  protected hp: number;
  protected mp: number;
  protected atk: number;
  protected def: number;

  constructor(
    public name: string,
    public className: string,
    hp: number,
    mp: number,
    atk: number,
    def: number
  ) {
    this.hp = hp;
    this.mp = mp;
    this.atk = atk;
    this.def = def;
  }

  abstract specialAbility(): string;
  abstract getBattleCry(): string;

  basicAttack(target: string): string {
    return `${this.name} attacks ${target} for ${this.atk} physical damage`;
  }

  describe(): string {
    return `[${this.className}] ${this.name} — HP: ${this.hp}, MP: ${this.mp}, ATK: ${this.atk}, DEF: ${this.def}`;
  }
}

class Fighter extends GameCharacter {
  constructor(name: string) {
    super(name, "Fighter", 120, 20, 18, 15);
  }

  specialAbility(): string {
    return `Power Strike → Deals ${this.atk * 2} damage! (Cost: 5 MP)`;
  }

  getBattleCry(): string {
    return '"For honor and glory!"';
  }
}

class Mage extends GameCharacter {
  constructor(name: string) {
    super(name, "Mage", 70, 120, 8, 6);
  }

  specialAbility(): string {
    return `Arcane Blast → Deals 40 magic damage! (Cost: 15 MP)`;
  }

  getBattleCry(): string {
    return '"By the arcane arts!"';
  }

  basicAttack(target: string): string {
    return `${this.name} attacks ${target} for ${this.atk} magic damage`;
  }
}

class Ranger extends GameCharacter {
  constructor(name: string) {
    super(name, "Ranger", 90, 50, 14, 10);
  }

  specialAbility(): string {
    return `Rain of Arrows → Deals ${this.atk * 3} damage to all enemies! (Cost: 10 MP)`;
  }

  getBattleCry(): string {
    return '"Nature guides my aim!"';
  }
}

class Rogue extends GameCharacter {
  constructor(name: string) {
    super(name, "Rogue", 80, 40, 16, 8);
  }

  specialAbility(): string {
    return `Backstab → Deals ${this.atk * 3} critical damage! (Cost: 8 MP)`;
  }

  getBattleCry(): string {
    return '"You won\'t see me coming!"';
  }
}

// --- Testing ---

const party: GameCharacter[] = [
  new Fighter("Aldric"),
  new Mage("Lyra"),
  new Ranger("Theron"),
  new Rogue("Shadow"),
];

console.log("=== Character Roster ===");
for (const char of party) {
  console.log(char.describe());
  console.log(`  Special: ${char.specialAbility()}`);
  console.log(`  Battle Cry: ${char.getBattleCry()}`);
}

console.log("=== Combat Round ===");
for (const char of party) {
  console.log(char.basicAttack("Goblin"));
}

console.log("=== Special Abilities ===");
for (const char of party) {
  console.log(`${char.name} → ${char.specialAbility()}`);
}

console.log("=== Polymorphism ===");
console.log("Party battle cries:");
for (const char of party) {
  console.log(`  ${char.getBattleCry()}`);
}
