import { applyTalents } from "./applyTalents.js";
import { applyBuffs } from "./applyBuffs.js";

export function recomputeStats(character) {
    applyTalents(character);
    applyBuffs(character);
}