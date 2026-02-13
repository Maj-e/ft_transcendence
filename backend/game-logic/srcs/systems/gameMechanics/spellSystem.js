let spells = {};

export async function loadSpells() {
    const response = await fetch("/data/spells.json");
    const data = await response.json();

    for (const spell of data) {
        spells[spell.id] = spell;
    }
}

export function getSpell(id) {
    if (!Object.prototype.hasOwnProperty.call(spells, id)) {
        throw new Error(`Spell with id "${id}" does not exist in spells registry.`);
    }
    return spells[id];
}