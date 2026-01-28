let talents = {}

export async function loadTalents() {
    const response = await fetch("/data/talents.json");
    talents = await response.json();
}

export function getTalent(id) {
    return talents[id];
}

