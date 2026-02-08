// Actions.tsx
import { Player } from "./Player";
import { SquareCellId } from "./Boards";

export function movePlayer(
  player: Player,
  selectedCell: SquareCellId | null
): Player {
  if (!selectedCell) return player;
  if (player.type === "square") {
    return { ...player, cellX: selectedCell.x, cellY: selectedCell.y };
  }
  return player;
}

// Compute shortest path on an empty square grid (4-neighbour moves) using BFS.
export function computePath(start: SquareCellId, target: SquareCellId, size: number): SquareCellId[] {
  if (start.x === target.x && start.y === target.y) return [start];
  const inBounds = (x: number, y: number) => x >= 0 && y >= 0 && x < size && y < size;
  const dirs = [
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: 0, dy: -1 },
  ];
  const key = (c: SquareCellId) => `${c.x},${c.y}`;
  const queue: SquareCellId[] = [start];
  const visited = new Set<string>([key(start)]);
  const parent = new Map<string, string | null>();
  parent.set(key(start), null);

  let found = false;
  while (queue.length > 0) {
    const cur = queue.shift() as SquareCellId;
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
      visited.add(nk);
      parent.set(nk, key(cur));
      queue.push({ x: nx, y: ny });
    }
  }

  if (!found) return [start];
  // Reconstruct path
  const pathReversed: SquareCellId[] = [];
  let curKey = key(target);
  while (curKey) {
    const [sx, sy] = curKey.split(",").map((s) => parseInt(s, 10));
    pathReversed.push({ x: sx, y: sy });
    const p = parent.get(curKey) ?? null;
    if (!p) break;
    curKey = p;
  }
  return pathReversed.reverse();
}
