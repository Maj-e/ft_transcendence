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

    // Handle teleport: move caster to the requested position
    if (talent.effects.teleport && action.areaCenter) {
        activeCharacter.position = { x: action.areaCenter.x, y: action.areaCenter.y };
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
**    ranged_aoe   – ranged AoE attack (d20 + rangedAttack vs armorClass)
**    trap         – flat damage + slow debuff
**    heal         – restore HP
**    buff         – push a timed buff and apply its immediate stat bonuses
**    debuff       – push a timed debuff and apply its immediate stat penalties
**    poison       – DoT that reduces str over time
**    stealth      – gives dex buff (evasion)
**    teleport     – move caster to target position (handled externally)
**    hp_loss      – self-damage per turn (e.g. berserk)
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

    // --- Ranged AoE damage ---
    if (effects.ranged_aoe) {
        const rollResult = caster.rangedAttack + rolld20();
        const hit = rollResult >= target.armorClass;
        if (hit) {
            target.takeDamage(effects.ranged_aoe);
        }
        appliedEffects.ranged_aoe = {
            amount: hit ? effects.ranged_aoe : 0,
            roll: rollResult,
            armorClass: target.armorClass,
            hit
        };
    }

    // --- Ranged single-target damage ---
    if (effects.rangedDamage) {
        const rollResult = caster.rangedAttack + rolld20();
        const hit = rollResult >= target.armorClass;
        if (hit) {
            target.takeDamage(effects.rangedDamage.amount);
        }
        appliedEffects.rangedDamage = {
            amount: hit ? effects.rangedDamage.amount : 0,
            roll: rollResult,
            armorClass: target.armorClass,
            hit
        };
    }

    // --- Trap: flat damage + slow ---
    if (effects.trap) {
        const dmg = effects.trap + Math.floor(Math.random() * 6) + 1 + Math.max(0, caster.dex - 5);
        target.takeDamage(dmg);
        const debuffDur = 2;
        target.buffs.push({ mov: -10, remaining: debuffDur, type: "debuff" });
        target.bonuses = target.bonuses || {};
        target.bonuses.movement = (target.bonuses.movement || 0) - 10;
        appliedEffects.trap = { damage: dmg, slow: true };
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
        if (effects.buff.str)    target.bonuses.str      = (target.bonuses.str      || 0) + effects.buff.str;
        if (effects.buff.dex)    target.bonuses.dex      = (target.bonuses.dex      || 0) + effects.buff.dex;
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

    // --- Poison ---
    if (effects.poison) {
        const duration = 3;
        target.buffs.push({ str: -1, remaining: duration, type: "debuff", poison: true });
        target.bonuses = target.bonuses || {};
        target.bonuses.str = (target.bonuses.str || 0) - 1;
        appliedEffects.poison = { duration };
    }

    // --- Stealth (dex buff = evasion) ---
    if (effects.stealth) {
        const duration = 2;
        target.buffs.push({ dex: 2, remaining: duration, type: "buff" });
        target.bonuses = target.bonuses || {};
        target.bonuses.dex = (target.bonuses.dex || 0) + 2;
        appliedEffects.stealth = { duration };
    }

    // --- Teleport (move caster to new position) ---
    if (effects.teleport) {
        appliedEffects.teleport = true;
    }

    // --- HP loss (berserk) ---
    if (effects.hp_loss) {
        const dur = effects.buff?.duration ?? 3;
        target.buffs.push({ remaining: dur, type: "debuff", hp_loss: effects.hp_loss });
        target.takeDamage(effects.hp_loss);
        appliedEffects.hp_loss = { amount: effects.hp_loss, duration: dur };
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
