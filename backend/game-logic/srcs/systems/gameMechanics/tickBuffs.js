/*
** Processes temporary buffs on a character for each game tick.
** 
** This function:
** 1. Decrements the duration of each active buff by reducing its 'remaining' property by 1
** 2. Reverts stat bonuses/penalties for expired buffs
** 3. Automatically removes expired buffs (those with remaining <= 0) using filter
** 4. Updates the character's buff list with only the still-active buffs
** 
** Typically executed when a player's turn ends.
** 
** @param {Object} character - The character whose buffs need to be processed
*/
export function tickBuffs(character) {
    character.buffs = character.buffs.filter(buff => {
        buff.remaining--;
        if (buff.remaining <= 0) {
            // Revert stat changes when buff expires
            if (buff.ac && character.bonuses) {
                character.bonuses.armor    = (character.bonuses.armor    || 0) - buff.ac;
            }
            if (buff.armor && character.bonuses) {
                character.bonuses.armor    = (character.bonuses.armor    || 0) - buff.armor;
            }
            if (buff.mov && character.bonuses) {
                character.bonuses.movement = (character.bonuses.movement || 0) - buff.mov;
            }
            if (buff.melee && character.bonuses) {
                character.bonuses.melee    = (character.bonuses.melee    || 0) - buff.melee;
            }
            if (buff.ranged && character.bonuses) {
                character.bonuses.ranged   = (character.bonuses.ranged   || 0) - buff.ranged;
            }
            return false;
        }
        return true;
    });
}
