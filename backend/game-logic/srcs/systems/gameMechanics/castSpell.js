import { getSpell } from "./spellSystem.js";
import { rolld20 } from "./mechanics.js";
import { getDistance, getManhattanDistance } from "./mechanics.js";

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

    // Range validation for area/teleport targeting points.
    // If no "range" is provided in JSON, casting remains unrestricted.
    const spellRange = resolveSpellRange(spell);
    if (action.areaCenter && spellRange !== null) {
        if (!isAreaCenterWithinRange(caster, action.areaCenter, spellRange)) {
            return { success: false, message: 'Target point out of spell range' };
        }
    }

    // Resolve targets BEFORE paying costs — don't waste MP if no valid targets
    const targets = resolveSpellTargets(spell, caster, players, action);
    if (!targets || targets.length === 0) {
        return { success: false, message: 'No valid targets' };
    }

    // Pay costs (after target validation so MP isn't wasted on failed casts)
    if (spell.costMP) caster.currentMagicPoints -= spell.costMP;

    // Handle teleport specially — moves caster, no AC roll needed
    if (spell.effects.teleport) {
        if (action.areaCenter) {
            caster.position = { x: action.areaCenter.x, y: action.areaCenter.y };
        }
        caster.cooldowns[action.spellId] = spell.cooldown;
        caster.hasCommitted = true;
        return {
            success: true,
            caster: caster.name,
            spell: action.spellId,
            targets: [{ target: caster.name, targetId: caster.id, effects: { teleport: true }, roll: null, armorClass: null }]
        };
    }

    let targetsToAffect = null;
    let d20roll = null;
    let attackMod = null;
    let rollResult = null;
    const alwaysHit = spell.effects.damage?.alwaysHit || spell.effects.aoeDamage?.alwaysHit || spell.effects.chainDamage?.alwaysHit;
    if (spell.target !== "self" && spell.target !== "ally" && !alwaysHit) {
        d20roll    = rolld20();
        attackMod  = caster.magicAttack ?? caster.magic ?? 0;
        rollResult = attackMod + d20roll;
        targetsToAffect = targets.filter(t => rollResult >= t.armorClass);
    } else {
        targetsToAffect = targets;
    }

    // Apply effects
    const effectsLog = [];
    targetsToAffect.forEach(t => {
        const applied = applySpellEffects(caster, t, spell);
        effectsLog.push({
            target: t.name,
            targetId: t.id,
            effects: applied,
            d20: d20roll,
            attackMod,
            roll: rollResult,
            armorClass: t.armorClass,
            hit: true,
        });
    });

    // Track targets that were in range but the roll didn't beat their AC (misses)
    if (d20roll !== null) {
        const hitIds = new Set(targetsToAffect.map(t => t.id));
        targets.filter(t => !hitIds.has(t.id)).forEach(t => {
            effectsLog.push({
                target: t.name,
                targetId: t.id,
                effects: null,
                d20: d20roll,
                attackMod,
                roll: rollResult,
                armorClass: t.armorClass,
                hit: false,
            });
        });
    }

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
        const duration = effects.buff.duration ?? 1;
        target.buffs.push({ ...effects.buff, remaining: duration, type: 'buff' });
        // Apply immediate stat bonuses (e.g., ac → bonuses.armor)
        target.bonuses = target.bonuses || {};
        if (effects.buff.ac) target.bonuses.armor = (target.bonuses.armor || 0) + effects.buff.ac;
        appliedEffects.buff = effects.buff;
    }

    if (effects.debuff) {
        const duration = effects.debuff.duration ?? 1;
        target.buffs.push({ ...effects.debuff, remaining: duration, type: 'debuff' });
        // Apply immediate stat penalties (e.g., mov → movement reduction)
        target.bonuses = target.bonuses || {};
        if (effects.debuff.mov) target.bonuses.movement = (target.bonuses.movement || 0) + effects.debuff.mov;
        appliedEffects.debuff = effects.debuff;
    }
    return appliedEffects;
}

function resolveSpellTargets(spell, caster, players, action) {
    const spellRange = resolveSpellRange(spell);

    switch (spell.target) {
        case "self":
            return [caster];
        case "ally":
            if (!action.targetId) return [];
            // Allow self-targeting for ally spells (e.g., heal self in FFA)
            if (action.targetId === caster.id) return [caster];
            // In team mode, require matching teamId
            return players.filter(p =>
                p.id === action.targetId &&
                p.id !== caster.id &&
                !p.isDead &&
                p.teamId != null && caster.teamId != null && p.teamId === caster.teamId &&
                isTargetWithinSpellRange(caster, p, spellRange)
            );
        case "enemy":
            if (!action.targetId) return [];
            // In FFA (null teamId) everyone except self is an enemy
            return players.filter(p =>
                p.id === action.targetId &&
                p.id !== caster.id &&
                !p.isDead &&
                (p.teamId == null || caster.teamId == null || p.teamId !== caster.teamId) &&
                isTargetWithinSpellRange(caster, p, spellRange)
            );
        case "area": {
            if (!action.areaCenter) return [];
            const eff = spell.effects ?? {};
            // fork_bomb: global flag → hit all enemies
            if (eff.aoeDamage?.global) {
                return players.filter(p => p.id !== caster.id && !p.isDead);
            }
            // chain_lightning: chainDamage.targets → pick N closest enemies
            if (eff.chainDamage?.targets) {
                const maxTargets = eff.chainDamage.targets;
                return players
                    .filter(p => p.id !== caster.id && !p.isDead)
                    .map(p => ({
                        player: p,
                        dist: Math.max(Math.abs(p.position.x - action.areaCenter.x), Math.abs(p.position.y - action.areaCenter.y)),
                    }))
                    .sort((a, b) => a.dist - b.dist)
                    .slice(0, maxTargets)
                    .map(e => e.player);
            }
            // Standard aoeDamage with radius
            const radius = eff.aoeDamage?.radius || 1;
            return getPlayersInArea(action.areaCenter, radius, players, caster.id);
        }
        default:
            return [];
    }
}

function getPlayersInArea(center, radius, players, excludeId) {
    return players.filter(player => {
        if (player.isDead) return false;
        if (excludeId != null && player.id === excludeId) return false;
        const dx = Math.abs(player.position.x - center.x);
        const dy = Math.abs(player.position.y - center.y);
        /* Use Chebyshev distance (max of dx,dy) so diagonals count the same
         * as orthogonal — consistent with movement and spell range checks. */
        return (Math.max(dx, dy) <= radius);
    });
}

function resolveSpellRange(spell) {
    if (typeof spell?.range !== 'number') return null;
    if (!Number.isFinite(spell.range) || spell.range < 0) return null;
    return spell.range;
}

function isTargetWithinSpellRange(caster, target, range) {
    if (range === null) return true;
    const distance = getDistance(caster, target);
    return distance <= range;
}

function isAreaCenterWithinRange(caster, center, range) {
    const distance = getManhattanDistance(caster.position, center);
    return distance <= range;
}
