/**
 * useAI.ts — AI turn loop for local (vs-AI) games.
 *
 * Runs one or more AI players' turns sequentially, animating each step
 * (walk → pause → attack) so the player can follow the action.
 */

import { useCallback } from 'react';
import type { Position, GameState, GamePlayer } from './types';
import type { AnimState } from './PlayerMesh';
import type { PlayerAnim } from './useAnimations';
import type { GameEngine } from './GameEngine';
import { gridToWorld, angleBetween, AI_DELAY_MS, sleep } from './gameHelpers';
import { orthogonalPath, chebyshev, manhattan } from './Actions';

/* ──────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────── */

interface AIHookDeps {
  engineRef: React.MutableRefObject<GameEngine | null>;
  setGameState: React.Dispatch<React.SetStateAction<GameState | null>>;
  setPlayerAnims: React.Dispatch<React.SetStateAction<Record<number, PlayerAnim>>>;
  setAiTurnActive: React.Dispatch<React.SetStateAction<boolean>>;
  setAnimBusy: React.Dispatch<React.SetStateAction<boolean>>;
  animateWalk: (playerId: number, from: Position, to: Position) => Promise<void>;
}

/* ──────────────────────────────────────────────
 * AI helpers — manually step the engine so we can animate each action
 * ────────────────────────────────────────────── */

/** Try to attack the weakest reachable enemy. Returns true if an attack was executed. */
function aiTryAttack(
  engine: GameEngine,
  ai: GamePlayer,
  setPlayerAnims: React.Dispatch<React.SetStateAction<Record<number, PlayerAnim>>>,
): boolean {
  if (ai.alreadyAttacked || ai.hasCommitted || !ai.weapon) return false;
  const targets = engine.getValidTargets(ai.id);
  if (targets.length === 0) return false;
  targets.sort((a, b) => a.currentHP - b.currentHP);
  const target = targets[0];

  const isRanged = ai.weapon.type === 'ranged' || ai.weapon.attack_skill === 'magic';
  const angle = angleBetween(ai.position, target.position);

  setPlayerAnims((prev) => ({
    ...prev,
    [ai.id]: { ...prev[ai.id], animState: (isRanged ? 'attack_ranged' : 'attack_melee') as AnimState, facingAngle: angle },
  }));

  engine.attackPlayer(ai.id, target.id);

  const updatedTarget = engine.state.players.find((p) => p.id === target.id);
  if (updatedTarget && !updatedTarget.alive) {
    setPlayerAnims((prev) => ({ ...prev, [target.id]: { ...prev[target.id], animState: 'death' } }));
  } else {
    setPlayerAnims((prev) => ({ ...prev, [target.id]: { ...prev[target.id], animState: 'hit' } }));
  }
  return true;
}

/** Try to move closer to the nearest human player. Returns true if a move was made. */
function aiTryMove(engine: GameEngine, ai: GamePlayer): boolean {
  if (ai.hasMoved || ai.hasCommitted) return false;
  const enemies = engine.state.players.filter((p) => p.alive && !p.isAI);
  if (enemies.length === 0) return false;
  enemies.sort((a, b) => manhattan(ai.position, a.position) - manhattan(ai.position, b.position));
  const nearestEnemy = enemies[0];
  if (ai.weapon && chebyshev(ai.position, nearestEnemy.position) <= ai.weapon.range) return false;

  const moveRange = engine.getMovementRange(ai.id);
  if (moveRange.length === 0) return false;

  let bestPos: Position | null = null;
  let bestDist = Infinity;
  for (const cell of moveRange) {
    const d = manhattan(cell, nearestEnemy.position);
    if (d < bestDist) { bestDist = d; bestPos = cell; }
  }
  if (!bestPos) return false;

  engine.movePlayer(ai.id, bestPos);
  return true;
}

/* ──────────────────────────────────────────────
 * Hook
 * ────────────────────────────────────────────── */

export function useAI({
  engineRef,
  setGameState,
  setPlayerAnims,
  setAiTurnActive,
  setAnimBusy,
  animateWalk,
}: AIHookDeps) {
  /**
   * Process all consecutive AI turns, animating each action step.
   * Exits when a human player's turn is reached or the game ends.
   */
  const runAITurns = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine) return;

    setAiTurnActive(true);
    setAnimBusy(true);
    let guard = 0;

    while (guard < 20) {
      guard++;
      const cur = engine.getCurrentPlayer();
      if (!cur || !cur.isAI || engine.state.phase === 'gameOver') break;

      const curId = cur.id; /* remember who is playing */

      /* Step through AI actions one at a time */
      while (!cur.hasCommitted && cur.alive && engine.state.phase === 'playing') {
        const prevPos = { ...cur.position };
        const didAttack = aiTryAttack(engine, cur, setPlayerAnims);
        const didMove   = !didAttack && aiTryMove(engine, cur);
        if (!didAttack && !didMove) break;

        /* If the AI attacked, wait for attack + hit animation to be visible */
        if (didAttack) {
          await sleep(900);
          /* Reset attacker to idle */
          setPlayerAnims((prev) => ({
            ...prev,
            [curId]: { ...prev[curId], animState: 'idle' },
          }));
        }

        /* Animate walk if the position changed */
        if (didMove && (cur.position.x !== prevPos.x || cur.position.y !== prevPos.y)) {
          const path = orthogonalPath(prevPos, cur.position);
          for (let i = 1; i < path.length; i++) {
            await animateWalk(cur.id, path[i - 1], path[i]);
          }
        }

        setGameState(engine.getSnapshot());
        await sleep(AI_DELAY_MS);
      }

      /* Only call endTurn if attackPlayer() didn't already advance the turn */
      const stillSamePlayer = engine.getCurrentPlayer()?.id === curId;
      if (stillSamePlayer) {
        engine.endTurn();
      }
      setGameState(engine.getSnapshot());

      /* Initiative is only shown once at game start; subsequent rounds
       * re-roll internally but we do NOT show the overlay again. */

      /* Init anim for next player's turn */
      const nextPlayer = engine.getCurrentPlayer();
      if (nextPlayer) {
        setPlayerAnims((prev) => {
          const w = gridToWorld(nextPlayer.position);
          return {
            ...prev,
            [nextPlayer.id]: { ...prev[nextPlayer.id], worldPos: w, animState: 'idle' },
          };
        });
      }
    }

    setAiTurnActive(false);
    setAnimBusy(false);
    setGameState(engine.getSnapshot());
  }, [
    engineRef, setGameState, setPlayerAnims, setAiTurnActive,
    setAnimBusy, animateWalk,
  ]);

  return { runAITurns };
}
