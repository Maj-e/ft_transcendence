/**
 * gameHelpers.ts — Shared constants and utility functions for the game scene.
 *
 * Keeps pure helper logic out of component files.
 */

import type { Position } from './types';
import { DEFAULT_GRID_SIZE } from './types';

/* ──────────────────────────────────────────────
 * Constants
 * ────────────────────────────────────────────── */

export const GRID_SIZE   = DEFAULT_GRID_SIZE;
export const CELL_SIZE   = 1;
export const FOV         = 50;
export const NUM_ENEMIES = 3;
/** Delay between AI sub-actions (ms). */
export const AI_DELAY_MS = 400;
/** Max pointer-down duration (ms) to count as a "click" vs a "drag". */
export const CLICK_THRESHOLD_MS = 200;
/** Max pointer movement (px) to count as a "click" vs a "drag". */
export const CLICK_THRESHOLD_PX = 6;
/** Animation time per cell during a walk (ms). */
export const WALK_CELL_MS = 200;

/* ──────────────────────────────────────────────
 * Grid ↔ World conversion
 * ────────────────────────────────────────────── */

/** Convert a grid (x, y) position to a 3-D world (x, z) coordinate. */
export function gridToWorld(pos: Position): { x: number; z: number } {
  const offset = (GRID_SIZE * CELL_SIZE) / 2 - CELL_SIZE / 2;
  return { x: pos.x * CELL_SIZE - offset, z: pos.y * CELL_SIZE - offset };
}

/** Angle (radians) from one grid cell to another — used for model facing. */
export function angleBetween(from: Position, to: Position): number {
  return Math.atan2(to.x - from.x, to.y - from.y);
}

/* ──────────────────────────────────────────────
 * Camera
 * ────────────────────────────────────────────── */

/** Compute a good default camera position based on grid size and screen aspect. */
export function computeCameraPos(): [number, number, number] {
  const boardSize = GRID_SIZE * CELL_SIZE;
  const aspect =
    typeof window !== 'undefined'
      ? window.innerWidth / Math.max(1, window.innerHeight)
      : 1.6;
  const fovRad  = (FOV * Math.PI) / 180;
  const fovHRad = 2 * Math.atan(Math.tan(fovRad / 2) * aspect);
  const dH      = (boardSize / 2) / Math.tan(fovHRad / 2);
  const d       = dH * 0.85;
  return [0, Math.max(4, d * 0.45), Math.max(8, d * 0.9)];
}

/* ──────────────────────────────────────────────
 * Misc
 * ────────────────────────────────────────────── */

/** Promise-based sleep. */
export function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
