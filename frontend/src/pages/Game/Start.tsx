// Start.tsx

import { Player } from "./Player";
import { SquareCellId } from "./Boards";

export function handleStart(name: string, size: number): { playerName: string; boardShape: "square"; selectedCell: SquareCellId | null; player: Player } {
  const x = Math.floor(Math.random() * size);
  const y = Math.floor(Math.random() * size);
  const player: Player = { type: "square", cellX: x, cellY: y };
  return {
    playerName: name,
    boardShape: "square",
    selectedCell: null,
    player,
  };
}
