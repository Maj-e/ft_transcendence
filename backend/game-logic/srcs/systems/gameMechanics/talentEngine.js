import { getTalent } from "./talentSystem.js";
import { BaseClass } from "../characterClasses/BaseClass.js";

export function applyTalents(character){
    // Reset all Bonuses before recalculating
    resetTalentBonuses(character);

    for (const talentId of character.talents) {
        const talent = getTalent(talentId);

        // Skip talents that don't belong to this class
        if (!isTalentValidForClass(character, talent)) continue;

        for (const stat in talent.effects) {
            const key = stat;
            if (character.bonuses[key] === undefined)
                character.bonuses[key] = 0;

            character.bonuses[key] += talent.effects[stat];
        }
    }

    //Recalculate derived stats after applying bonuses
    recalcDerivedStats(character);
}

export function activateTalent(activeCharacter, players, action) {
    if (!activeCharacter.talents.includes(action.talentId))
        return { success: false, message: "The character doesn't have talent " + action.talentId };

    // TODO - Talent activation mechanics, need to define effect types
    return { success: true, message: `Talent ${action.talentId} activated` };
}

function resetTalentBonuses(character) {
    for (const stat in character.bonuses) {
        const key = stat;
        character.bonuses[key] = 0;
    }
}

function isTalentValidForClass(character, talent) {
    // character.className will be set in each subclass (mage, fighter...)
    return talent.class === character.className;
}

function recalcDerivedStats(character) {
    // Update currentHP to reflect macHP with bonuses
    character.currentHP = character.maxHP;

    //Update magic points if bonus exists
    if (character.bonuses.magicPoints !== undefined) {
        character.magicPoints = character.baseMagicPoints + character.bonuses.magicPoints; // 10 y base from BaseClass
    }
}
