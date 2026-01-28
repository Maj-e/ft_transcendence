let weapons = {};

/*
**	Loader temporal para desarrollo
*/
export async function loadWeapons() {
	const response = await fetch("/data/weapons.json");
	weapons = await response.json();
}

/*
**	retrieves the requested weapon object from the weapons list
**	and returns it
*/
export function getWeapon(id) {
    if (!Object.prototype.hasOwnProperty.call(weapons, id)) {
        throw new Error(`Weapon with id "${id}" does not exist in weapons registry.`);
    }
    return weapons[id];
}


/*
** Para node usar este loader
*/

// import fs from "fs";
// import path from "path";
// import { fileURLToPath } from "url";

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// export function loadWeapons() {
// 	const weaponsPath = path.join(__dirname, "../../../data/weapons.json");
// 	const raw = fs.readFileSync(weaponsPath, "utf8");
// 	weapons = JSON.parse(raw);
// }