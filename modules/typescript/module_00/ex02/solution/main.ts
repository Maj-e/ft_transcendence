// Exercise 02 — The Hero Interface (Solution)

interface Stats {
  str: number;
  dex: number;
  int: number;
}

interface Hero {
  name: string;
  class: string;
  level: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  stats: Stats;
}

interface Weapon {
  name: string;
  type: string;
  minDamage: number;
  maxDamage: number;
  range: number;
  twoHanded: boolean;
}

interface Spell {
  name: string;
  school: string;
  costMP: number;
  costAP: number;
  cooldown: number;
  target: string;
  description: string;
}

interface Quest {
  title: string;
  reward: { gold: number; xp: number };
  status: string;
  objectives: string[];
}

const hero: Hero = {
  name: "Aldric the Brave",
  class: "Paladin",
  level: 5,
  hp: 120,
  maxHp: 120,
  mp: 40,
  maxMp: 40,
  stats: { str: 18, dex: 12, int: 10 },
};

const weapon: Weapon = {
  name: "Flamebrand",
  type: "melee",
  minDamage: 8,
  maxDamage: 16,
  range: 1,
  twoHanded: false,
};

const spell: Spell = {
  name: "Fireball",
  school: "fire",
  costMP: 3,
  costAP: 2,
  cooldown: 3,
  target: "area",
  description: "Deal 5 magic damage to target and nearby enemies.",
};

const quest: Quest = {
  title: "Slay the Dragon Lord",
  reward: { gold: 5000, xp: 2500 },
  status: "active",
  objectives: [
    "Enter the dragon's lair",
    "Defeat the Dragon Lord",
    "Claim the treasure",
  ],
};

console.log("=== Hero ===");
console.log(`${hero.name} [${hero.class}] Lv.${hero.level}`);
console.log(`HP: ${hero.hp}/${hero.maxHp} | MP: ${hero.mp}/${hero.maxMp}`);
console.log(`STR: ${hero.stats.str} | DEX: ${hero.stats.dex} | INT: ${hero.stats.int}`);

console.log("=== Weapon ===");
console.log(`${weapon.name} (${weapon.type}) — Damage: ${weapon.minDamage}-${weapon.maxDamage}, Range: ${weapon.range}`);
console.log(`Two-handed: ${weapon.twoHanded}`);

console.log("=== Spell ===");
console.log(`${spell.name} [${spell.school}] — Cost: ${spell.costMP} MP, ${spell.costAP} AP`);
console.log(`Cooldown: ${spell.cooldown} turns`);
console.log(`Target: ${spell.target}`);
console.log(spell.description);

console.log("=== Quest ===");
console.log(quest.title);
console.log(`Reward: ${quest.reward.gold} gold, ${quest.reward.xp} XP`);
console.log(`Status: ${quest.status}`);
console.log(`Objectives: ${quest.objectives.join(", ")}`);
