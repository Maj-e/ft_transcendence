let weapons = {};

/*
**	Loader temporal para desarrollo
*/
export async function loadWeapons() {
	const response = await fetch("../../../data/weapons.json");
	weapons = await response.json();
}

/*
**	retrieves the requested weapon object from the weapons list
**	and returns it
*/
export function getWeapon(id) {
    return weapons[id];
}


/*
** Para node usar este loader
*/

// import fs from "fs";

// export function loadWeapons() {
// 	const raw = fs.readFileSync("../../../data/weapons.json");
// 	weapons = JSON.parse(raw);
// }