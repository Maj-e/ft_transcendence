// Exercise 02 — main.js (Solution)
// Import modules and build the spell system

import Spell from './spell.js';
import { SpellBook } from './spellBook.js';

console.log("=== Spell Library ===");

// Create spells
const fireball = new Spell("Fireball", "Fire", 30, 25);
const iceLance = new Spell("Ice Lance", "Ice", 22, 18);
const thunder = new Spell("Thunder Strike", "Lightning", 40, 35);
const heal = new Spell("Heal", "Holy", 25, 20);

// Display spells
console.log("--- Available Spells ---");
[fireball, iceLance, thunder, heal].forEach(s => console.log(s.describe()));

// Create spell book
const grimoire = new SpellBook("Arcane Grimoire");
grimoire.addSpell(fireball);
grimoire.addSpell(iceLance);
grimoire.addSpell(thunder);
grimoire.addSpell(heal);

console.log("--- Spell Book ---");
console.log(`Book: ${grimoire.name} (${grimoire.spells.length} spells)`);

// Cast all
console.log("--- Casting ---");
grimoire.castAll();

// Stats
console.log("--- Stats ---");
const stats = grimoire.getStats();
console.log(`Total spells: ${stats.totalSpells}`);
console.log(`Max damage spell: ${stats.maxDamageSpell} (${stats.maxDamage})`);
console.log(`Total MP cost: ${stats.totalMpCost}`);
