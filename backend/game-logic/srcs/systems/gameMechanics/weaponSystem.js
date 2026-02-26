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

// Load weapons data automatically when module is imported
const weaponsPath = path.join(__dirname, '../../../data/weapons.json');
const weapons = JSON.parse(readFileSync(weaponsPath, 'utf8'));

/*
**	Retrieves a weapon object by ID
**	Throws error if weapon doesn't exist
*/
export function getWeapon(id) {
    if (!weapons[id]) {
        throw new Error(`Weapon with id "${id}" does not exist in weapons registry.`);
    }
    // Normalise id to the dictionary key so frontend/backend match
    return { ...weapons[id], id };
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