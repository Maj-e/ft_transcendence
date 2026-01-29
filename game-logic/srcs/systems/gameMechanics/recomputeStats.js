import { applyTalents } from "./applyTalents.js";
import { applyBuffs } from "./applyBuffs.js";

/*
**  Calls applyTalents and applyBuffs to update a character stats
**  accordingly to the active buffs and talents
*/
export function recomputeStats(character) {
    applyTalents(character);
    applyBuffs(character);
}