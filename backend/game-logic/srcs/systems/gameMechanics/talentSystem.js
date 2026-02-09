let talents = {}

/*
**  Reads talents.json and stores the data in talents.
*/
export async function loadTalents() {
    const response = await fetch("/data/talents.json");
    talents = await response.json();
}

/*
**  If the id provided is a valid talent, returns the appropriate
**  talent object.
*/
export function getTalent(id) {
    if (!Object.prototype.hasOwnProperty.call(talents, id)) {
        throw new Error(`Talent with id "${id}" does not exist in talents registry.`);
    }
    return talents[id];
}

