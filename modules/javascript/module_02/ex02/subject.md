# Exercise 02 — The Oracle's Prophecy (Promises)

## 📜 Quest

The Oracle doesn't answer immediately — she makes a **Promise** to reveal the future.
Promises are JavaScript's way of handling operations that take time (network requests,
file reads, database queries).

## 📖 Theory

```javascript
// Creating a Promise
const myPromise = new Promise((resolve, reject) => {
    // Do some async work...
    const success = true;
    if (success) {
        resolve("It worked!");   // Fulfilled
    } else {
        reject("It failed!");    // Rejected
    }
});

// Consuming a Promise
myPromise
    .then(result => console.log(result))   // Runs on success
    .catch(error => console.log(error));   // Runs on failure

// Chaining Promises
fetchHero()
    .then(hero => fetchWeapon(hero.id))
    .then(weapon => console.log(weapon))
    .catch(error => console.log(error));

// Promise.all — wait for ALL promises
Promise.all([promise1, promise2, promise3])
    .then(([r1, r2, r3]) => console.log(r1, r2, r3));

// Simulating async with setTimeout
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
```

### Promise States
| State | Meaning |
|-------|---------|
| **Pending** | Not yet resolved or rejected |
| **Fulfilled** | Resolved successfully (`.then()` runs) |
| **Rejected** | Failed (`.catch()` runs) |

## 🎯 Objective

Build an oracle prophecy system using Promises.

## Expected Output
```
=== The Oracle's Prophecy ===
--- Consulting the Oracle ---
Seeking prophecy...
Oracle speaks: A great battle awaits you at dawn
--- Hero Lookup ---
Searching for hero...
Found hero: Kael the Brave (Level 10)
Equipping weapon...
Kael the Brave wields Dragon Slayer (damage: 45)
--- Multiple Prophecies ---
Consulting three oracles...
All prophecies received:
  1. Victory in the northern campaign
  2. A betrayal from within
  3. The lost artifact resurfaces
--- Failed Prophecy ---
Seeking dark prophecy...
Oracle error: The spirits refuse to speak
```

## 📝 Instructions

1. Create `consultOracle(question)` — returns a Promise that resolves with a prophecy string
2. Chain promises: `findHero()` → `equipWeapon(hero)` → print result
3. Use `Promise.all()` with 3 prophecy promises
4. Create a promise that rejects and handle it with `.catch()`
5. Use `setTimeout` inside promises to simulate delays (100ms is fine for testing)

## How to Run
```bash
node main.js
```
