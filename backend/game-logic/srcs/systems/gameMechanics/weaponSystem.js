/*
**	Weapon System - Node.js version
**	Loads weapons data from JSON file and provides access functions
*/

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

// Get current file path (ESM equivalent of __dirname)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Resolve data path from package root (backend/game-logic/data/weapons.json)
// Navigate from srcs/systems/gameMechanics up to package root, then to data
const weaponsPath = path.resolve(__dirname, '..', '..', '..', 'data', 'weapons.json');

let weapons;
try {
    weapons = JSON.parse(readFileSync(weaponsPath, 'utf8'));
} catch (error) {
    throw new Error(`Failed to load weapons data from ${weaponsPath}: ${error.message}`);
}

/*
**	Retrieves a weapon object by ID
**	Throws error if weapon doesn't exist
*/
export function getWeapon(id) {
    if (!weapons[id]) {
        throw new Error(`Weapon with id "${id}" does not exist in weapons registry.`);
    }
    return weapons[id];
}

/*
**	Returns all available weapons
*/
export function getAllWeapons() {
    return weapons;
}

/*
**	Returns array of weapon IDs
*/
export function getWeaponIds() {
    return Object.keys(weapons);
}

/*
**	Checks if a weapon ID exists
*/
export function weaponExists(id) {
    return !!weapons[id];
}