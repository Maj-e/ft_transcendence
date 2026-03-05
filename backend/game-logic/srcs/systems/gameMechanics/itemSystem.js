/*
**	Item System - Node.js version
**	Loads items data from JSON file and provides access functions
*/

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

// Get current file path (ESM equivalent of __dirname)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load items data automatically when module is imported
const itemsPath = path.join(__dirname, '../../../data/items.json');
const items = JSON.parse(readFileSync(itemsPath, 'utf8'));

/*
**	Retrieves an item object by ID (e.g. "it01") or by key (e.g. "small_healing_potion")
**	Throws error if item doesn't exist
*/
export function getItem(id) {
    // First try direct key lookup
    if (items[id]) {
        return { ...items[id], id };
    }
    // Then search by id field (e.g. "it01")
    for (const [key, item] of Object.entries(items)) {
        if (item.id === id) {
            return { ...item, id: key };
        }
    }
    throw new Error(`Item with id "${id}" does not exist in items registry.`);
}

/*
**	Returns all available items
*/
export function getAllItems() {
    return items;
}
