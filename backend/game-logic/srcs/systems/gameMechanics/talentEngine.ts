import { getTalent } from "./talentSystem.js";
import { BaseClass } from "../characterClasses/BaseClass.js";
import { rolld20, getDistance } from "./mechanics.js";

export function applyTalents(character: BaseClass){
    // Reset all Bonuses before recalculating
    resetTalentBonuses(character);

    for (const talentId of character.talents) {
        const talent = getTalent(talentId);

        // Skip talents that don't belong to this class
        if (!isTalentValidForClass(character, talent)) continue;

        // Skip active talents — they are triggered manually, not applied passively
        if (talent.type === "active") continue;

        for (const stat in talent.effects) {
            const key = stat as keyof typeof character.bonuses;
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
export function activateTalent(activeCharacter: BaseClass, characters: BaseClass[], action: any) {
    if (!activeCharacter.talents.includes(action.talentId))
        return { success: false, message: "The character doesn't have talent: " + action.talentId };

    const talent = getTalent(action.talentId);
    if (!talent)
        return { success: false, message: "Talent not found: " + action.talentId };

    if (talent.type !== "active")
        return { success: false, message: "Talent is passive and cannot be activated: " + action.talentId };

    // Cooldown check
    if (((activeCharacter.cooldowns as Record<string, number>)[action.talentId] ?? 0) > 0)
        return { success: false, message: "Talent is on cooldown" };

    // Resolve targets
    const targets = resolveTalentTargets(talent, activeCharacter, characters, action);
    if (!targets || targets.length === 0)
        return { success: false, message: "No valid targets" };

    // Apply effects to each target and collect the log
    const effectsLog: any[] = [];
    for (const target of targets) {
        const applied = applyTalentEffects(activeCharacter, target, talent);
        effectsLog.push({
            target: (target as any).name,
            targetId: (target as any).id,
            effects: applied
        });
    }

    // Set cooldown and mark action committed
    (activeCharacter.cooldowns as Record<string, number>)[action.talentId] = talent.cooldown ?? 0;
    activeCharacter.hasCommitted = false;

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
function resolveTalentTargets(talent: any, caster: BaseClass, characters: BaseClass[], action: any): BaseClass[] {
    const range: number | null = talent.range ?? null;

    switch (talent.target) {
        case "self":
            return [caster];

        case "ally":
            if (!action.targetId) return [];
            if (action.targetId === (caster as any).id) return [caster];
            return characters.filter((p: any) =>
                p.id === action.targetId &&
                p.id !== (caster as any).id &&
                !p.isDead &&
                p.teamId != null && (caster as any).teamId != null && p.teamId === (caster as any).teamId &&
                (range === null || getDistance(caster, p) <= range)
            );

        case "enemy":
            if (!action.targetId) return [];
            return characters.filter((p: any) =>
                p.id === action.targetId &&
                p.id !== (caster as any).id &&
                !p.isDead &&
                (p.teamId == null || (caster as any).teamId == null || p.teamId !== (caster as any).teamId) &&
                (range === null || getDistance(caster, p) <= range)
            );

        case "area": {
            // Hit all enemies within range (default: 1 tile = adjacent)
            const effectiveRange = range ?? 1;
            return characters.filter((p: any) =>
                p.id !== (caster as any).id &&
                !p.isDead &&
                (p.teamId == null || (caster as any).teamId == null || p.teamId !== (caster as any).teamId) &&
                getDistance(caster, p) <= effectiveRange
            );
        }

        case "aoe_ally":
            // Buff caster + all alive allies (e.g. Battle Cry)
            return characters.filter((p: any) =>
                !p.isDead &&
                (p.id === (caster as any).id ||
                    (p.teamId != null && (caster as any).teamId != null && p.teamId === (caster as any).teamId))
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
function applyTalentEffects(caster: BaseClass, target: BaseClass, talent: any): any {
    const effects = talent.effects;
    const appliedEffects: any = {};

    // --- Melee damage (physical, uses caster's meleeAttack vs target's armorClass) ---
    if (effects.meleeDamage) {
        const rollResult = caster.meleeAttack + rolld20();
        const hit = rollResult >= (target as any).armorClass;
        if (hit) {
            target.takeDamage(effects.meleeDamage.amount);
        }
        appliedEffects.meleeDamage = {
            amount: hit ? effects.meleeDamage.amount : 0,
            roll: rollResult,
            armorClass: (target as any).armorClass,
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
        (target as any).buffs.push({ ...effects.buff, remaining: duration, type: "buff" });
        (target as any).bonuses = (target as any).bonuses || {};
        if (effects.buff.ac)     (target as any).bonuses.armor    = ((target as any).bonuses.armor    || 0) + effects.buff.ac;
        if (effects.buff.armor)  (target as any).bonuses.armor    = ((target as any).bonuses.armor    || 0) + effects.buff.armor;
        if (effects.buff.melee)  (target as any).bonuses.melee    = ((target as any).bonuses.melee    || 0) + effects.buff.melee;
        if (effects.buff.ranged) (target as any).bonuses.ranged   = ((target as any).bonuses.ranged   || 0) + effects.buff.ranged;
        if (effects.buff.mov)    (target as any).bonuses.movement = ((target as any).bonuses.movement || 0) + effects.buff.mov;
        appliedEffects.buff = effects.buff;
    }

    // --- Debuff ---
    if (effects.debuff) {
        const duration = effects.debuff.duration ?? 1;
        (target as any).buffs.push({ ...effects.debuff, remaining: duration, type: "debuff" });
        (target as any).bonuses = (target as any).bonuses || {};
        if (effects.debuff.mov)    (target as any).bonuses.movement = ((target as any).bonuses.movement || 0) + effects.debuff.mov;
        if (effects.debuff.armor)  (target as any).bonuses.armor    = ((target as any).bonuses.armor    || 0) + effects.debuff.armor;
        if (effects.debuff.melee)  (target as any).bonuses.melee    = ((target as any).bonuses.melee    || 0) + effects.debuff.melee;
        if (effects.debuff.ranged) (target as any).bonuses.ranged   = ((target as any).bonuses.ranged   || 0) + effects.debuff.ranged;
        appliedEffects.debuff = effects.debuff;
    }

    return appliedEffects;
}

function resetTalentBonuses(character: BaseClass) {
    for (const stat in character.bonuses) {
        const key = stat as keyof typeof character.bonuses;
        character.bonuses[key] = 0;
    }
}

function isTalentValidForClass(character: BaseClass, talent: any) {
    // character.className will be set in each subclass (mage, fighter...)
    return talent.class === character.className;
}

function recalcDerivedStats(character: BaseClass) {
    // Update currentHP to reflect macHP with bonuses
    character.currentHP = character.maxHP;

    //Update magic points if bonus exists
    if (character.bonuses.magicPoints !== undefined) {
        character.currentMagicPoints = character.baseMagicPoints + character.bonuses.magicPoints; // 10 y base from BaseClass
    }
}