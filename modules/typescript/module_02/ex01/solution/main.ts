// Exercise 01 — The Guarded Fortress (Solution)

class Character {
  private hp: number;
  private maxHp: number;
  private mp: number;
  private maxMp: number;
  private inventory: string[] = [];
  protected level: number = 1;
  protected baseHp: number;
  protected baseMp: number;

  constructor(
    public name: string,
    public characterClass: string,
    baseHp: number,
    baseMp: number
  ) {
    this.baseHp = baseHp;
    this.baseMp = baseMp;
    this.hp = baseHp;
    this.maxHp = baseHp;
    this.mp = baseMp;
    this.maxMp = baseMp;
    console.log(`Created: ${name} the ${characterClass} (HP: ${baseHp}, MP: ${baseMp})`);
  }

  // Public methods
  public isAlive(): boolean {
    return this.hp > 0;
  }

  public getStatus(): string {
    return `${this.name} — Level: ${this.level}, Alive: ${this.isAlive()}`;
  }

  public takeDamage(amount: number): string {
    this.hp = Math.max(0, this.hp - amount);
    let result = `${this.name} takes ${amount} damage → HP: ${this.hp}/${this.maxHp}`;
    if (!this.isAlive()) {
      result += `\n${this.name} is dead!`;
    }
    return result;
  }

  public castHeal(target: string, amount: number, cost: number): string {
    if (!this.spendMp(cost)) {
      return `${this.name}: not enough MP for heal (need ${cost}, have ${this.mp})`;
    }
    return `${this.name} casts Heal on ${target} → restored ${amount} HP (MP: ${this.mp}/${this.maxMp})`;
  }

  public castDamageSpell(spellName: string, damage: number, damageType: string, cost: number): string {
    if (!this.spendMp(cost)) {
      return `${this.name}: not enough MP for ${spellName} (need ${cost}, have ${this.mp})`;
    }
    return `${this.name} casts ${spellName} → ${damage} ${damageType} damage! (MP: ${this.mp}/${this.maxMp})`;
  }

  public levelUp(): string {
    this.level++;
    this.maxHp += 10;
    this.maxMp += 5;
    this.hp = this.maxHp;
    this.mp = this.maxMp;
    return `${this.name} leveled up to ${this.level}! HP: ${this.hp}/${this.maxHp}, MP: ${this.mp}/${this.maxMp}`;
  }

  // Private methods
  private spendMp(amount: number): boolean {
    if (this.mp < amount) {
      return false;
    }
    this.mp -= amount;
    return true;
  }

  // Inventory methods (public interface to private data)
  public addItem(item: string): string {
    this.inventory.push(item);
    return `${this.name} picks up: ${item}`;
  }

  public useItem(item: string): string {
    const index = this.inventory.indexOf(item);
    if (index === -1) {
      return `${this.name} doesn't have: ${item}`;
    }
    this.inventory.splice(index, 1);
    return `${this.name} uses: ${item}`;
  }

  public showInventory(): string {
    return `${this.name}'s inventory (${this.inventory.length} items): ${this.inventory.join(", ")}`;
  }
}

// --- Testing ---

console.log("=== Character Creation ===");
const aldric = new Character("Aldric", "Paladin", 120, 40);
const lyra = new Character("Lyra", "Mage", 80, 100);

console.log("=== Public Access ===");
console.log(aldric.getStatus());
console.log(lyra.getStatus());

console.log("=== Combat ===");
console.log(aldric.takeDamage(30));
console.log(aldric.takeDamage(100));
console.log(lyra.castHeal("Lyra", 25, 5));
console.log(lyra.castDamageSpell("Fireball", 30, "fire", 10));
console.log(lyra.castDamageSpell("Meteor Storm", 100, "fire", 200));

console.log("=== Level Up ===");
console.log(aldric.levelUp());
console.log(aldric.levelUp());

console.log("=== Inventory (Private) ===");
console.log(aldric.addItem("Iron Sword"));
console.log(aldric.addItem("Health Potion"));
console.log(aldric.addItem("Shield"));
console.log(aldric.showInventory());
console.log(aldric.useItem("Health Potion"));
console.log(aldric.showInventory());
