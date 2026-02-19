import { BaseClass } from "../characterClasses/BaseClass.js";
import { applyTalents } from "../gameMechanics/talentEngine.js";

import { Mage } from "../characterClasses/mage.js";
import { Fighter } from "../characterClasses/fighter.js";
import { Rogue } from "../characterClasses/rogue.js";
import { Ranger } from "../characterClasses/ranger.js";
import { Barbarian } from "../characterClasses/barbarian.js";

type CharacterClassName = "mage" | "fighter" | "rogue" | "ranger" | "barbarian";

interface CharacterCreationOptions {
    name: string;
    className: CharacterClassName;
    initialTalents?: string[];
}

/**
 * CharacterBuilder
 * Centralizes creation and configuration of a character
 */
export class CharacterBuilder {
    static createCharacter(options: CharacterCreationOptions): BaseClass {
        const { name, className, initialTalents = [] } = options;

        // 1. Instantiate corresponding class
        let character: BaseClass;
        switch (className) {
            case "mage":
                character = new Mage(name);
                break;
            case "fighter":
                character = new Fighter(name);
                break;
            case "rogue":
                character = new Rogue(name);
                break;
            case "ranger":
                character = new Ranger(name);
                break;
            case "barbarian":
                character = new Barbarian(name);
                break;
            default:
                throw new Error(`Unknown className "${className}"`);
        }

        // 2. Assign initial talents
        character.talents.push(...initialTalents);

        // 3. Apply talents anb recompute derived stats
        applyTalents(character);

        // 4. Return the character
        return character;
    }
}