let spells = {};

export async function loadSpells() {
    const response = await fetch("/data/spells.json");
    const data = await response.json();

    for (const spell of data) {
        spells[spell.spellId] = spell;
    }
}

export function getSpell(spellId) {
    if (!Object.prototype.hasOwnProperty.call(spells, spellId)) {
        throw new Error(`Spell with spellId "${spellId}" does not exist in spells registry.`);
    }
    return spells[spellId];
}