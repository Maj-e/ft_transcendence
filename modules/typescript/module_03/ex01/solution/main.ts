// Exercise 01 — The Engine of Fate (Solution)

// --- Type Definitions ---

type GamePhase = "lobby" | "waiting" | "ready" | "battle" | "game_over";

interface PlayerState {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  isAlive: boolean;
}

interface GameState {
  phase: GamePhase;
  players: PlayerState[];
  currentTurn: number;
  activePlayerIndex: number;
  winner: string | null;
  history: string[];
}

// --- Game State Manager ---

class GameStateManager {
  private state: GameState;

  constructor() {
    this.state = {
      phase: "lobby",
      players: [],
      currentTurn: 0,
      activePlayerIndex: 0,
      winner: null,
      history: [],
    };
    this.addHistory("lobby");
    console.log(`Initial state: ${this.state.phase}`);
  }

  getState(): Readonly<GameState> {
    return this.state;
  }

  addPlayer(name: string, maxHp: number): void {
    const id = `P${this.state.players.length + 1}`;
    this.state.players.push({
      id,
      name,
      hp: maxHp,
      maxHp,
      isAlive: true,
    });

    const newPhase: GamePhase = this.state.players.length >= 1 ? "waiting" : "lobby";
    this.transition(newPhase, `Added player: ${name}`);
  }

  setReady(): void {
    if (this.state.players.length < 2) {
      console.log("Need at least 2 players!");
      return;
    }
    this.transition("ready", "All players ready");
  }

  startBattle(): void {
    if (this.state.phase !== "ready") {
      console.log("Game is not ready!");
      return;
    }
    this.state.currentTurn = 1;
    this.state.activePlayerIndex = 0;
    this.transition("battle", "Battle begins!");
  }

  attack(targetIndex: number, damage: number): void {
    const attacker = this.state.players[this.state.activePlayerIndex];
    const target = this.state.players[targetIndex];

    const oldHp = target.hp;
    target.hp = Math.max(0, target.hp - damage);

    console.log(`[ACTION] ${attacker.name} attacks ${target.name} for ${damage} damage`);
    console.log(`  ${target.name} HP: ${oldHp} → ${target.hp}`);

    if (target.hp <= 0) {
      target.isAlive = false;
      console.log(`  ${target.name} has been defeated!`);
      this.checkWinCondition();
    }
  }

  castSpell(targetIndex: number, spellName: string, damage: number): void {
    const caster = this.state.players[this.state.activePlayerIndex];
    const target = this.state.players[targetIndex];

    const oldHp = target.hp;
    target.hp = Math.max(0, target.hp - damage);

    console.log(`[ACTION] ${caster.name} casts ${spellName} on ${target.name} for ${damage} damage`);
    console.log(`  ${target.name} HP: ${oldHp} → ${target.hp}`);

    if (target.hp <= 0) {
      target.isAlive = false;
      console.log(`  ${target.name} has been defeated!`);
      this.checkWinCondition();
    }
  }

  endTurn(): void {
    console.log(`[ACTION] ${this.state.players[this.state.activePlayerIndex].name} ends turn`);
    this.addHistory(`battle (Turn ${this.state.currentTurn})`);

    if (this.state.phase === "game_over") return;

    // Find next alive player
    let nextIndex = (this.state.activePlayerIndex + 1) % this.state.players.length;
    while (!this.state.players[nextIndex].isAlive) {
      nextIndex = (nextIndex + 1) % this.state.players.length;
    }

    this.state.activePlayerIndex = nextIndex;
    this.state.currentTurn++;

    console.log(
      `Turn: ${this.state.currentTurn}, Active Player: ${this.state.players[this.state.activePlayerIndex].name}`
    );
  }

  getHistory(): string[] {
    return [...this.state.history];
  }

  getSummary(): string {
    const lines: string[] = [];
    lines.push(`Winner: ${this.state.winner ?? "none"}`);
    lines.push(`Total turns: ${this.state.currentTurn}`);
    const hpStatus = this.state.players.map((p) => `${p.name}: ${p.hp}`).join(", ");
    lines.push(`Final HP — ${hpStatus}`);
    return lines.join("\n");
  }

  private transition(newPhase: GamePhase, reason: string): void {
    const oldPhase = this.state.phase;
    this.state.phase = newPhase;
    console.log(`[STATE] ${oldPhase} → ${newPhase} (${reason})`);
    this.addHistory(newPhase);
  }

  private checkWinCondition(): void {
    const alivePlayers = this.state.players.filter((p) => p.isAlive);
    if (alivePlayers.length === 1) {
      this.state.winner = alivePlayers[0].name;
      this.addHistory(`battle (Turn ${this.state.currentTurn})`);
      this.transition("game_over", `${alivePlayers[0].name} wins!`);
    }
  }

  private addHistory(entry: string): void {
    this.state.history.push(entry);
  }
}

// --- Game Simulation ---

console.log("=== Game State Manager ===");
const game = new GameStateManager();
const s = game.getState();
console.log(`Players: ${s.players.length}, Phase: ${s.phase}`);

game.addPlayer("Aldric", 30);
game.addPlayer("Lyra", 20);
const s2 = game.getState();
console.log(`Players: ${s2.players.length}, Phase: ${s2.phase}`);

game.setReady();
game.startBattle();

console.log("=== Battle State ===");
console.log(`Turn: ${game.getState().currentTurn}, Active Player: ${game.getState().players[game.getState().activePlayerIndex].name}`);

// Turn 1: Aldric attacks Lyra
game.attack(1, 15);
game.endTurn();

// Turn 2: Lyra casts Fireball on Aldric
game.castSpell(0, "Fireball", 20);
game.endTurn();

// Turn 3: Aldric attacks Lyra (defeat)
game.attack(1, 15);

console.log("=== State History ===");
const history = game.getHistory();
history.forEach((entry, i) => {
  console.log(`${i + 1}. ${entry}`);
});

console.log("=== Game Summary ===");
console.log(game.getSummary());
