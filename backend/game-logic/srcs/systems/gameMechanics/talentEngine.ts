import { getTalent } from "./talentSystem.js";
import { BaseClass } from "../characterClasses/BaseClass.js";

export function applyTalents(character: BaseClass){
    // Reset all Bonuses before recalculating
    resetTalentBonuses(character);

    for (const talentId of character.talents) {
        const talent = getTalent(talentId);

        // Skip talents that don't belong to this class
        if (!isTalentValidForClass(character, talent)) continue;

        for (const stat in talent.effects) {
            const key = stat as keyof typeof character.bonuses;
            if (character.bonuses[key] === undefined)
                character.bonuses[key] = 0;

            character.bonuses[key] += talent.effects[stat];
        }
    }

    //Recalculate derived stats after applying bonuses
    recalcDerivedStats(character);
}

export  function activateTalent(activeCharacter: BaseClass, characters: BaseClass[], action: any) {
    if (!activeCharacter.talents.includes(action.talentId))
        return { success: false, message: "The caracter doesn't have talent" + action.name };

    // TO DO - Talent activation mechanics, need to define effect types (buff, bonuses, value increments...)
}

function resetTalentBonuses(character: BaseClass) {
    for (const stat in character.bonuses) {
        const key = stat as keyof typeof character.bonuses;
        character.bonuses[key] = 0;
    }
}

function isTalentValidForClass(character: BaseClass, talent: any) {
    // character.className will be set in each subclass (mage, fighter...)
    return talent.class === character.className;
}

function recalcDerivedStats(character: BaseClass) {
    // Update currentHP to reflect macHP with bonuses
    character.currentHP = character.maxHP;

    //Update magic points if bonus exists
    if (character.bonuses.magicPoints !== undefined) {
        character.magicPoints = character.baseMagicPoints + character.bonuses.magicPoints; // 10 y base from BaseClass
    }
}