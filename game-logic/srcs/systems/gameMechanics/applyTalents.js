import { getTalent } from "./talentSystem.js"

export function applyTalents(character) {
    for (const talentId of character.talents) {
        const talent = getTalent(talentId);

        for (const stat in talent.effects) {
            character[stat] += talent.effects[stat];
        }
    }
}