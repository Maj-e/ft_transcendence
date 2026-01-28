import { viewportResolution } from "three/src/nodes/TSL.js";
import { getBuff } from "./buffSystem.js"

/*
**  Iterates over the active buffs of the character and applies
**  the corresponding bonus/penalty to the appropriate stat
*/
export function applyBuffs(character) {
    for (const active of character.buffs) {
        const buff = getBuff(active.id);

        for (const stat in buff.effects) {
            character[stat] += buff.effects[stat];
        }
    }
}