import { rolld20, getManhattanDistance } from './mechanics.js'
import BaseClass from '../characterClasses/BaseClass.js'
import { attackPlayer } from './combat.js'
import { castSpell } from './castSpell.js';
import { getSpell } from './spellSystem.js';
import { tickBuffs } from './tickBuffs.js';
import { activateTalent } from './talentEngine.js';

class   TurnManager {
    constructor(players = [], map, gameMode) {
        this.players = players; // BaseClass objects array
        this.currentIndex = 0;  // Active player index
        this.turnNumber = 1;    // Turn counter
        this.map = map;         // Map is received as a parameter
        this._lastCombatResult = null; // Stores combat info for response
        this.gameOver = false;
        this.actionLog = []; // Accumulated action log for all clients
        this._logIdCounter = 0;
        this.gameMode = gameMode || null;
    }

    /** Push an entry to the shared action log (visible to all clients). */
    _addLog(text, type = 'info', meta = {}) {
        this.actionLog.push({ id: ++this._logIdCounter, text, type, ts: Date.now(), ...meta });
        /* Keep last 100 entries max to avoid unbounded growth */
        if (this.actionLog.length > 100) this.actionLog.splice(0, this.actionLog.length - 100);
    }

    addPlayer(player) {
        this.players.push(player);
    }

    //  Returns current active player
    get activePlayer() {
        return this.players[this.currentIndex];
    }

    //  Check if it's a player's turn
    isPlayerTurn(playerId) {
        return this.currentIndex >= 0 && this.players[this.currentIndex]?.id === playerId;
    }

	// Generates a random initial position for a new player
    generateRandomPosition() {
        while (true) {
            const x = Math.floor(Math.random() * this.map[0].length);
            const y = Math.floor(Math.random() * this.map.length);
            const position = { x, y };
            if (this.isEmptyCell(position)) {
                return position;
            }
        }
    }

	// checks if there's a player in a cell
	isEmptyCell(position) {
		return !this.players.some(player =>
			player.position.x == position.x && player.position.y == position.y && !player.isDead
		);
	}

	// Checks if there's a player with the name passed as a parameter    
    isValidName(name) {
    return !this.players.some(p => p.name === name);
    }

    // Validates map limits
    isValidPosition(position) {
        return position.x >= 0 && position.x < this.map[0].length &&
            position.y >= 0 && position.y < this.map.length;
    }

    // Moves a player to a target position if valid and empty
    movePlayer(playerId, targetPosition) {
        // Find the player first
        const player = this.players.find(p => p.id === playerId);
        if (!player) {
            return { success: false, message: "Player not found" };
        }

        if (player.hasCommitted) {
            return { success: false, message: "Cannot move after using main action" };
        }

        // 2 actions per turn: allow up to 2 moves if no attack
        const moveCount = player.moveCount || 0;
        if (moveCount >= 2) {
            return { success: false, message: "Already used all movement actions this turn" };
        }
        
        // Validate map limits
        if (!this.isValidPosition(targetPosition)) {
            return { success: false, message: "Position out of bounds" };
        }
        
        // Check if the cell is empty
        if (!this.isEmptyCell(targetPosition)) {
            return { success: false, message: "Cell is occupied" };
        }
        
        // Check movement range (Manhattan distance)
        const distance = getManhattanDistance(player.position, targetPosition);
        if (distance > player.movement) {
            return { 
                success: false, 
                message: `Too far (distance: ${distance}, max: ${player.movement})` 
            };
        }
        
        // Execute the move
        player.position = targetPosition;
        player.moveCount = (player.moveCount || 0) + 1;
        player.hasMoved = true;
        this._addLog(`${player.name} moves to (${targetPosition.x},${targetPosition.y})`, 'move');
        
        return { success: true, message: "Move executed", position: targetPosition };
    }

    //  Initiative system. Rolls a D20 for each character and adds the Initiative stat
    //  The characters will be added to the character queue from highest to lowest
    //  Returns { players: sorted, rolls: [{id, name, roll, modifier, total}] }
    rollInitiative(players) {
        //  Create a map with a character and their initiative
        let combined = players.map((player) => {
            const roll = rolld20();
            const modifier = typeof player.initiative === 'function' ? player.initiative() : (player.initiative ?? 0);
            return {
                player: player,
                roll: roll,
                modifier: modifier,
                total: roll + modifier,
            };
        });
        // Sort the map by total initiative
        combined.sort((a, b) => b.total - a.total);
        // Store roll details
        this._lastInitiativeRolls = combined.map(item => ({
            id: item.player.id,
            name: item.player.name,
            roll: item.roll,
            modifier: item.modifier,
            total: item.total,
        }));
        // Return both sorted players and roll details
        return {
            players: combined.map(item => item.player),
            rolls: this._lastInitiativeRolls
        };
    }


    //  Performs the action if it's valid
    performAction(playerId, action) {
        if (!this.isPlayerTurn(playerId)) {
            return { success: false, message: "Not your turn" };
        }

        //  Action validation
        switch (action.type) {
            case "move":
                const targetPosition = { x: action.x, y: action.y };
                const moveResult = this.movePlayer(playerId, targetPosition);
                if (!moveResult.success) {
                    return moveResult;
                }
                // If the player has now used both move actions, auto-end the turn
                const mover = this.players.find(p => p.id === playerId);
                if (mover && (mover.moveCount || 0) >= 2) {
                    break; // falls through to nextTurn()
                }
                // Move successful, but don't end turn - player can still attack
                return { success: true, message: "Move executed", position: moveResult.position };
            
            case "changeWeapon":
                // action.weaponId expected
                const player = this.players.find(p => p.id === playerId);
                if (!player) {
                    return { success: false, message: "Player not found" };
                }
                
                const changeResult = player.selectWeapon(action.weaponId);
                if (!changeResult.success) {
                    return changeResult;
                }
                
                // Does NOT call nextTurn() - player can still move
                return { success: true, message: changeResult.message, weapon: changeResult.weapon };

            case "activateTalent":
                const talentActivationResult = this._activateTalent(this.activePlayer, action);
                if (talentActivationResult.success) {
                    break; // falls through to nextTurn()
                }
                return talentActivationResult;

            case "usePotion":
                const potionResult = this._usePotion(this.activePlayer, action);
                // Potion is a free action — never ends the turn
                return potionResult;
            
            case "attack":
                const attackResult = this._handleAttack(playerId, action);
                if (attackResult._endTurn){
                    break;
                }
                return attackResult;
            
            case "castSpell":
                const spellResult = this._handleSpellCast(this.activePlayer, action);
                if (spellResult.success) {
                    break; // falls through to nextTurn()
                }
                return spellResult;
            

            case "endTurn":
                // Manually end turn without performing any action
                break;
            
            default:
                return { success: false, message: "Invalid action" };

        }
        const turnResult = this.nextTurn();

        if (turnResult && turnResult.victory) {
            return turnResult;
        }

        const response = {
            success: true,
            message: "Turn completed",
            turn: this.turnNumber
        };
        if (this._lastCombatResult) {
            response.combat = this._lastCombatResult;
            response.message = this._lastCombatResult.isDead ? `${this._lastCombatResult.targetName} has been slain!` : "Attack successful!";
            this._lastCombatResult = null;
        }
        
        return response;
    }


    //  Next player's turn
    nextTurn() {
        this._addLog(`${this.activePlayer.name} ends their turn`, 'turnEnd');
        
        // Tick down buffs for the player whose turn just ended
        tickBuffs(this.activePlayer);

        this.activePlayer.hasMoved = false; //  movement flag reset
        this.activePlayer.hasCommitted = false; //  action flag reset
        this.activePlayer.moveCount = 0; //  movement count reset
        this.activePlayer.isPlayerTurn = false;
        this.activePlayer.recoverMagicPoints();
        this.activePlayer.recoverTalentPoints();
                
        // Skip dead players
        let attempts = 0;
        const maxAttempts = this.players.length;
        
        do {
            this.currentIndex++;
            if (this.currentIndex >= this.players.length) {
                this.currentIndex = 0;
                this.turnNumber++;

                // Cooldown manager — tick down at end of each full round
                for (const player of this.players) {
                    for (const id in player.cooldowns) {
                        if (player.cooldowns[id] > 0) {
                            player.cooldowns[id]--;
                        }
                    }
                }
            }
            attempts++;
        } while (this.activePlayer.isDead && attempts < maxAttempts);

        // Set the new active player's turn flag
        this.activePlayer.isPlayerTurn = true;
        
        if (this.gameOver) {
            return { victory: true, message: 'Game already ended' };
        }
        
        if (this.gameMode === 'teams' || this.gameMode === 'coalitions') {
            const victoryResult = checkTeamVictory(this.players);
            if (victoryResult.victory) {
                this.gameOver = true;
                return victoryResult;
            }
        }
            
        // If all players are dead, game over
        if (attempts >= maxAttempts && this.activePlayer.isDead) {
            this.gameOver = true;
            return { victory: true, message: 'Game Over: All players are dead' };
        }

        // FFA with AI: game over when all human players are dead
        const alivePlayers = this.players.filter(p => !p.isDead);
        const aliveHumans = alivePlayers.filter(p => !p.isAI);
        const hasAI = this.players.some(p => p.isAI);
        if (hasAI && aliveHumans.length === 0 && alivePlayers.length > 0) {
            this.gameOver = true;
            return { victory: true, message: 'Game Over: All human players have been defeated' };
        }
        
        return {
            success: true,
            turnNumber: this.turnNumber,
            activePlayerId: this.activePlayer.id
        }
    }
    
    
    //  Game state for the frontend
    getGameState() {
        return {
            map: this.map,
            turnNumber: this.turnNumber,
            activePlayerId: this.players.length > 0 ? this.activePlayer.id : null,
            activePlayer: this.activePlayer ? {
                id: this.activePlayer.id,
                name: this.activePlayer.name,
                className: this.activePlayer.className,
                position: this.activePlayer.position,
                maxHP: this.activePlayer.maxHP,
                currentHP: this.activePlayer.currentHP,
                movement: this.activePlayer.movement,
                weapon: this.activePlayer.weapon,
                str: this.activePlayer.str,
                dex: this.activePlayer.dex,
                int: this.activePlayer.int,
                con: this.activePlayer.con,
                melee: this.activePlayer.melee || 0,
                ranged: this.activePlayer.ranged || 0,
                magic: this.activePlayer.magic || 0,
                bonuses: this.activePlayer.bonuses ?? {},
                isAI: this.activePlayer.isAI || false,
                teamId: this.activePlayer.teamId,
                coalition: this.activePlayer.coalition ?? null,
                coalitionColor: this.activePlayer.coalitionColor ?? null,
            } : null,
            players: this.players.map(p => ({
                id: p.id,
                name: p.name,
                className: p.className,
                classType: p.className,
                position: p.position,
                maxHP: p.maxHP,
                currentHP: p.currentHP,
                movement: p.movement,
                weapon: p.weapon,
                inventory: p.inventory,
                isDead: p.isDead,
                alive: !p.isDead,
                hasMoved: p.hasMoved || false,
                hasCommitted: p.hasCommitted || false,
                moveCount: p.moveCount || 0,
                str: p.str,
                dex: p.dex,
                int: p.int,
                con: p.con,
                melee: p.melee || 0,
                ranged: p.ranged || 0,
                magic: p.magic || 0,
                bonuses: p.bonuses ?? {},
                armorClass: p.armorClass || 10,
                actionPoints: p.actionPoints ?? 1,
                magicPoints: p.currentMagicPoints ?? 0,
                maxMagicPoints: p.maxMagicPoints ?? 0,
                spells: p.spells || [],
                cooldowns: p.cooldowns || {},
                talents: p.talents || [],
                buffs: p.buffs || [],
                teamId: p.teamId,
                coalition: p.coalition ?? null,
                coalitionColor: p.coalitionColor ?? null,
                isAI: p.isAI || false,
                leftGame: p.leftGame || false,
                equippedPotion: p.equippedPotion ?? null,
            })),
            actionLog: this.actionLog,
        };
    }

    // Attack handler
    _handleAttack(playerId, action) {
        if (!action?.targetId) {
            return { success: false, message: 'Target ID required' };
        }
        const currentPlayer = this.activePlayer;
        if (currentPlayer.hasCommitted) {
            return { success: false, message: 'Main action already used this turn' };
        }
        // If player already moved twice, they've used both actions
        if ((currentPlayer.moveCount || 0) >= 2) {
            return { success: false, message: 'No actions remaining (moved twice)' };
        }
        //  find target
        const target = this.players.find(p => p.id === action.targetId);
        if (!target){
            return { success: false, message: 'Target not found' };
        }
        //  Cannot attack themselves
        if (currentPlayer.id === target.id) {
            return { success: false, message: 'Cannot attack yourself' };
        }
        //  Execute attack
        const combatResult = attackPlayer(currentPlayer, target);
        
        // If the target is out of range, the attacker doesn't use their action
        if (!combatResult.hit && combatResult.reason === 'out_of_range') {
            return {
                success: false,
                message: combatResult.message,
                combat: combatResult
            };
        }
        
        // If we get here, the attack got executed (hit or miss)
        currentPlayer.hasCommitted = true;
        
        if (combatResult.hit) {
            const roll = combatResult.roll ?? 0;
            const attackMod = combatResult.attackValue ?? 0;
            const total = roll + attackMod;
            const ac = combatResult.defenderAC ?? '?';
            const critText = roll === 20 ? '⚡CRIT ' : '';

            const parts = [];
            if (combatResult.damage != null)          parts.push(`${combatResult.damage} dmg`);
            if (combatResult.effects?.aoeDamage)      parts.push(`${combatResult.effects.aoeDamage} AoE dmg`);
            if (combatResult.effects?.chainDamage)    parts.push(`${combatResult.effects.chainDamage} chain dmg`);
            if (combatResult.effects?.heal)           parts.push(`heals ${combatResult.effects.heal} HP`);
            if (combatResult.effects?.buff)           parts.push('buff applied');
            if (combatResult.effects?.debuff)         parts.push('debuff applied');
            const effectStr = parts.length > 0 ? ` → ${parts.join(', ')}` : '';

            this._addLog(
                `${critText}${currentPlayer.name} hits ${target.name} (${roll}+${attackMod}=${total} vs AC ${ac})${effectStr}`,
                'attack',
                { attackerId: currentPlayer.id, targetId: target.id, roll, attackMod, total, ac, damage: combatResult.damage ?? 0 }
            );
            if (target.isDead) this._addLog(`💀 ${target.name} has been slain!`, 'kill', { attackerId: currentPlayer.id, targetId: target.id });
            this._lastCombatResult = combatResult;
            return { success: true, _endTurn: true };
        }
        
        // Miss - the attack failed but the action was taken → end turn
        const roll = combatResult.roll ?? 0;
        const attackMod = combatResult.attackValue ?? 0;
        const total = roll + attackMod;
        const ac = combatResult.defenderAC ?? '?';
        const critMissText = roll === 1 ? '💨FUMBLE ' : '';
        this._addLog(
            `${critMissText}${currentPlayer.name} misses ${target.name} (${roll}+${attackMod}=${total} vs AC ${ac})`,
            'miss',
            { attackerId: currentPlayer.id, targetId: target.id, roll, attackMod, total, ac }
        );

        /* Some attacks apply effects even on miss (AoE splash, debuffs, etc.) */
        const missParts = [];
        if (combatResult.effects?.aoeDamage)   missParts.push(`${combatResult.effects.aoeDamage} AoE dmg`);
        if (combatResult.effects?.chainDamage) missParts.push(`${combatResult.effects.chainDamage} chain dmg`);
        if (combatResult.effects?.heal)        missParts.push(`heals ${combatResult.effects.heal} HP`);
        if (combatResult.effects?.buff)        missParts.push('buff applied');
        if (combatResult.effects?.debuff)      missParts.push('debuff applied');
        if (missParts.length > 0) {
            this._addLog(
                `${currentPlayer.name} misses but: ${missParts.join(', ')}`,
                'attack',
                { attackerId: currentPlayer.id, targetId: target.id }
            );
        }
        this._lastCombatResult = combatResult;
        return {
            success: true,
            _endTurn: true,
            message: combatResult.message,
            combat: combatResult
        };
    }

    // Spell casting handler
    _handleSpellCast(caster, action) {
        const result = castSpell(caster, this.players, action);
        if (result.success) {
            const spellData = getSpell(action.spellId);
            const spellName = spellData?.name ?? action.spellId;
            if (result.targets && result.targets.length > 0) {
                for (const t of result.targets) {
                    /* Build roll-detail string when a d20 was rolled (not self/ally/alwaysHit spells) */
                    const rollDetail = (t.d20 != null && t.attackMod != null && t.armorClass != null)
                        ? ` (${t.d20}+${t.attackMod}=${t.roll} vs AC ${t.armorClass})`
                        : '';

                    if (!t.hit) {
                        /* Spell missed this specific target */
                        const critMissText = t.d20 === 1 ? '💨FUMBLE ' : '';
                        this._addLog(
                            `${critMissText}${caster.name} casts ${spellName} on ${t.target} — MISS${rollDetail}`,
                            'miss',
                            { casterId: caster.id, targetId: t.targetId, spellId: action.spellId,
                              roll: t.d20, attackMod: t.attackMod, total: t.roll, ac: t.armorClass }
                        );
                        continue;
                    }

                    const parts = [];
                    if (t.effects?.damage)      parts.push(`${t.effects.damage} dmg`);
                    if (t.effects?.aoeDamage)   parts.push(`${t.effects.aoeDamage} AoE dmg`);
                    if (t.effects?.chainDamage) parts.push(`${t.effects.chainDamage} chain dmg`);
                    if (t.effects?.heal)        parts.push(`heals ${t.effects.heal} HP`);
                    if (t.effects?.buff)        parts.push('buff applied');
                    if (t.effects?.debuff)      parts.push('debuff applied');
                    const effectStr = parts.length > 0 ? ` → ${parts.join(', ')}` : '';
                    const critText  = t.d20 === 20 ? '⚡CRIT ' : '';
                    this._addLog(
                        `${critText}${caster.name} casts ${spellName} on ${t.target}${rollDetail}${effectStr}`,
                        'spell',
                        { casterId: caster.id, targetId: t.targetId, spellId: action.spellId,
                          roll: t.d20, attackMod: t.attackMod, total: t.roll, ac: t.armorClass }
                    );
                    // Check if target was killed
                    const targetPlayer = this.players.find(p => p.id === t.targetId);
                    if (targetPlayer && targetPlayer.isDead) {
                        this._addLog(`💀 ${t.target} has been slain!`, 'kill', { casterId: caster.id, targetId: t.targetId });
                    }
                }
            } else {
                this._addLog(`${caster.name} casts ${spellName} but misses all targets`, 'spell', { casterId: caster.id, spellId: action.spellId });
            }
        }
        return result;
    }

    _activateTalent(activeCharacter, action) {
        if (activeCharacter.hasCommitted) {
            return { success: false, message: 'Main action already used this turn' };
        }
        const result = activateTalent(activeCharacter, this.players, action);
        if (result.success) {
            const talentName = action.talentId;
            if (result.targets && result.targets.length > 0) {
                for (const t of result.targets) {
                    const parts = [];
                    if (t.effects?.meleeDamage) {
                        const dmgText = t.effects.meleeDamage.hit ? `${t.effects.meleeDamage.amount} damage` : 'missed';
                        parts.push(dmgText);
                    }
                    if (t.effects?.rangedDamage) {
                        const dmgText = t.effects.rangedDamage.hit ? `${t.effects.rangedDamage.amount} damage` : 'missed';
                        parts.push(dmgText);
                    }
                    if (t.effects?.ranged_aoe) {
                        const dmgText = t.effects.ranged_aoe.hit ? `${t.effects.ranged_aoe.amount} AoE damage` : 'missed';
                        parts.push(dmgText);
                    }
                    if (t.effects?.trap) parts.push(`${t.effects.trap.damage} trap damage`);
                    if (t.effects?.heal) parts.push(`heals ${t.effects.heal} HP`);
                    if (t.effects?.buff) parts.push('buff applied');
                    if (t.effects?.debuff) parts.push('debuff applied');
                    if (t.effects?.poison) parts.push('poisoned');
                    if (t.effects?.stealth) parts.push('stealth activated');
                    if (t.effects?.hp_loss) parts.push(`loses ${t.effects.hp_loss.amount} HP/turn`);
                    const effectStr = parts.length > 0 ? ` → ${parts.join(', ')}` : '';
                    this._addLog(
                        `⚡ ${activeCharacter.name} uses ${talentName} on ${t.target}${effectStr}`,
                        'talent',
                        { casterId: activeCharacter.id, targetId: t.targetId, talentId: action.talentId }
                    );
                    // Check if target was killed
                    const targetPlayer = this.players.find(p => p.id === t.targetId);
                    if (targetPlayer && (targetPlayer.isDead || targetPlayer.currentHP <= 0)) {
                        this._addLog(`💀 ${t.target} has been slain!`, 'kill', { casterId: activeCharacter.id, targetId: t.targetId });
                    }
                }
            } else {
                this._addLog(`⚡ ${activeCharacter.name} uses ${talentName}`, 'talent', { casterId: activeCharacter.id, talentId: action.talentId });
            }
        }
        return result;
    }

    _usePotion(player, action) {
        if (!player.equippedPotion) {
            return { success: false, message: 'No potion equipped' };
        }

        const potion = player.equippedPotion;
        const effects = potion.effect ?? {};
        const parts = [];

        if (typeof effects.hp === 'number' && effects.hp > 0) {
            const before = player.currentHP;
            player.heal(effects.hp);
            const healed = player.currentHP - before;
            parts.push(`heals ${healed} HP`);
        }

        if (typeof effects.magicPoints === 'number' && effects.magicPoints > 0 && player.currentMagicPoints != null) {
            const before = player.currentMagicPoints;
            player.currentMagicPoints = Math.min(
                player.currentMagicPoints + effects.magicPoints,
                player.maxMagicPoints,
            );
            const restored = player.currentMagicPoints - before;
            parts.push(`restores ${restored} MP`);
        }

        // Consume the potion (one-time use)
        player.equippedPotion = null;

        const effectStr = parts.length > 0 ? ` → ${parts.join(', ')}` : '';
        this._addLog(
            `🧪 ${player.name} drinks ${potion.name}${effectStr}`,
            'potion',
            { playerId: player.id, potionId: potion.id }
        );

        return { success: true, message: `Used ${potion.name}`, effects: parts };
    }

}

function checkTeamVictory(players) {
    // Only check team victory when players actually have team assignments
    const alivePlayers = players.filter(p => !p.isDead);
    const aliveWithTeams = alivePlayers.filter(p => p.teamId != null);

    // Team mode: check if only one team remains alive
    if (aliveWithTeams.length > 0) {
        const aliveTeams = new Set(aliveWithTeams.map(p => p.teamId));
        if (aliveTeams.size === 1 && players.length > 1) {
            const winningTeam = Array.from(aliveTeams)[0];
            return {
                victory: true,
                winningTeam,
                message: `Game over: Team ${winningTeam} wins!`
            }
        }
    }

    // FFA mode: check if only one player remains alive
    if (alivePlayers.length <= 1 && players.length > 1) {
        const winner = alivePlayers[0];
        return {
            victory: true,
            winningTeam: null,
            message: winner ? `Game over: ${winner.name} wins!` : 'Game over: All players eliminated!'
        }
    }

    return { victory: false };
}

export default TurnManager;
