/**
 * useAI.ts — AI turn loop for local (vs-AI) games.
 *
 * Runs one or more AI players' turns sequentially, animating each step
 * (walk → pause → attack/spell) so the player can follow the action.
 */

import { useCallback, useRef } from 'react';
import type { Position, GameState, GamePlayer } from './types';
import type { AnimState } from './PlayerMesh';
import type { PlayerAnim } from './useAnimations';
import type { GameEngine } from './GameEngine';
import { gridToWorld, angleBetween, AI_DELAY_MS, sleep } from './gameHelpers';
import { orthogonalPath, chebyshev, manhattan } from './Actions';
import { SPELLS } from './gameData';

/* ──────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────── */

interface AIHookDeps {
  engineRef: React.MutableRefObject<GameEngine | null>;
  setGameState: React.Dispatch<React.SetStateAction<GameState | null>>;
  setPlayerAnims: React.Dispatch<React.SetStateAction<Record<string, PlayerAnim>>>;
  setAiTurnActive: React.Dispatch<React.SetStateAction<boolean>>;
  setAnimBusy: React.Dispatch<React.SetStateAction<boolean>>;
  animateWalk: (playerId: string, from: Position, to: Position) => Promise<void>;
}

/* ──────────────────────────────────────────────
 * AI helpers — manually step the engine so we can animate each action
 * ────────────────────────────────────────────── */

/** Try to cast a damage spell on an enemy. Returns true if a spell was cast. */
function aiTryCastSpell(
  engine: GameEngine,
  ai: GamePlayer,
  setPlayerAnims: React.Dispatch<React.SetStateAction<Record<string, PlayerAnim>>>,
): boolean {
  if (ai.hasCommitted) return false;
  if (!ai.spells || ai.spells.length === 0) return false;

  const available = engine.getAvailableSpells(ai.id);
  if (available.length === 0) return false;

  /* Only attempt spells if it's actually this AI's turn */
  if (engine.getCurrentPlayer()?.id !== ai.id) return false;

  /* Try self-heal first if HP low */
  if (ai.currentHP < ai.maxHP * 0.5) {
    const heals = available.filter((sid) => {
      const s = SPELLS[sid];
      return s && s.target === 'self' && (s.type === 'heal' || s.type === 'buff');
    });
    if (heals.length > 0) {
      const spellId = heals[0];
      const spell = SPELLS[spellId];
      setPlayerAnims((prev) => ({
        ...prev,
        [ai.id]: { ...prev[ai.id], animState: 'attack_ranged' as AnimState },
      }));
      const ok = engine.castSpell(ai.id, spellId);
      if (!ok) return false; /* spell failed (turn already advanced?) */
      console.debug(`[AI] ${ai.name} casts self-spell ${spell?.name ?? spellId}`);
      return true;
    }
  }

  /* Try damage spell on weakest enemy in range */
  const enemies = engine.state.players.filter((p) => p.alive && !p.isAI);
  if (enemies.length === 0) return false;

  for (const spellId of available) {
    const spell = SPELLS[spellId];
    if (!spell || spell.target !== 'enemy' || spell.type !== 'damage') continue;
    const range = spell.range ?? 6;
    const inRange = enemies.filter((e) => chebyshev(ai.position, e.position) <= range);
    if (inRange.length === 0) continue;
    inRange.sort((a, b) => a.currentHP - b.currentHP);
    const target = inRange[0];

    const angle = angleBetween(ai.position, target.position);
    setPlayerAnims((prev) => ({
      ...prev,
      [ai.id]: { ...prev[ai.id], animState: 'attack_ranged' as AnimState, facingAngle: angle },
    }));

    const ok = engine.castSpell(ai.id, spellId, target.id);
    if (!ok) continue; /* spell failed — try next spell */
    console.debug(`[AI] ${ai.name} casts ${spell.name} on ${target.name}`);

    const updatedTarget = engine.state.players.find((p) => p.id === target.id);
    if (updatedTarget && !updatedTarget.alive) {
      setPlayerAnims((prev) => ({ ...prev, [target.id]: { ...prev[target.id], animState: 'death' } }));
    } else {
      setPlayerAnims((prev) => ({ ...prev, [target.id]: { ...prev[target.id], animState: 'hit' } }));
    }
    return true;
  }

  return false;
}

/** Try to attack the weakest reachable enemy. Returns true if an attack was executed. */
function aiTryAttack(
  engine: GameEngine,
  ai: GamePlayer,
  setPlayerAnims: React.Dispatch<React.SetStateAction<Record<string, PlayerAnim>>>,
): boolean {
  if (ai.alreadyAttacked || ai.hasCommitted || !ai.weapon) return false;
  if (engine.getCurrentPlayer()?.id !== ai.id) return false; /* not our turn */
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

  const result = engine.attackPlayer(ai.id, target.id);
  if (!result) return false; /* attack failed (turn already advanced?) */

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
  /** Synchronous ref guard — prevents concurrent runs even before
   *  the React state update (setAiTurnActive) is flushed. */
  const aiRunningRef = useRef(false);

  /**
   * Process all consecutive AI turns, animating each action step.
   * Exits when a human player's turn is reached or the game ends.
   */
  const runAITurns = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine) return;
    /* Synchronous guard — immediately blocks re-entry */
    if (aiRunningRef.current) return;
    aiRunningRef.current = true;

    setAiTurnActive(true);
    setAnimBusy(true);
    let guard = 0;
    const MAX_OUTER = 20;
    const MAX_INNER = 6;

    try {

    while (guard < MAX_OUTER) {
      guard++;
      if (engine.state.phase === 'gameOver') {
        console.debug(`[AI] Game over detected at outer guard=${guard}`);
        break;
      }
      const cur = engine.getCurrentPlayer();
      if (!cur || !cur.isAI) break;

      const curId = cur.id; /* remember who is playing */
      let innerGuard = 0;

      /* Step through AI actions one at a time */
      while (innerGuard < MAX_INNER && !cur.hasCommitted && cur.alive && engine.state.phase === 'playing') {
        innerGuard++;

        /* If the turn already advanced (e.g. attackPlayer auto-called endTurn), stop */
        if (engine.getCurrentPlayer()?.id !== curId) break;

        const prevPos = { ...cur.position };

        /* Mages prefer spells over weapon attacks */
        const didCast   = aiTryCastSpell(engine, cur, setPlayerAnims);
        const didAttack = !didCast && aiTryAttack(engine, cur, setPlayerAnims);
        const didMove   = !didCast && !didAttack && aiTryMove(engine, cur);

        if (!didCast && !didAttack && !didMove) {
          console.debug(`[AI] ${cur.name} has no actions left (inner=${innerGuard})`);
          break;
        }

        /* If the AI attacked or cast a spell, wait for animation */
        if (didAttack || didCast) {
          await sleep(900);
          /* Reset attacker to idle */
          setPlayerAnims((prev) => ({
            ...prev,
            [curId]: { ...prev[curId], animState: 'idle' },
          }));

          /* If the attack/spell killed a target, pause for death animation */
          if ((engine.state.phase as string) === 'gameOver') {
            setGameState(engine.getSnapshot());
            await sleep(1800);
            break;
          }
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

      if (innerGuard >= MAX_INNER) {
        console.error(`[AI] Inner loop guard hit for ${cur.name} — forcing endTurn to prevent infinite loop`);
      }

      /* Break out if game ended during inner loop */
      if ((engine.state.phase as string) === 'gameOver') break;

      /* Only call endTurn if attackPlayer()/castSpell() didn't already advance the turn */
      const stillSamePlayer = engine.getCurrentPlayer()?.id === curId;
      if (stillSamePlayer) {
        engine.endTurn();
      }
      setGameState(engine.getSnapshot());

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

    if (guard >= MAX_OUTER) {
      console.error('[AI] Outer loop guard hit — stopping AI to prevent infinite loop');
    }

    } finally {
      aiRunningRef.current = false;
      setAiTurnActive(false);
      setAnimBusy(false);
    }
    setGameState(engine.getSnapshot());
  }, [
    engineRef, setGameState, setPlayerAnims, setAiTurnActive,
    setAnimBusy, animateWalk,
  ]);

  return { runAITurns };
}
