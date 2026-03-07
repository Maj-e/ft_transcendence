import { applyTalents } from "./applyTalents.js";
import { applyBuffs } from "./applyBuffs.js";

/** Maximum values for stats after bonuses are applied (matches data/statLimits.ts). */
const STAT_LIMITS = {
    str: 10, dex: 10, con: 10, int: 10,
    melee: 5, ranged: 5, magic: 5,
};

/*
**  Calls applyTalents and applyBuffs to update a character stats
**  accordingly to the active buffs and talents, then clamps stats
**  to the defined limits.
*/
export function recomputeStats(character) {
    applyTalents(character);
    applyBuffs(character);

    // Enforce stat caps
    for (const [stat, max] of Object.entries(STAT_LIMITS)) {
        if (typeof character[stat] === 'number' && character[stat] > max) {
            character[stat] = max;
        }
    }
}