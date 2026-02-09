import { getSpell } from "./spellSystem.js";
import { applyBuffs } from "./applyBuffs.js";

/*
**  Cast a spell from the caster to target(s)
**  @param {BaseClass} caster - Character casting the spell
**  @param {BaseClass|BaseClass[]} target - Target character(s)
**  @paramn {string} spellId - Spell identifier
**  @returns {object|false} - Object with cast info or false if invalid
*/

export function castSpell(caster, target, spellId) {
    
    const spell = getSpell(spellId);
    if (!spell) return false;

    // Has spell?
    if (!caster.spells.includes(spellId)) return false;

    // Cooldown?
    if (caster.cooldowns[spellId] > 0) return false;

    // AP cost
    if (caster.actionPoints < spell.costAP) return false;

    // MP cost
    if (spell.costMP && caster.magicPoints < spell.costMP) return false;

    // Pay costs
    caster.actionPoints -= spell.costAP;
    if (spell.costMP) caster.magicPoints -= spell.costMP;

    // Resolve targets
    let targets = [];
    switch (spell.target) {
        case "self":
            targets = [caster];
            break;
        case "ally":
        case "enemy":
            if (!Array.isArray(target)) targets = [target];
            else targets = target;
            break;
        case "area":
            if (!Array.isArray(target)) throw new Error("Area spells require an array of targets");
            targets = target;
            break;
        default:
            throw new Error(`Unknown target type: ${spell.target}`);
    }

    // Apply effects
    const effectsLog = [];
    targets.forEach(t => {
        const applied = applySpellEffects(caster, t, spell);
        effectsLog.push({ target: t.name, effects: applied });
    });

    // Set cooldown
    caster.cooldowns[spellId] = spell.cooldown;

    return {
        caster: caster.name,
        spell: spellId,
        targets: effectsLog
    };
}

function applySpellEffects(caster, target, spell) {
    const effects = spell.effects;
    const appliedEffects = {};

    if (effects.damage) {
        target.takeDamage(effects.damage.amount);
        appliedEffects.damage = effects.damage.amount;
    }

    if (effects.aoeDamage) {
        target.takeDamage(effects.aoeDamage.amount);
        appliedEffects.aoeDamage = effects.aoeDamage.amount;
    }

    if (effects.chainDamage) {
        target.takeDamage(effects.chainDamage.amount);
        appliedEffects.chainDamage = effects.chainDamage.amount;
    }

    if (effects.heal) {
        target.heal(effects.heal);
        appliedEffects.heal = effects.heal;
    }

    if (effects.buff) {
        applyBuffs(target, effects.buff);
        appliedEffects.buff = effects.buff;
    }

    if (effects.debuff) {
        applyBuffs(target, effects.debuff);
        appliedEffects.debuff = effects.debuff;
    }
    return appliedEffects;
}