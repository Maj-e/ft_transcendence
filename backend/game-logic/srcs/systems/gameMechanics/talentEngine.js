import { getTalent } from "./talentSystem.js";
import { BaseClass } from "../characterClasses/BaseClass.js";
import { rolld20, getDistance } from "./mechanics.js";

export function applyTalents(character){
    // Reset all Bonuses before recalculating
    resetTalentBonuses(character);

    for (const talentId of character.talents) {
        const talent = getTalent(talentId);

        // Skip talents that don't belong to this class
        if (!isTalentValidForClass(character, talent)) continue;

        // Skip active talents — they are triggered manually, not applied passively
        if (talent.type === "active") continue;

        for (const stat in talent.effects) {
            const key = stat;
            if (character.bonuses[key] === undefined)
                character.bonuses[key] = 0;

            character.bonuses[key] += talent.effects[stat];
        }
    }

    //Recalculate derived stats after applying bonuses
    recalcDerivedStats(character);
}

/*
**  Activate an active talent (non-mage abilities like Whirlwind, Shield Bash,
**  Battle Cry, Parry, Second Wind…).  Works like castSpell but uses physical
**  attack rolls and talent-specific effects instead of magic.
**
**  Expected action shape:
**    { talentId: string, targetId?: string, areaCenter?: {x,y} }
*/
export function activateTalent(activeCharacter, characters, action) {
    if (!activeCharacter.talents.includes(action.talentId))
        return { success: false, message: "The character doesn't have talent: " + action.talentId };

    const talent = getTalent(action.talentId);
    if (!talent)
        return { success: false, message: "Talent not found: " + action.talentId };

    if (talent.type !== "active")
        return { success: false, message: "Talent is passive and cannot be activated: " + action.talentId };

    // Cooldown check
    if ((activeCharacter.cooldowns[action.talentId] ?? 0) > 0)
        return { success: false, message: "Talent is on cooldown" };

    // Resolve targets
    const targets = resolveTalentTargets(talent, activeCharacter, characters, action);
    if (!targets || targets.length === 0)
        return { success: false, message: "No valid targets" };

    // Apply effects to each target and collect the log
    const effectsLog = [];
    for (const target of targets) {
        const applied = applyTalentEffects(activeCharacter, target, talent);
        effectsLog.push({
            target: target.name,
            targetId: target.id,
            effects: applied
        });
    }

    // Set cooldown and mark action committed
    activeCharacter.cooldowns[action.talentId] = talent.cooldown ?? 0;
    activeCharacter.hasCommitted = true;

    return {
        success: true,
        caster: activeCharacter.name,
        talent: action.talentId,
        targets: effectsLog
    };
}

/*
**  Resolve the list of valid targets for the talent depending on its
**  target type.  Mirrors the logic of resolveSpellTargets in castSpell.js.
*/
function resolveTalentTargets(talent, caster, characters, action) {
    const range = talent.range ?? null;

    switch (talent.target) {
        case "self":
            return [caster];

        case "ally":
            if (!action.targetId) return [];
            if (action.targetId === caster.id) return [caster];
            return characters.filter(p =>
                p.id === action.targetId &&
                p.id !== caster.id &&
                !p.isDead &&
                p.teamId != null && caster.teamId != null && p.teamId === caster.teamId &&
                (range === null || getDistance(caster, p) <= range)
            );

        case "enemy":
            if (!action.targetId) return [];
            return characters.filter(p =>
                p.id === action.targetId &&
                p.id !== caster.id &&
                !p.isDead &&
                (p.teamId == null || caster.teamId == null || p.teamId !== caster.teamId) &&
                (range === null || getDistance(caster, p) <= range)
            );

        case "area": {
            // Hit all enemies within range (default: 1 tile = adjacent)
            const effectiveRange = range ?? 1;
            return characters.filter(p =>
                p.id !== caster.id &&
                !p.isDead &&
                (p.teamId == null || caster.teamId == null || p.teamId !== caster.teamId) &&
                getDistance(caster, p) <= effectiveRange
            );
        }

        case "aoe_ally":
            // Buff caster + all alive allies (e.g. Battle Cry)
            return characters.filter(p =>
                !p.isDead &&
                (p.id === caster.id ||
                    (p.teamId != null && caster.teamId != null && p.teamId === caster.teamId))
            );

        default:
            return [];
    }
}

/*
**  Apply the talent effects to a single target.  Supported effect types:
**    meleeDamage  – physical attack (d20 + meleeAttack vs armorClass)
**    heal         – restore HP
**    buff         – push a timed buff and apply its immediate stat bonuses
**    debuff       – push a timed debuff and apply its immediate stat penalties
*/
function applyTalentEffects(caster, target, talent) {
    const effects = talent.effects;
    const appliedEffects = {};

    // --- Melee damage (physical, uses caster's meleeAttack vs target's armorClass) ---
    if (effects.meleeDamage) {
        const rollResult = caster.meleeAttack + rolld20();
        const hit = rollResult >= target.armorClass;
        if (hit) {
            target.takeDamage(effects.meleeDamage.amount);
        }
        appliedEffects.meleeDamage = {
            amount: hit ? effects.meleeDamage.amount : 0,
            roll: rollResult,
            armorClass: target.armorClass,
            hit
        };
    }

    // --- Heal ---
    if (effects.heal) {
        target.heal(effects.heal);
        appliedEffects.heal = effects.heal;
    }

    // --- Buff ---
    if (effects.buff) {
        const duration = effects.buff.duration ?? 1;
        target.buffs.push({ ...effects.buff, remaining: duration, type: "buff" });
        target.bonuses = target.bonuses || {};
        if (effects.buff.ac)     target.bonuses.armor    = (target.bonuses.armor    || 0) + effects.buff.ac;
        if (effects.buff.armor)  target.bonuses.armor    = (target.bonuses.armor    || 0) + effects.buff.armor;
        if (effects.buff.melee)  target.bonuses.melee    = (target.bonuses.melee    || 0) + effects.buff.melee;
        if (effects.buff.ranged) target.bonuses.ranged   = (target.bonuses.ranged   || 0) + effects.buff.ranged;
        if (effects.buff.mov)    target.bonuses.movement = (target.bonuses.movement || 0) + effects.buff.mov;
        appliedEffects.buff = effects.buff;
    }

    // --- Debuff ---
    if (effects.debuff) {
        const duration = effects.debuff.duration ?? 1;
        target.buffs.push({ ...effects.debuff, remaining: duration, type: "debuff" });
        target.bonuses = target.bonuses || {};
        if (effects.debuff.mov)    target.bonuses.movement = (target.bonuses.movement || 0) + effects.debuff.mov;
        if (effects.debuff.armor)  target.bonuses.armor    = (target.bonuses.armor    || 0) + effects.debuff.armor;
        if (effects.debuff.melee)  target.bonuses.melee    = (target.bonuses.melee    || 0) + effects.debuff.melee;
        if (effects.debuff.ranged) target.bonuses.ranged   = (target.bonuses.ranged   || 0) + effects.debuff.ranged;
        appliedEffects.debuff = effects.debuff;
    }

    return appliedEffects;
}

function resetTalentBonuses(character) {
    for (const stat in character.bonuses) {
        const key = stat;
        character.bonuses[key] = 0;
    }
}

function isTalentValidForClass(character, talent) {
    // character.className will be set in each subclass (mage, fighter...)
    return talent.class === character.className;
}

function recalcDerivedStats(character) {
    // Update currentHP to reflect macHP with bonuses
    character.currentHP = character.maxHP;

    //Update magic points if bonus exists
    if (character.bonuses.magicPoints !== undefined) {
        character.magicPoints = character.baseMagicPoints + character.bonuses.magicPoints;
    }
}
