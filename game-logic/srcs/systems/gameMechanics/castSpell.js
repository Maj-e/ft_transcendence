import { getSpell } from "./spellSystem.js";
import { applyBuffs } from "./applyBuffs.js";

export function castSpell(caster, target, spellId) {
    
    const spell = getSpell(spellId);
    if (!spell) return false;

    // Has spell?
    if (!caster.spells.includes(spellId))
        return false;

    // Cooldown?
    if (caster.cooldowns[spellId] > 0)
        return false;

    // AP cost
    if (caster.actionPoints < spell.costAP)
        return false;

    // MP cost
    if (spell.costMP && caster.magicPoints < spell.costMP)
        return false;

    // Pay cost
    caster.actionPoints -= spell.costMP;
    if (spell.costMP)
        caster.magicPoints -= spell.costMP;

    // Apply effects
    applySpellEffects(caster, target, spell);

    // Set cooldown
    caster.cooldowns[spellId] = spell.cooldown;

    return true;
}

function applySpellEffects(caster, target, spell) {
    const effects = spell.effects;

    if (effects.damage)
        target.takeDamage(effects.damage.amount);

    if (effects.heal)
        target.heal(effects.heal);

    if (effects.buff)
        applyBuffs(target, effects.buff);

    if (effects.debuff)
        applyBuffs(target, effects.debuff);
}