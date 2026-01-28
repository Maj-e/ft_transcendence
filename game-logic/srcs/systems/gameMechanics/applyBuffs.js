import { getBuff } from "./buffSystem.js"

export function applyBuffs(character) {
    for (const active of character.buffs) {
        const buff = getBuff(active.id);

        for (const stat in buff.effects) {
            character[stat] += buff.effects[stat];
        }
    }
}