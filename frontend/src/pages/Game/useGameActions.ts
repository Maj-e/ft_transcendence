/**
 * useGameActions.ts — Player action handlers for the game scene.
 *
 * Encapsulates:
 *   • doAnimatedMove  — move with cell-by-cell walk animation
 *   • doAnimatedAttack — attack with swing/shot + hit animations
 *   • handleEndTurn   — end the current player's turn
 *   • handleChangeWeapon — free-action weapon swap
 *   • doLocalEndTurn  — end turn in the local engine and check for new round
 */

import { useCallback, MutableRefObject } from 'react';
import type { Position, GamePlayer, GameState, GameMode } from './types';
import type { PlayerAnim } from './useAnimations';
import type { GameEngine } from './GameEngine';
import type { MultiplayerActions } from './useMultiplayer';
import { orthogonalPath } from './Actions';
import {
  playSoundWalk, playSoundMeleeHit, playSoundRangedHit, playSoundMiss,
  playSoundEndTurn, playSoundWeaponSwap, playSoundDeath,
} from './useSound';

/* ──────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────── */

interface ActionHookDeps {
  engineRef: MutableRefObject<GameEngine | null>;
  gameState: GameState | null;
  gameMode: GameMode;
  humanPlayer: GamePlayer | null;
  isPlayerTurn: boolean;
  animBusy: boolean;
  mpActions: MultiplayerActions;
  setGameState: React.Dispatch<React.SetStateAction<GameState | null>>;
  setAnimBusy: React.Dispatch<React.SetStateAction<boolean>>;
  animateWalk: (pid: string, from: Position, to: Position) => Promise<void>;
  animateAttack: (aId: string, tId: string, aPos: Position, tPos: Position, ranged: boolean) => Promise<void>;
  animatingPlayersRef: MutableRefObject<Set<string>>;
  setPlayerAnims: React.Dispatch<React.SetStateAction<Record<string, PlayerAnim>>>;
}

/* ──────────────────────────────────────────────
 * Hook
 * ────────────────────────────────────────────── */

export function useGameActions({
  engineRef,
  gameState,
  gameMode,
  humanPlayer,
  isPlayerTurn,
  animBusy,
  mpActions,
  setGameState,
  setAnimBusy,
  animateWalk,
  animateAttack,
  animatingPlayersRef,
  setPlayerAnims,
}: ActionHookDeps) {
  /* ── Move with animation ── */
  const doAnimatedMove = useCallback(
    async (playerId: string, target: Position) => {
      if (gameMode === 'online') {
        setAnimBusy(true);
        /* Validate move on server FIRST — only animate if accepted */
        const result = await mpActions.sendAction({ type: 'move', x: target.x, y: target.y });
        if (!result || !result.success) {
          setAnimBusy(false);
          return;
        }
        const player = gameState?.players.find((p) => p.id === playerId);
        if (player) {
          const from = { ...player.position };
          animatingPlayersRef.current.add(playerId);
          const path = orthogonalPath(from, target);
          for (let i = 1; i < path.length; i++) {
            playSoundWalk();
            await animateWalk(playerId, path[i - 1], path[i]);
          }
          animatingPlayersRef.current.delete(playerId);
        }
        setAnimBusy(false);
        return;
      }

      const engine = engineRef.current;
      if (!engine) return;
      const player = engine.state.players.find((p) => p.id === playerId);
      if (!player) return;

      const from = { ...player.position };
      const result = engine.movePlayer(playerId, target);
      if (!result.success) return;

      setAnimBusy(true);
      const path = orthogonalPath(from, target);
      for (let i = 1; i < path.length; i++) {
        playSoundWalk();
        await animateWalk(playerId, path[i - 1], path[i]);
      }
      setGameState(engine.getSnapshot());
      setAnimBusy(false);
    },
    [animateWalk, gameMode, gameState, mpActions, engineRef, setAnimBusy, setGameState, animatingPlayersRef],
  );

  /* ── Attack with animation ── */
  const doAnimatedAttack = useCallback(
    async (attackerId: string, targetId: string, skill: 'melee' | 'ranged' | 'magic') => {
      if (gameMode === 'online') {
        const attacker = gameState?.players.find((p) => p.id === attackerId);
        const target   = gameState?.players.find((p) => p.id === targetId);
        if (!attacker || !target) return;

        setAnimBusy(true);
        const isRanged = skill === 'ranged' || skill === 'magic';
        await animateAttack(attackerId, targetId, attacker.position, target.position, isRanged);
        /* Play attack impact sound (server will confirm hit/miss but play sound optimistically) */
        if (isRanged) playSoundRangedHit(); else playSoundMeleeHit();
        await mpActions.sendAction({ type: 'attack', targetId });
        /* Server actionLog now handles combat log entries for all clients */
        setAnimBusy(false);
        return;
      }

      const engine = engineRef.current;
      if (!engine) return;
      const attacker = engine.state.players.find((p) => p.id === attackerId);
      const target   = engine.state.players.find((p) => p.id === targetId);
      if (!attacker || !target) return;

      setAnimBusy(true);
      const isRanged = skill === 'ranged' || skill === 'magic';
      await animateAttack(attackerId, targetId, attacker.position, target.position, isRanged);

      const prevHP = target.currentHP;
      engine.attackPlayer(attackerId, targetId);
      setGameState(engine.getSnapshot());

      /* Sound based on whether the attack hit */
      const newTarget = engine.state.players.find((p) => p.id === targetId);
      if (newTarget && newTarget.currentHP < prevHP) {
        if (isRanged) playSoundRangedHit(); else playSoundMeleeHit();
      } else {
        playSoundMiss();
      }

      const updatedTarget = engine.state.players.find((p) => p.id === targetId);
      if (updatedTarget && !updatedTarget.alive) {
        playSoundDeath();
        setPlayerAnims((prev) => ({
          ...prev,
          [targetId]: { ...prev[targetId], animState: 'death' },
        }));
      }
      setAnimBusy(false);
    },
    [animateAttack, gameMode, gameState, mpActions, engineRef, setAnimBusy, setGameState, setPlayerAnims],
  );

  /* ── End turn (local engine) ── */
  const doLocalEndTurn = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    /* Guard: if attackPlayer() already auto-ended the turn, don't advance again */
    const curPlayer = engine.getCurrentPlayer();
    if (!curPlayer || curPlayer.isAI) return; // turn already moved past human
    engine.endTurn();
    const snap = engine.getSnapshot();
    setGameState(snap);
  }, [engineRef, setGameState]);

  /* ── End turn (handles both online and local) ── */
  const handleEndTurn = useCallback(() => {
    if (!isPlayerTurn || animBusy) return;
    playSoundEndTurn();
    if (gameMode === 'online') {
      mpActions.sendAction({ type: 'endTurn' });
      return;
    }
    doLocalEndTurn();
  }, [isPlayerTurn, animBusy, gameMode, mpActions, humanPlayer, doLocalEndTurn]);

  /* ── Weapon change (free action) ── */
  const handleChangeWeapon = useCallback(
    (weaponId: string) => {
      if (!humanPlayer || !isPlayerTurn) return;
      playSoundWeaponSwap();
      if (gameMode === 'online') {
        mpActions.sendAction({ type: 'changeWeapon', weaponId });
        return;
      }
      if (!engineRef.current) return;
      engineRef.current.changeWeapon(humanPlayer.id, weaponId);
      setGameState(engineRef.current.getSnapshot());
    },
    [humanPlayer, isPlayerTurn, gameMode, mpActions, engineRef, setGameState],
  );

  return { doAnimatedMove, doAnimatedAttack, doLocalEndTurn, handleEndTurn, handleChangeWeapon };
}
