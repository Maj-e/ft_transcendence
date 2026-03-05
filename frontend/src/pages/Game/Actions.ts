/**
 * Actions.ts — Pure utility functions for movement & range computation.
 *
 * All distance calculations use Chebyshev (8-directional / chessboard)
 * distance to match game-logic.
 */

import { Position } from './types';

/* ──────────────────────────────────────────────
 * Distance
 * ────────────────────────────────────────────── */

/** Chebyshev (chessboard) distance — max(|dx|, |dy|). Used for attack range. */
export function chebyshev(a: Position, b: Position): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

/** Manhattan (taxicab) distance — |dx|+|dy|. Used for movement. */
export function manhattan(a: Position, b: Position): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/**
 * Build an orthogonal (no-diagonal) path from `start` to `target`.
 * Moves along X first, then Y. Each step is exactly 1 cell.
 */
export function orthogonalPath(start: Position, target: Position): Position[] {
  const path: Position[] = [{ ...start }];
  let cx = start.x;
  let cy = start.y;
  const sx = target.x > start.x ? 1 : target.x < start.x ? -1 : 0;
  const sy = target.y > start.y ? 1 : target.y < start.y ? -1 : 0;
  while (cx !== target.x) {
    cx += sx;
    path.push({ x: cx, y: cy });
  }
  while (cy !== target.y) {
    cy += sy;
    path.push({ x: cx, y: cy });
  }
  return path;
}

/* ──────────────────────────────────────────────
 * Pathfinding (8-directional BFS)
 * ────────────────────────────────────────────── */

type OccupiedSet = Set<string>;

function posKey(p: Position): string {
  return `${p.x},${p.y}`;
}

/**
 * BFS on an 8-connected grid, avoiding occupied cells.
 * Returns the shortest path from `start` to `target` (inclusive).
 * If no path exists, returns [start].
 */
export function computePath(
  start: Position,
  target: Position,
  gridSize: number,
  occupied: OccupiedSet = new Set(),
): Position[] {
  if (start.x === target.x && start.y === target.y) return [start];

  const inBounds = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < gridSize && y < gridSize;

  /* 8 cardinal + diagonal directions. */
  const dirs = [
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: 0, dy: -1 },
    { dx: 1, dy: 1 },
    { dx: 1, dy: -1 },
    { dx: -1, dy: 1 },
    { dx: -1, dy: -1 },
  ];

  const queue: Position[] = [start];
  const visited = new Set<string>([posKey(start)]);
  const parent = new Map<string, string | null>();
  parent.set(posKey(start), null);

  let found = false;
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.x === target.x && cur.y === target.y) {
      found = true;
      break;
    }
    for (const d of dirs) {
      const nx = cur.x + d.dx;
      const ny = cur.y + d.dy;
      if (!inBounds(nx, ny)) continue;
      const nk = `${nx},${ny}`;
      if (visited.has(nk)) continue;
      /* Allow moving through target cell even if occupied (for attack targeting). */
      if (occupied.has(nk) && !(nx === target.x && ny === target.y)) continue;
      visited.add(nk);
      parent.set(nk, posKey(cur));
      queue.push({ x: nx, y: ny });
    }
  }

  if (!found) return [start];

  /* Reconstruct path. */
  const path: Position[] = [];
  let k: string | null = posKey(target);
  while (k) {
    const [sx, sy] = k.split(',').map(Number);
    path.push({ x: sx, y: sy });
    k = parent.get(k) ?? null;
  }
  return path.reverse();
}

/* ──────────────────────────────────────────────
 * Range queries
 * ────────────────────────────────────────────── */

/**
 * Return all positions within `range` of `center` (Chebyshev), bounded by grid.
 * Excludes the center itself.
 */
export function getCellsInRange(
  center: Position,
  range: number,
  gridSize: number,
): Position[] {
  const cells: Position[] = [];
  for (let x = Math.max(0, center.x - range); x <= Math.min(gridSize - 1, center.x + range); x++) {
    for (let y = Math.max(0, center.y - range); y <= Math.min(gridSize - 1, center.y + range); y++) {
      if (x === center.x && y === center.y) continue;
      cells.push({ x, y });
    }
  }
  return cells;
}
