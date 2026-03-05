import { Mage } from '../characterClasses/mage.js'
import { Fighter } from '../characterClasses/fighter.js'
import { Barbarian } from '../characterClasses/barbarian.js'
import { Ranger } from '../characterClasses/ranger.js'
import { Rogue } from '../characterClasses/rogue.js'
import { getWeapon } from './weaponSystem.js'

export default class CharacterFactory {
    static create(classType, name) {
        let character;
        
        switch (classType) {
            case 'mage':
                character = new Mage(name);
                break;
            case 'fighter':
                character = new Fighter(name);
                break;
            case 'barbarian':
                character = new Barbarian(name);
                break;
            case 'ranger':
                character = new Ranger(name);
                break;
            case 'rogue':
                character = new Rogue(name);
                break;
            default:
                throw new Error(`Unknown class type ${classType}`);
        }
        
        // Assign starting weapons based on class
        const startingWeapons = {
            'mage': ['staff', 'dagger'],
            'fighter': ['two_handed_sword', 'dagger'],
            'ranger': ['bow', 'one_handed_sword'],
            'rogue': ['one_handed_sword', 'dagger'],
            'barbarian': ['two_handed_axe', 'dagger']
        };
        
        // Set inventory
        character.inventory = startingWeapons[classType] || ['dagger'];
        
        // Equip first weapon
        const firstWeaponData = getWeapon(character.inventory[0]);
        character.weapon = firstWeaponData;

        // Assign ALL talents (passive + active) for the class
        const classTalents = {
            fighter:   ['fighter_power_strike', 'fighter_defender', 'fighter_toughness',
                        'fighter_whirlwind_attack', 'fighter_shield_bash', 'fighter_battle_cry',
                        'fighter_parry', 'fighter_second_wind'],
            mage:      ['mage_spell_focus', 'mage_mana_boost', 'mage_arcane_resistance'],
            rogue:     ['rogue_backstab', 'rogue_evasion', 'rogue_agility',
                        'rogue_stunning_arrow', 'rogue_shadow_step', 'rogue_poison_dagger',
                        'rogue_dodge', 'rogue_dual_strike', 'rogue_killing_blow'],
            ranger:    ['ranger_marksman', 'ranger_scout', 'ranger_hardiness',
                        'ranger_multi_shot', 'ranger_trap_master', 'ranger_camouflage'],
            barbarian: ['barbarian_rage', 'barbarian_toughness', 'barbarian_resilience',
                        'barbarian_earth_shatter', 'barbarian_berserk', 'barbarian_frenzy',
                        'barbarian_war_cry', 'barbarian_iron_skin'],
        };
        character.talents = classTalents[classType] || ['fighter_power_strike'];

        // Assign starting spells for mage class
        if (classType === 'mage') {
            character.spells = [
                'magic_missile', 'fireball', 'lightning_bolt', 'frost_bolt',
                'heal', 'healing_word', 'mage_armor', 'teleport',
                'blindness', 'tig', 'segfault', 'memory_leak',
                'silence', 'chain_lightning', 'mirror_image', 'fork_bomb',
            ];
        }
        
        return character;
    }
}
