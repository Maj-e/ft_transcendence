/**
 * useAnimations.ts — Walk, attack, and remote-move animation hooks.
 *
 * Provides reusable animation callbacks that operate on a shared
 * `playerAnims` state map (playerId → PlayerAnim).
 */

import { useCallback, MutableRefObject } from 'react';
import type { Position } from './types';
import type { AnimState } from './PlayerMesh';
import { gridToWorld, angleBetween, WALK_CELL_MS } from './gameHelpers';
import { orthogonalPath } from './Actions';

/* ──────────────────────────────────────────────
 * Per-player animation tracking
 * ────────────────────────────────────────────── */

export interface PlayerAnim {
  /** Current animation clip being played. */
  animState: AnimState;
  /** Animated world position during walk. */
  worldPos: { x: number; z: number };
  /** Direction the model faces (radians). */
  facingAngle: number;
}

/* ──────────────────────────────────────────────
 * Hook
 * ────────────────────────────────────────────── */

export function useAnimations(
  setPlayerAnims: React.Dispatch<React.SetStateAction<Record<string, PlayerAnim>>>,
  animatingPlayersRef: MutableRefObject<Set<string>>,
) {
  /**
   * Animate a single-cell walk step from `from` to `to`.
   * Resolves when the cell-to-cell lerp finishes.
   */
  const animateWalk = useCallback(
    (playerId: string, from: Position, to: Position): Promise<void> => {
      return new Promise((resolve) => {
        const startWorld = gridToWorld(from);
        const endWorld   = gridToWorld(to);
        const angle      = angleBetween(from, to);
        const startTime  = performance.now();

        setPlayerAnims((prev) => ({
          ...prev,
          [playerId]: { animState: 'walk', worldPos: startWorld, facingAngle: angle },
        }));

        function step() {
          const elapsed = performance.now() - startTime;
          const t = Math.min(1, elapsed / WALK_CELL_MS);
          const wx = startWorld.x + (endWorld.x - startWorld.x) * t;
          const wz = startWorld.z + (endWorld.z - startWorld.z) * t;

          setPlayerAnims((prev) => ({
            ...prev,
            [playerId]: { ...prev[playerId], worldPos: { x: wx, z: wz } },
          }));

          if (t < 1) {
            requestAnimationFrame(step);
          } else {
            setPlayerAnims((prev) => ({
              ...prev,
              [playerId]: { ...prev[playerId], animState: 'idle', worldPos: endWorld },
            }));
            resolve();
          }
        }
        requestAnimationFrame(step);
      });
    },
    [setPlayerAnims],
  );

  /**
   * Play an attack animation on the attacker and a hit animation on the target.
   * Resolves after both animations finish (~800ms).
   */
  const animateAttack = useCallback(
    (
      attackerId: string,
      targetId: string,
      attackerPos: Position,
      targetPos: Position,
      isRanged: boolean,
    ): Promise<void> => {
      return new Promise((resolve) => {
        const angle    = angleBetween(attackerPos, targetPos);
        const animType: AnimState = isRanged ? 'attack_ranged' : 'attack_melee';

        setPlayerAnims((prev) => ({
          ...prev,
          [attackerId]: { ...prev[attackerId], animState: animType, facingAngle: angle },
        }));

        setTimeout(() => {
          setPlayerAnims((prev) => ({
            ...prev,
            [targetId]: { ...prev[targetId], animState: 'hit' },
          }));
        }, 300);

        setTimeout(() => {
          setPlayerAnims((prev) => ({
            ...prev,
            [attackerId]: { ...prev[attackerId], animState: 'idle' },
            [targetId]:   { ...prev[targetId], animState: 'idle' },
          }));
          resolve();
        }, 800);
      });
    },
    [setPlayerAnims],
  );

  /**
   * Animate a remote player moving from `from` to `to` cell-by-cell.
   * Fire-and-forget — marks the player in `animatingPlayersRef` while active.
   */
  const animateRemoteMove = useCallback(
    async (playerId: string, from: Position, to: Position) => {
      animatingPlayersRef.current.add(playerId);
      const path = orthogonalPath(from, to);
      for (let i = 1; i < path.length; i++) {
        await animateWalk(playerId, path[i - 1], path[i]);
      }
      setPlayerAnims((prev) => ({
        ...prev,
        [playerId]: { ...prev[playerId], animState: 'idle', worldPos: gridToWorld(to) },
      }));
      animatingPlayersRef.current.delete(playerId);
    },
    [animateWalk, setPlayerAnims, animatingPlayersRef],
  );

  return { animateWalk, animateAttack, animateRemoteMove };
}
