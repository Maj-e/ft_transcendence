let talents = {}

export async function loadTalents() {
    const response = await fetch("/data/talents.json");
    talents = await response.json();
}

export function getTalent(id) {
    if (!Object.prototype.hasOwnProperty.call(talents, id)) {
        throw new Error(`Talent with id "${id}" does not exist in talents registry.`);
    }
    return talents[id];
}

