import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let talents = {};

/*
**  Loads talents from talents.json file (Node.js) or accepts preloaded data (browser)
*/
function loadTalents() {
    // Solo para Node.js backend - usar readFileSync
    // En producción con Docker, el archivo estará en la misma ubicación relativa
    try {
        const talentsPath = join(__dirname, '../../../data/talents.json');
        const data = JSON.parse(readFileSync(talentsPath, 'utf-8'));
        
        // Convert from class-organized format to flat talentId-indexed format
        // Keys must be talentId (e.g. "fighter_power_strike") because that is
        // what CharacterFactory, the player-service DB, and all callers use.
        talents = {};
        for (const className in data) {
            for (const talent of data[className]) {
                talents[talent.talentId] = talent;
            }
        }
        
        console.log(`✅ Loaded ${Object.keys(talents).length} talents`);
    } catch (error) {
        console.error('❌ Error loading talents:', error.message);
        talents = {};
    }
}

/*
**  Para uso en frontend: permite cargar talentos manualmente
**  Ejemplo: loadTalentsFromData(await fetch('/data/talents.json').then(r => r.json()))
*/
export function loadTalentsFromData(talentsData) {
    talents = {};
    for (const className in talentsData) {
        for (const talent of talentsData[className]) {
            talents[talent.talentId] = talent;
        }
    }
    console.log(`✅ Loaded ${Object.keys(talents).length} talents from data`);
}

// Cargar talentos inmediatamente en backend (Node.js)
// En producción (Docker), el path relativo ../../../data/talents.json funcionará igual
// porque el código y los datos se copian con la misma estructura al contenedor
loadTalents();

/*
**  If the id provided is a valid talent, returns the appropriate
**  talent object.
*/
export function getTalent(talentId) {
    if (!Object.prototype.hasOwnProperty.call(talents, talentId)) {
        throw new Error(`Talent with talentId "${talentId}" does not exist in talents registry.`);
    }
    return talents[talentId];
}

