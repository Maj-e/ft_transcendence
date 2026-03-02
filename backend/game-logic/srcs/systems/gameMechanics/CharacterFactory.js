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

        // Assign default talent per class (matches frontend CLASS_DEFS)
        const defaultTalents = {
            fighter:   'fighter_power_strike',
            mage:      'mage_spell_focus',
            rogue:     'rogue_backstab',
            ranger:    'ranger_marksman',
            barbarian: 'barbarian_rage',
        };
        if (defaultTalents[classType]) {
            character.talents = [defaultTalents[classType]];
        }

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
