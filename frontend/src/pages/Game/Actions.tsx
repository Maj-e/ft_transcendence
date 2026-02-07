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
