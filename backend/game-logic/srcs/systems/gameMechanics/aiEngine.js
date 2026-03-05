/**
 * aiEngine.js — Server-side AI decision-making for single-player games.
 *
 * Uses the existing TurnManager to perform actions (move, attack, endTurn).
 * AI strategy: attack lowest-HP enemy → move toward nearest enemy → attack again.
 */
import { getManhattanDistance } from './mechanics.js';

/**
 * Execute a full AI turn for the current active player.
 * The player MUST be an AI (isAI === true) and it must be their turn.
 *
 * @param {TurnManager} tm  — the game's TurnManager instance
 * @returns {object[]}      — array of action results for logging
 */
export function executeAITurn(tm) {
    const ai = tm.activePlayer;
    if (!ai || !ai.isAI || ai.isDead) return [];

    const aiId = ai.id;
    const results = [];

    // Loop: try attack → move → attack until committed or out of options
    let safety = 10; // prevent infinite loops
    while (!ai.hasCommitted && !ai.isDead && !tm.gameOver && safety-- > 0) {
        const attacked = aiTryAttack(tm, ai);
        if (attacked) {
            results.push(attacked);
            break; // attack always commits (ends turn via performAction)
        }

        const moved = aiTryMove(tm, ai);
        if (moved) {
            results.push(moved);
            // After moving, try to attack again
            continue;
        }

        // Can't attack or move — end turn
        break;
    }

    // If the AI is still the active player (didn't auto-end via attack),
    // manually end the turn
    if (tm.activePlayer?.id === aiId && !tm.gameOver) {
        const endResult = tm.performAction(aiId, { type: 'endTurn' });
        results.push(endResult);
    }

    return results;
}

/**
 * Try to attack the lowest-HP enemy within weapon range.
 * @returns {object|null} action result, or null if no valid target
 */
function aiTryAttack(tm, ai) {
    if (ai.hasCommitted || !ai.weapon) return null;
    const moveCount = ai.moveCount || 0;
    if (moveCount >= 2) return null;

    const range = ai.weapon.range;
    const enemies = tm.players.filter(p =>
        !p.isDead && p.id !== ai.id && !p.isAI
    );

    // Filter to enemies in weapon range
    const inRange = enemies.filter(e => {
        try { return getManhattanDistance(ai.position, e.position) <= range; }
        catch { return false; }
    });

    if (inRange.length === 0) return null;

    // Focus fire: target lowest HP
    inRange.sort((a, b) => a.currentHP - b.currentHP);
    const target = inRange[0];

    return tm.performAction(ai.id, { type: 'attack', targetId: target.id });
}

/**
 * Move toward the nearest human enemy.
 * @returns {object|null} action result, or null if can't/shouldn't move
 */
function aiTryMove(tm, ai) {
    if (ai.hasCommitted) return null;
    const moveCount = ai.moveCount || 0;
    if (moveCount >= 2) return null;

    const enemies = tm.players.filter(p => !p.isDead && !p.isAI && p.id !== ai.id);
    if (enemies.length === 0) return null;

    // Find nearest enemy
    enemies.sort((a, b) => {
        const da = getManhattanDistance(ai.position, a.position);
        const db = getManhattanDistance(ai.position, b.position);
        return da - db;
    });
    const target = enemies[0];
    const dist = getManhattanDistance(ai.position, target.position);

    // If already in weapon range, don't move
    if (ai.weapon && dist <= ai.weapon.range) return null;

    // Find best cell within movement range that gets closer to target
    const moveRange = ai.movement;
    const mapWidth = tm.map[0]?.length ?? 20;
    const mapHeight = tm.map?.length ?? 20;

    let bestPos = null;
    let bestDist = Infinity;

    for (let dx = -moveRange; dx <= moveRange; dx++) {
        for (let dy = -moveRange; dy <= moveRange; dy++) {
            const nx = ai.position.x + dx;
            const ny = ai.position.y + dy;
            if (nx < 0 || ny < 0 || nx >= mapWidth || ny >= mapHeight) continue;
            const candidate = { x: nx, y: ny };
            if (getManhattanDistance(ai.position, candidate) > moveRange) continue;
            if (!tm.isEmptyCell(candidate)) continue;

            const d = getManhattanDistance(candidate, target.position);
            if (d < bestDist) {
                bestDist = d;
                bestPos = candidate;
            }
        }
    }

    if (!bestPos) return null;

    return tm.performAction(ai.id, { type: 'move', x: bestPos.x, y: bestPos.y });
}

/**
 * Run AI turns in a loop: after each AI turn ends, if the next active player
 * is also an AI, execute their turn too. Stops when it's a human's turn
 * or the game is over.
 *
 * @param {TurnManager} tm
 * @returns {object[]} all action results accumulated
 */
export function runAITurns(tm) {
    const allResults = [];
    let safety = 50; // max iterations to prevent infinite loops

    while (tm.activePlayer?.isAI && !tm.gameOver && safety-- > 0) {
        const results = executeAITurn(tm);
        allResults.push(...results);
    }

    return allResults;
}
