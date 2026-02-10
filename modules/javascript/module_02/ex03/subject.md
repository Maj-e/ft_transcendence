# Exercise 03 — The Time Mage (async/await)

## 📜 Quest

The Time Mage controls the flow of time itself. With `async/await`, you can write
asynchronous code that **reads like synchronous code** — clean, linear, and easy to
understand.

## 📖 Theory

```javascript
// async function — always returns a Promise
async function fetchData() {
    return "data"; // Automatically wrapped in Promise.resolve("data")
}

// await — pauses execution until Promise resolves
async function main() {
    const result = await fetchData(); // Waits for the promise
    console.log(result); // "data"
}

// Error handling with try/catch
async function safeFetch() {
    try {
        const data = await riskyOperation();
        console.log(data);
    } catch (error) {
        console.log("Error:", error);
    }
}

// await multiple promises in parallel
async function loadAll() {
    const [heroes, weapons] = await Promise.all([
        fetchHeroes(),
        fetchWeapons()
    ]);
}

// Utility: delay function
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
await delay(1000); // Wait 1 second
```

### Promises vs async/await
```javascript
// Promise chain (old way)
fetchHero()
    .then(hero => fetchWeapon(hero))
    .then(weapon => console.log(weapon))
    .catch(err => console.log(err));

// async/await (modern way) — same thing, cleaner!
try {
    const hero = await fetchHero();
    const weapon = await fetchWeapon(hero);
    console.log(weapon);
} catch (err) {
    console.log(err);
}
```

## 🎯 Objective

Build a dungeon raid system using async/await.

## Expected Output
```
=== The Time Mage's Dungeon Raid ===
--- Preparing the Party ---
Gathering heroes...
Party assembled: Aldric, Kael, Luna
--- Entering Dungeon ---
Entering room 1...
Room 1 cleared! Found: Gold Chest
Entering room 2...
Room 2 cleared! Found: Magic Scroll
Entering room 3...
Room 3 cleared! Found: Boss Key
--- Boss Battle ---
Engaging the Dragon Lord...
Aldric attacks for 25 damage!
Kael attacks for 30 damage!
Luna attacks for 35 damage!
Total damage dealt: 90
Dragon Lord defeated!
--- Raid Summary ---
Rooms cleared: 3
Loot collected: Gold Chest, Magic Scroll, Boss Key
Total damage: 90
Raid status: Victory!
--- Error Handling ---
Attempting cursed dungeon...
Raid failed: The dungeon collapsed! Curse too strong.
```

## 📝 Instructions

1. Create `delay(ms)` utility: `const delay = (ms) => new Promise(r => setTimeout(r, ms));`
2. `async function assembleParty()` — returns array of hero names after a delay
3. `async function clearRoom(roomNumber)` — returns loot string after a delay
4. `async function bossAttack(heroName, damage)` — returns damage dealt
5. Use `Promise.all` for parallel boss attacks
6. Wrap a failing async call in `try/catch`
7. Create `async function main()` that ties it all together, then call `main()`

## How to Run
```bash
node main.js
```
