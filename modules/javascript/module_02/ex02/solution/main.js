// Exercise 02 — The Oracle's Prophecy (Promises) — Solution

console.log("=== The Oracle's Prophecy ===");

// --- 1. Basic Promise ---
const consultOracle = (prophecy) => {
	return new Promise((resolve) => {
		setTimeout(() => {
			resolve(prophecy);
		}, 50);
	});
};

console.log("--- Consulting the Oracle ---");
console.log("Seeking prophecy...");
consultOracle("A great battle awaits you at dawn")
	.then(prophecy => {
		console.log(`Oracle speaks: ${prophecy}`);
	})
	.then(() => {
		// --- 2. Chained Promises ---
		console.log("--- Hero Lookup ---");
		console.log("Searching for hero...");

		const findHero = () => {
			return new Promise((resolve) => {
				setTimeout(() => {
					resolve({ name: "Kael the Brave", level: 10 });
				}, 50);
			});
		};

		const equipWeapon = (hero) => {
			return new Promise((resolve) => {
				setTimeout(() => {
					resolve({
						hero: hero.name,
						weapon: "Dragon Slayer",
						damage: 45
					});
				}, 50);
			});
		};

		return findHero()
			.then(hero => {
				console.log(`Found hero: ${hero.name} (Level ${hero.level})`);
				console.log("Equipping weapon...");
				return equipWeapon(hero);
			})
			.then(result => {
				console.log(`${result.hero} wields ${result.weapon} (damage: ${result.damage})`);
			});
	})
	.then(() => {
		// --- 3. Promise.all ---
		console.log("--- Multiple Prophecies ---");
		console.log("Consulting three oracles...");

		const prophecies = [
			consultOracle("Victory in the northern campaign"),
			consultOracle("A betrayal from within"),
			consultOracle("The lost artifact resurfaces")
		];

		return Promise.all(prophecies).then(results => {
			console.log("All prophecies received:");
			results.forEach((p, i) => console.log(`  ${i + 1}. ${p}`));
		});
	})
	.then(() => {
		// --- 4. Rejected Promise ---
		console.log("--- Failed Prophecy ---");
		console.log("Seeking dark prophecy...");

		const darkOracle = new Promise((_, reject) => {
			setTimeout(() => {
				reject("The spirits refuse to speak");
			}, 50);
		});

		return darkOracle.catch(error => {
			console.log(`Oracle error: ${error}`);
		});
	});
