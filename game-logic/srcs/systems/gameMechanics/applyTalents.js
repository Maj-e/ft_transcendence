import { getTalent } from "./talentSystem.js"

/*
**  Iterates over the talents of the character and applies
**  the corresponding bonus to the appropriate stat
*/
export function applyTalents(character) {
    for (const talentId of character.talents) {
        const talent = getTalent(talentId);

        for (const stat in talent.effects) {
            character[stat] += talent.effects[stat];
        }
    }
}