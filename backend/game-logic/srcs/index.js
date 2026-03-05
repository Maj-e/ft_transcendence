// game-logic/src/index.js
export { default as TurnManager } from './systems/gameMechanics/turnManager.js';
export { default as CharacterFactory } from './systems/gameMechanics/CharacterFactory.js';
export { BaseClass } from './systems/characterClasses/BaseClass.js';
export { Mage } from './systems/characterClasses/mage.js';
export { Fighter } from './systems/characterClasses/fighter.js';
export { Barbarian } from './systems/characterClasses/barbarian.js';
export { Rogue } from './systems/characterClasses/rogue.js';
export { Ranger } from './systems/characterClasses/ranger.js';
export { map } from '../maps/empty_map.js';
export { getWeapon, getAllWeapons, getWeaponIds, weaponExists } from './systems/gameMechanics/weaponSystem.js';
export { applyTalents } from './systems/gameMechanics/talentEngine.js';
export { getTalent, loadTalentsFromData } from './systems/gameMechanics/talentSystem.js';
export { getSpell, getAllSpells } from './systems/gameMechanics/spellSystem.js';
export { executeAITurn, runAITurns } from './systems/gameMechanics/aiEngine.js';
export { calculateCustomizationPoints } from './systems/gameMechanics/customizationPoints.js';
// ... etc
