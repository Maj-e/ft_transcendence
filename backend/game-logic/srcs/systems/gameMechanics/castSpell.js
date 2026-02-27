import { getSpell } from "./spellSystem.js";
import { applyBuffs } from "./applyBuffs.js";
import { rolld20 } from "./mechanics.js";

/*
**  Cast a spell from the caster to target(s)
**  @param {BaseClass} caster - Character casting the spell
**  @param {BaseClass|BaseClass[]} target - Target character(s)
**  @paramn {string} spellId - Spell identifier
**  @returns {object|false} - Object with cast info or false if invalid
*/

export function castSpell(caster, players, action) {
    
    const spell = getSpell(action.spellId);
    if (!spell) {
        return { success: false, message: 'Spell not found' };
    }

    // Has spell?
    if (!caster.spells.includes(action.spellId)) {
        return { success: false, message: 'Caster doesn\'t know that spell' };
    }

    // Cooldown?
    if (caster.cooldowns[action.spellId] > 0) {
        return { success: false, message : 'Spell is on cooldown' };
    }


    // MP cost
    if (spell.costMP && caster.currentMagicPoints < spell.costMP){
        return { success: false, message: 'Not enough MP' };
    }

    // Pay costs
    if (spell.costMP) caster.currentMagicPoints -= spell.costMP;
    
    // Resolve targets
    const targets = resolveSpellTargets(spell, caster, players, action);
    if (!targets || targets.length === 0) {
        return { success: false, message: 'No valid targets' };
    }

    let targetsToAffect = null;
    let rollResult = null;
    if (spell.target !== "self" && spell.target !== "ally") {
        rollResult = caster.magic + rolld20();
        targetsToAffect = targets.filter(t => rollResult >= t.armorClass());
    } else {
        targetsToAffect = targets;
    }

    // Apply effects
    const effectsLog = [];
    targetsToAffect.forEach(t => {
        const applied = applySpellEffects(caster, t, spell);
        effectsLog.push({
            target: t.name,
            effects: applied,
            roll: rollResult,
            armorClass: t.armorClass()
        });
    });

    // Set cooldown
    caster.cooldowns[action.spellId] = spell.cooldown;
    caster.hasCommitted = true;

    return {
        success: true,
        caster: caster.name,
        spell: action.spellId,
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

function resolveSpellTargets(spell, caster, players, action) {
    switch (spell.target) {
        case "self":
            return [caster];
        case "ally":
            if (!action.targetId) return [];
            // In FFA (null teamId) there are no allies — require a real team
            return players.filter(p =>
                p.id === action.targetId &&
                p.id !== caster.id &&
                !p.isDead &&
                p.teamId != null && caster.teamId != null && p.teamId === caster.teamId
            );
        case "enemy":
            if (!action.targetId) return [];
            // In FFA (null teamId) everyone except self is an enemy
            return players.filter(p =>
                p.id === action.targetId &&
                p.id !== caster.id &&
                !p.isDead &&
                (p.teamId == null || caster.teamId == null || p.teamId !== caster.teamId)
            );
        case "area":
            if (!action.areaCenter) return [];
            const radius = spell.effects.aoeDamage?.radius || 1;
            return getPlayersInArea(action.areaCenter, radius, players);
        default:
            return [];
    }
}

function getPlayersInArea(center, radius, players) {
    return players.filter(player => {
        const dx = Math.abs(player.position.x - center.x);
        const dy = Math.abs(player.position.y - center.y);
        return (dx + dy <= radius);
    });
}