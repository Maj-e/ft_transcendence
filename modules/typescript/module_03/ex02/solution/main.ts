// Exercise 02 — The Herald's Call (Solution)

// --- Event Map ---

interface GameEvents {
  playerJoined: { playerId: string; name: string };
  playerMoved: { playerId: string; name: string; x: number; y: number; facing: string };
  playerAttacked: { attackerId: string; attacker: string; targetId: string; target: string; damage: number; damageType: string };
  spellCast: { casterId: string; caster: string; spell: string; targetX: number; targetY: number; damage: number };
  playerDamaged: { playerId: string; name: string; damage: number; oldHp: number; newHp: number };
  playerDefeated: { playerId: string; name: string; killedBy: string };
  turnChanged: { oldTurn: number; newTurn: number; activePlayer: string };
  gameOver: { winner: string };
}

// --- Type-Safe Event Emitter ---

interface HandlerEntry<T> {
  handler: (data: T) => void;
  once: boolean;
}

class TypedEventEmitter<T extends Record<string, any>> {
  private listeners = new Map<keyof T, HandlerEntry<any>[]>();
  private eventCounts = new Map<keyof T, number>();

  on<K extends keyof T>(event: K, handler: (data: T[K]) => void): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push({ handler, once: false });
  }

  once<K extends keyof T>(event: K, handler: (data: T[K]) => void): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push({ handler, once: true });
  }

  off<K extends keyof T>(event: K, handler: (data: T[K]) => void): void {
    const entries = this.listeners.get(event);
    if (!entries) return;
    const index = entries.findIndex((e) => e.handler === handler);
    if (index !== -1) {
      entries.splice(index, 1);
    }
  }

  emit<K extends keyof T>(event: K, data: T[K]): void {
    this.eventCounts.set(event, (this.eventCounts.get(event) ?? 0) + 1);
    const entries = this.listeners.get(event);
    if (!entries || entries.length === 0) return;

    const toRemove: number[] = [];
    for (let i = 0; i < entries.length; i++) {
      entries[i].handler(data);
      if (entries[i].once) {
        toRemove.push(i);
      }
    }
    // Remove once-listeners in reverse order
    for (let i = toRemove.length - 1; i >= 0; i--) {
      entries.splice(toRemove[i], 1);
    }
  }

  listenerCount<K extends keyof T>(event: K): number {
    return this.listeners.get(event)?.length ?? 0;
  }

  getEventCount<K extends keyof T>(event: K): number {
    return this.eventCounts.get(event) ?? 0;
  }

  getTotalEvents(): number {
    let total = 0;
    for (const count of this.eventCounts.values()) {
      total += count;
    }
    return total;
  }
}

// --- Game Simulation ---

console.log("=== Type-Safe Event Emitter ===");
const emitter = new TypedEventEmitter<GameEvents>();

console.log("Registering event handlers...");

emitter.on("playerJoined", (data) => {
  console.log(`[playerJoined] ${data.name} joined the game!`);
});

emitter.on("playerMoved", (data) => {
  console.log(`[playerMoved] ${data.name} moved to (${data.x}, ${data.y}) facing ${data.facing}`);
});

emitter.on("playerAttacked", (data) => {
  console.log(`[playerAttacked] ${data.attacker} attacks ${data.target} for ${data.damage} ${data.damageType} damage`);
});

emitter.on("spellCast", (data) => {
  console.log(`[spellCast] ${data.caster} casts ${data.spell} at (${data.targetX}, ${data.targetY}) for ${data.damage} damage`);
});

emitter.on("playerDamaged", (data) => {
  console.log(`[playerDamaged] ${data.name} took ${data.damage} damage (HP: ${data.oldHp} → ${data.newHp})`);
});

emitter.on("playerDefeated", (data) => {
  console.log(`[playerDefeated] ${data.name} has been defeated by ${data.killedBy}!`);
});

emitter.on("turnChanged", (data) => {
  console.log(`[turnChanged] Turn ${data.oldTurn} → ${data.newTurn}, Active: ${data.activePlayer}`);
});

emitter.on("gameOver", (data) => {
  console.log(`[gameOver] Game over! Winner: ${data.winner}`);
});

// Emit game events
emitter.emit("playerJoined", { playerId: "P1", name: "Aldric" });
emitter.emit("playerJoined", { playerId: "P2", name: "Lyra" });
emitter.emit("playerMoved", { playerId: "P1", name: "Aldric", x: 5, y: 3, facing: "north" });
emitter.emit("playerAttacked", { attackerId: "P1", attacker: "Aldric", targetId: "P2", target: "Lyra", damage: 15, damageType: "physical" });
emitter.emit("spellCast", { casterId: "P2", caster: "Lyra", spell: "Fireball", targetX: 5, targetY: 3, damage: 20 });
emitter.emit("playerDamaged", { playerId: "P2", name: "Lyra", damage: 15, oldHp: 20, newHp: 5 });
emitter.emit("playerDamaged", { playerId: "P1", name: "Aldric", damage: 20, oldHp: 30, newHp: 10 });
emitter.emit("playerDefeated", { playerId: "P2", name: "Lyra", killedBy: "Aldric" });
emitter.emit("turnChanged", { oldTurn: 2, newTurn: 3, activePlayer: "Aldric" });
emitter.emit("gameOver", { winner: "Aldric" });

console.log("=== Event Count ===");
console.log(`Total events fired: ${emitter.getTotalEvents()}`);
console.log(`playerJoined: ${emitter.getEventCount("playerJoined")}`);
console.log(`playerMoved: ${emitter.getEventCount("playerMoved")}`);
console.log(`playerAttacked: ${emitter.getEventCount("playerAttacked")}`);
console.log(`spellCast: ${emitter.getEventCount("spellCast")}`);
console.log(`playerDamaged: ${emitter.getEventCount("playerDamaged")}`);
console.log(`playerDefeated: ${emitter.getEventCount("playerDefeated")}`);
console.log(`turnChanged: ${emitter.getEventCount("turnChanged")}`);
console.log(`gameOver: ${emitter.getEventCount("gameOver")}`);

// Demonstrate off
console.log("=== Removing Listeners ===");
const joinHandler = (data: GameEvents["playerJoined"]) => {
  console.log(`[playerJoined] ${data.name} joined!`);
};
emitter.on("playerJoined", joinHandler);
emitter.off("playerJoined", joinHandler);
console.log("Removed playerJoined listener");
console.log(`[playerJoined] — no listeners (removed)`);

// Demonstrate once
console.log("=== Once Listeners ===");
emitter.once("playerAttacked", (data) => {
  console.log(`[ONCE] First blood! ${data.attacker} draws first blood against ${data.target}`);
});
emitter.emit("playerAttacked", { attackerId: "P1", attacker: "Aldric", targetId: "P2", target: "Lyra", damage: 10, damageType: "physical" });
console.log("(Second attack — once listener already removed, no output)");
