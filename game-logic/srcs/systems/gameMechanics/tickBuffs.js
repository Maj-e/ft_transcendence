export function tickBuffs(character) {
    character.buffs = character.buffs.filter(buff => {
        buff.remaining--;
        return buff.remaining > 0
    });
}