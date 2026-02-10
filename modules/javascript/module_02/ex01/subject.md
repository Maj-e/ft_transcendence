# Exercise 01 — The Quest Board (Callbacks)

## 📜 Quest

The quest board assigns missions to heroes. Each quest has a **callback** — a function
that runs when the quest is complete. This is how JavaScript handles events and
async-like patterns.

## 📖 Theory

A **callback** is simply a function passed as an argument to another function:

```javascript
// Basic callback
function doSomething(callback) {
    console.log("Doing work...");
    callback("Done!");
}
doSomething((message) => console.log(message));
// Output:
// Doing work...
// Done!

// Practical: Array methods USE callbacks
[1, 2, 3].map(n => n * 2);         // callback: n => n * 2
[1, 2, 3].filter(n => n > 1);      // callback: n => n > 1
[1, 2, 3].forEach(n => console.log(n)); // callback: n => console.log(n)

// setTimeout — classic async callback
setTimeout(() => {
    console.log("This runs after 1 second");
}, 1000);
```

### Callback Hell (the problem)
```javascript
// Nested callbacks become unreadable — "Callback Hell" or "Pyramid of Doom"
doQuest1((result1) => {
    doQuest2(result1, (result2) => {
        doQuest3(result2, (result3) => {
            // 😵 deeply nested, hard to read
        });
    });
});
```
→ We'll solve this with Promises (ex02) and async/await (ex03)!

## 🎯 Objective

Build a quest system using callbacks.

## Expected Output
```
=== The Quest Board ===
--- Quest 1: Slay the Goblin ---
Starting quest: Slay the Goblin...
Quest complete! Reward: 50 gold, 100 XP
--- Quest 2: Find the Artifact ---
Starting quest: Find the Artifact...
Quest complete! Reward: Magic Ring
--- Custom Quest Processing ---
Processing: Escort the Merchant
Risk level: Medium
Difficulty multiplier: 1.5
Adjusted reward: 75 gold
--- Array Callbacks ---
Heroes: Aldric, Kael, Luna
Strong heroes: Kael, Luna
Hero summary: Aldric(Lv3), Kael(Lv7), Luna(Lv5)
```

## 📝 Instructions

1. Create `startQuest(questName, onComplete)` — prints starting message, then calls `onComplete`
2. Call `startQuest` with different callbacks for different reward types
3. Create `processQuest(quest, riskCallback)` — calls riskCallback to get adjusted reward
4. Use array methods (`filter`, `map`) with callbacks on a heroes array

## How to Run
```bash
node main.js
```
