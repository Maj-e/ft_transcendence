// Exercise 03 — The Grand Blueprint (Capstone Solution)

import {
  GamePhase,
  DamageType,
  SpellSchool,
  type Position,
  type Weapon,
  type Spell,
  type GamePlayer,
  type PlayerConfig,
  type GameMap,
  type GameState,
  type GameAction,
} from "./types";

// === Game Engine ===

class GameEngine {
  private state: GameState;
  private damageSequence: number[] = [12, 8, 10, 8, 6, 11];
  private damageIndex: number = 0;

  constructor(gameId: string, map: GameMap) {
    this.state = {
      id: gameId,
      phase: GamePhase.Lobby,
      map,
      players: [],
      currentTurn: 0,
      activePlayerIndex: 0,
      winner: null,
    };

    console.log("╔══════════════════════════════════════╗");
    console.log("║     ⚔️  ARENA OF TYPESCRIPT  ⚔️      ║");
    console.log("╠══════════════════════════════════════╣");
    console.log("");
    console.log("=== GAME SETUP ===");
    console.log(`Game ID: ${gameId}`);
    console.log(`Map: ${map.name} (${map.width}x${map.height})`);
    console.log("");
  }

  addPlayer(config: PlayerConfig): void {
    const player: GamePlayer = {
      id: `P${this.state.players.length + 1}`,
      name: config.name,
      characterClass: config.characterClass,
      hp: config.hp,
      maxHp: config.hp,
      mp: config.mp,
      maxMp: config.mp,
      ap: config.ap,
      maxAp: config.ap,
      ac: config.ac,
      position: { ...config.position },
      isAlive: true,
      weapon: config.weapon,
      spells: config.spells ?? [],
      buffs: [],
    };

    this.state.players.push(player);

    console.log(`[JOIN] ${player.name} the ${this.capitalize(player.characterClass)} enters the arena!`);
    console.log(`  HP: ${player.hp}/${player.maxHp} | MP: ${player.mp}/${player.maxMp} | AP: ${player.ap} | AC: ${player.ac}`);
    console.log(`  Weapon: ${player.weapon.name} (${player.weapon.type}, range: ${player.weapon.range})`);
    if (player.spells.length > 0) {
      console.log(`  Spells: ${player.spells.map((s) => s.name).join(", ")}`);
    }
    console.log(`  Position: (${player.position.x}, ${player.position.y}) facing ${player.position.facing}`);
    console.log("");
  }

  startBattle(): void {
    this.state.phase = GamePhase.Battle;
    this.state.currentTurn = 1;
    this.state.activePlayerIndex = 0;

    // Reset AP for all players
    for (const p of this.state.players) {
      p.ap = p.maxAp;
    }

    console.log("=== BATTLE START ===");
    console.log(`Phase: ${this.state.phase}`);
    console.log(`Turn order: ${this.state.players.map((p) => p.name).join(", ")}`);
    console.log("");
    this.printTurnHeader();
  }

  executeAction(action: GameAction): void {
    if (this.state.phase === GamePhase.GameOver) return;

    switch (action.type) {
      case "move":
        this.handleMove(action.playerId, action.targetX, action.targetY);
        break;
      case "attack":
        this.handleAttack(action.playerId, action.targetId);
        break;
      case "cast":
        this.handleCast(action.playerId, action.spellId, action.targetId);
        break;
      case "endTurn":
        this.handleEndTurn(action.playerId);
        break;
    }
  }

  // === Private Handlers ===

  private handleMove(playerId: string, targetX: number, targetY: number): void {
    const player = this.getPlayer(playerId);
    if (!player || player.ap < 1) return;

    const oldX = player.position.x;
    const oldY = player.position.y;
    player.position.x = targetX;
    player.position.y = targetY;
    player.ap -= 1;

    console.log(`[MOVE] ${player.name} moves (${oldX},${oldY}) → (${targetX},${targetY}) (Cost: 1 AP)`);
  }

  private handleAttack(attackerId: string, targetId: string): void {
    const attacker = this.getPlayer(attackerId);
    const target = this.getPlayer(targetId);
    if (!attacker || !target) return;

    if (attacker.ap < attacker.weapon.apCost) {
      console.log(`[ATTACK] Not enough AP! (need ${attacker.weapon.apCost}, have ${attacker.ap})`);
      return;
    }

    const damage = this.nextDamage();
    const oldHp = target.hp;
    target.hp = Math.max(0, target.hp - damage);
    attacker.ap -= attacker.weapon.apCost;

    console.log(`[ATTACK] ${attacker.name} swings ${attacker.weapon.name} at ${target.name}!`);
    console.log(`  → Hit! ${target.name} takes ${damage} ${DamageType.Physical} damage! HP: ${oldHp} → ${target.hp}`);
    console.log(`  (Cost: ${attacker.weapon.apCost} AP)`);

    if (target.hp <= 0) {
      target.isAlive = false;
      console.log("");
      console.log(`💀 ${target.name} has been defeated!`);
      this.checkWinCondition();
    }
  }

  private handleCast(casterId: string, spellId: string, targetId?: string): void {
    const caster = this.getPlayer(casterId);
    if (!caster) return;

    const spell = caster.spells.find((s) => s.id === spellId);
    if (!spell) return;

    if (caster.mp < spell.costMP || caster.ap < spell.costAP) {
      console.log(`[CAST] Not enough resources for ${spell.name}!`);
      return;
    }

    caster.mp -= spell.costMP;
    caster.ap -= spell.costAP;

    console.log(`[CAST] ${caster.name} casts ${spell.name}! (Cost: ${spell.costMP} MP, ${spell.costAP} AP)`);

    if (spell.effects.damage && targetId) {
      const target = this.getPlayer(targetId);
      if (target) {
        const damage = spell.effects.damage.amount;
        const oldHp = target.hp;
        target.hp = Math.max(0, target.hp - damage);
        console.log(`  → ${target.name} takes ${damage} ${spell.effects.damage.type} damage! HP: ${oldHp} → ${target.hp}`);

        if (target.hp <= 0) {
          target.isAlive = false;
          console.log("");
          console.log(`💀 ${target.name} has been defeated!`);
          this.checkWinCondition();
        }
      }
    }

    if (spell.effects.heal) {
      const target = targetId ? this.getPlayer(targetId) : caster;
      if (target) {
        const oldHp = target.hp;
        target.hp = Math.min(target.maxHp, target.hp + spell.effects.heal);
        console.log(`  → ${target.name} restores ${spell.effects.heal} HP! HP: ${oldHp} → ${target.hp}`);
      }
    }
  }

  private handleEndTurn(playerId: string): void {
    const player = this.getPlayer(playerId);
    if (!player) return;

    console.log(`AP remaining: ${player.ap}/${player.maxAp}`);
    console.log(`[END TURN] ${player.name} ends turn`);
    console.log("");

    if (this.state.phase === GamePhase.GameOver) return;

    // Advance to next living player
    let nextIndex = (this.state.activePlayerIndex + 1) % this.state.players.length;
    while (!this.state.players[nextIndex].isAlive) {
      nextIndex = (nextIndex + 1) % this.state.players.length;
    }
    this.state.activePlayerIndex = nextIndex;
    this.state.currentTurn++;

    // Reset AP for next player
    const nextPlayer = this.state.players[nextIndex];
    nextPlayer.ap = nextPlayer.maxAp;

    this.printTurnHeader();
  }

  // === Helpers ===

  private getPlayer(id: string): GamePlayer | undefined {
    return this.state.players.find((p) => p.id === id);
  }

  private nextDamage(): number {
    const dmg = this.damageSequence[this.damageIndex % this.damageSequence.length];
    this.damageIndex++;
    return dmg;
  }

  private capitalize(s: string): string {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  private printTurnHeader(): void {
    const player = this.state.players[this.state.activePlayerIndex];
    console.log(`══════ TURN ${this.state.currentTurn}: ${player.name} ══════`);
    console.log(`AP: ${player.ap}/${player.maxAp} | HP: ${player.hp}/${player.maxHp} | MP: ${player.mp}/${player.maxMp}`);
  }

  private checkWinCondition(): void {
    const alive = this.state.players.filter((p) => p.isAlive);
    if (alive.length === 1) {
      this.state.winner = alive[0].name;
      this.state.phase = GamePhase.GameOver;
      this.printGameOver();
    }
  }

  private printGameOver(): void {
    const winner = this.state.players.find((p) => p.name === this.state.winner)!;
    console.log("");
    console.log("╔══════════════════════════════════════╗");
    console.log("║          🏆 GAME OVER 🏆             ║");
    console.log(`║   Winner: ${winner.name} the ${this.capitalize(winner.characterClass)}         ║`);
    console.log(`║   Turns: ${this.state.currentTurn} | Duration: ${this.state.currentTurn} rounds      ║`);
    console.log("╚══════════════════════════════════════╝");
    console.log("");
    console.log("=== FINAL STATS ===");
    for (const p of this.state.players) {
      const status = p.isAlive ? "WINNER" : "DEFEATED";
      console.log(`${p.name}: HP ${p.hp}/${p.maxHp}, MP ${p.mp}/${p.maxMp} — ${status}`);
    }
  }
}

// === Game Data ===

const swordWeapon: Weapon = {
  id: "one_handed_sword",
  name: "One-Handed Sword",
  type: "melee",
  handedness: "one",
  range: 1,
  minDamage: 6,
  maxDamage: 12,
  apCost: 2,
};

const staffWeapon: Weapon = {
  id: "staff",
  name: "Staff",
  type: "melee",
  handedness: "two",
  range: 1,
  minDamage: 3,
  maxDamage: 6,
  apCost: 2,
};

const fireballSpell: Spell = {
  id: "fireball",
  name: "Fireball",
  school: SpellSchool.Fire,
  costMP: 3,
  costAP: 2,
  cooldown: 3,
  target: "area",
  description: "Deal 12 fire damage to target and nearby enemies.",
  effects: { damage: { type: DamageType.Fire, amount: 12 } },
};

const lightningBoltSpell: Spell = {
  id: "lightning_bolt",
  name: "Lightning Bolt",
  school: SpellSchool.Lightning,
  costMP: 3,
  costAP: 2,
  cooldown: 2,
  target: "enemy",
  description: "Deal 6 lightning damage.",
  effects: { damage: { type: DamageType.Lightning, amount: 6 } },
};

const healSpell: Spell = {
  id: "heal",
  name: "Heal",
  school: SpellSchool.Heal,
  costMP: 4,
  costAP: 2,
  cooldown: 3,
  target: "ally",
  description: "Restore 8 HP.",
  effects: { heal: 8 },
};

// === Simulation ===

const engine = new GameEngine("GAME-001", {
  name: "Arena of the Fallen",
  width: 10,
  height: 10,
});

engine.addPlayer({
  name: "Aldric",
  characterClass: "fighter",
  hp: 30,
  mp: 5,
  ap: 6,
  ac: 14,
  position: { x: 2, y: 2, facing: "south" },
  weapon: swordWeapon,
});

engine.addPlayer({
  name: "Lyra",
  characterClass: "mage",
  hp: 20,
  mp: 15,
  ap: 4,
  ac: 10,
  position: { x: 7, y: 7, facing: "north" },
  weapon: staffWeapon,
  spells: [fireballSpell, lightningBoltSpell, healSpell],
});

engine.startBattle();

// Turn 1: Aldric moves toward Lyra
engine.executeAction({ type: "move", playerId: "P1", targetX: 3, targetY: 3 });
engine.executeAction({ type: "move", playerId: "P1", targetX: 4, targetY: 4 });
engine.executeAction({ type: "move", playerId: "P1", targetX: 5, targetY: 5 });
engine.executeAction({ type: "endTurn", playerId: "P1" });

// Turn 2: Lyra moves and casts Fireball
engine.executeAction({ type: "move", playerId: "P2", targetX: 6, targetY: 6 });
engine.executeAction({ type: "cast", playerId: "P2", spellId: "fireball", targetId: "P1" });
engine.executeAction({ type: "endTurn", playerId: "P2" });

// Turn 3: Aldric moves into melee range and attacks twice
engine.executeAction({ type: "move", playerId: "P1", targetX: 6, targetY: 6 });
engine.executeAction({ type: "attack", playerId: "P1", targetId: "P2" });
engine.executeAction({ type: "attack", playerId: "P1", targetId: "P2" });
engine.executeAction({ type: "endTurn", playerId: "P1" });

// Turn 4: Lyra heals and casts Lightning Bolt
engine.executeAction({ type: "cast", playerId: "P2", spellId: "heal" });
engine.executeAction({ type: "cast", playerId: "P2", spellId: "lightning_bolt", targetId: "P1" });
engine.executeAction({ type: "endTurn", playerId: "P2" });

// Turn 5: Aldric finishes Lyra
engine.executeAction({ type: "attack", playerId: "P1", targetId: "P2" });
