/*
** Processes temporary buffs on a character for each game tick.
** 
** This function:
** 1. Decrements the duration of each active buff by reducing its 'remaining' property by 1
** 2. Automatically removes expired buffs (those with remaining <= 0) using filter
** 3. Updates the character's buff list with only the still-active buffs
** 
** Typically executed on each game turn or time interval.
** 
** @param {Object} character - The character whose buffs need to be processed
*/
export function tickBuffs(character) {
    // Filter out expired buffs while decrementing remaining duration for each buff
    character.buffs = character.buffs.filter(buff => {
        buff.remaining--;
        return buff.remaining > 0
    });
}