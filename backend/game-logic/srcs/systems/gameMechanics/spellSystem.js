import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

// Get current file path (ESM equivalent of __dirname)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load spells data synchronously (same pattern as weaponSystem)
const spellsPath = path.join(__dirname, '../../../data/spells.json');
const spellsData = JSON.parse(readFileSync(spellsPath, 'utf8'));

const spells = {};
for (const spell of spellsData) {
    // Key by the full spellId (e.g. 'mage_magic_missile')
    spells[spell.spellId] = spell;
    // Also key by short name stripping class prefix (e.g. 'magic_missile')
    // so CharacterFactory's short IDs resolve correctly
    const short = spell.spellId.replace(/^(mage|fighter|ranger|rogue|barbarian)_/, '');
    if (short !== spell.spellId && !spells[short]) {
        spells[short] = spell;
    }
}

export function getSpell(spellId) {
    if (!Object.prototype.hasOwnProperty.call(spells, spellId)) {
        console.error(`[spellSystem] Spell "${spellId}" not found.`);
        return null;
    }
    return spells[spellId];
}

export function getAllSpells() {
    return spells;
}