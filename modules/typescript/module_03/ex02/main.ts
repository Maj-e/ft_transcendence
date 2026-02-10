// Exercise 02 — The Herald's Call
// Type-safe event emitter

// YOUR CODE HERE

// 1. Define GameEvents interface (event name → payload type)

// 2. Create TypedEventEmitter<T> class with:
//    on, once, off, emit, listenerCount
//    All type-safe using K extends keyof T

// 3. Simulate a game session:
//    - Register handlers for each event type
//    - Emit events in order: joins, move, attack, spell, damage, defeat, turn, gameOver
//    - Show event counts
//    - Demonstrate off (removing listeners)
//    - Demonstrate once (fire-once listeners)
