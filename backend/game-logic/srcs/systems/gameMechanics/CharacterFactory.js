import { Mage } from '../characterClasses/mage.js'
import { Fighter } from '../characterClasses/fighter.js'
import { Barbarian } from '../characterClasses/barbarian.js'
import { Ranger } from '../characterClasses/ranger.js'
import { Rogue } from '../characterClasses/rogue.js'

export default class CharacterFactory {
    static create(classType, name) {
        switch (classType) {
            case 'mage':
                return new Mage(name);
            case 'fighter':
                return new Fighter(name);
            case 'barbarian':
                return new Barbarian(name);
            case 'ranger':
                return new Ranger(name); 
            case 'rogue':
                return new Rogue(name);
            default:
                throw new Error(`Unknown class type ${classType}`);
        }
    }
}
