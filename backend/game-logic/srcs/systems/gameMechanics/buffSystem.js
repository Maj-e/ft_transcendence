let buffs = {};

/*
**  Reads buffs.json and stores all data in buffs
*/
export async function loadBuffs() {
    const response = await fetch("/data/buffs.json");
    buffs = await response.json();
}

/*
**  If the id exists within buffs, returns the appropriate buff object
*/
export function getBuff(id) {
    if (!Object.prototype.hasOwnProperty.call(buffs, id)) {
        throw new Error(`Buff with id "${id}" does not exist in buffs registry.`);
    }
    return buffs[id];
}