/**
 * useGameActions.ts — Player action handlers for the game scene.
 *
 * Encapsulates:
 *   • doAnimatedMove  — move with cell-by-cell walk animation
 *   • doAnimatedAttack — attack with swing/shot + hit animations
 *   • handleEndTurn   — end the current player's turn
 *   • handleChangeWeapon — free-action weapon swap
 *
 * All actions are dispatched through mpActions.sendAction(), which works
 * for both online and local (backend-driven) game modes.
 */

import { useCallback, MutableRefObject } from 'react';
import type { Position, GamePlayer, GameState } from './types';
import type { MultiplayerActions } from './useMultiplayer';
import { orthogonalPath } from './Actions';
import {
  playSoundWalk, playSoundMeleeHit, playSoundRangedHit,
  playSoundEndTurn, playSoundWeaponSwap,
} from './useSound';

/* ──────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────── */

interface ActionHookDeps {
  gameState: GameState | null;
  humanPlayer: GamePlayer | null;
  isPlayerTurn: boolean;
  animBusy: boolean;
  mpActions: MultiplayerActions;
  setAnimBusy: React.Dispatch<React.SetStateAction<boolean>>;
  animateWalk: (pid: string, from: Position, to: Position) => Promise<void>;
  animateAttack: (aId: string, tId: string, aPos: Position, tPos: Position, ranged: boolean) => Promise<void>;
  animatingPlayersRef: MutableRefObject<Set<string>>;
}

/* ──────────────────────────────────────────────
 * Hook
 * ────────────────────────────────────────────── */

export function useGameActions({
  gameState,
  humanPlayer,
  isPlayerTurn,
  animBusy,
  mpActions,
  setAnimBusy,
  animateWalk,
  animateAttack,
  animatingPlayersRef,
}: ActionHookDeps) {
  /* ── Move with animation ── */
  const doAnimatedMove = useCallback(
    async (playerId: string, target: Position) => {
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
    },
    [animateWalk, gameState, mpActions, setAnimBusy, animatingPlayersRef],
  );

  /* ── Attack with animation ── */
  const doAnimatedAttack = useCallback(
    async (attackerId: string, targetId: string, skill: 'melee' | 'ranged' | 'magic') => {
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
    },
    [animateAttack, gameState, mpActions, setAnimBusy],
  );

  /* ── End turn ── */
  const handleEndTurn = useCallback(() => {
    if (!isPlayerTurn || animBusy) return;
    playSoundEndTurn();
    mpActions.sendAction({ type: 'endTurn' });
  }, [isPlayerTurn, animBusy, mpActions]);

  /* ── Weapon change (free action) ── */
  const handleChangeWeapon = useCallback(
    (weaponId: string) => {
      if (!humanPlayer || !isPlayerTurn) return;
      playSoundWeaponSwap();
      mpActions.sendAction({ type: 'changeWeapon', weaponId });
    },
    [humanPlayer, isPlayerTurn, mpActions],
  );

  return { doAnimatedMove, doAnimatedAttack, handleEndTurn, handleChangeWeapon };
}
