/**
 * Boards.tsx — 3D game board with cell highlighting.
 *
 * Each cell is a flat box rendered in a medieval grass/stone palette.
 * Supports highlighting sets: movement range (green), attack range (red),
 * selected cell (gold), and hovered cell (lighter shade).
 */

import React, { useMemo, useState, useCallback } from 'react';
import { Position, THEME, DEFAULT_GRID_SIZE } from './types';

/* ──────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────── */

export interface BoardProps {
  gridSize?: number;
  cellSize?: number;
  cellHeight?: number;
  /** Currently selected cell (e.g., player position). */
  selectedCell?: Position | null;
  /** Cells the current player can move to. */
  moveCells?: Position[];
  /** Cells the current player can attack. */
  attackCells?: Position[];
  /** Callback when any cell is clicked. */
  onCellClick?: (cell: Position) => void;
}

/* ──────────────────────────────────────────────
 * Helpers
 * ────────────────────────────────────────────── */

function posKey(p: Position): string {
  return `${p.x},${p.y}`;
}

function setFromPositions(arr: Position[]): Set<string> {
  return new Set(arr.map(posKey));
}

/* ──────────────────────────────────────────────
 * Component
 * ────────────────────────────────────────────── */

export function Board({
  gridSize = DEFAULT_GRID_SIZE,
  cellSize = 1,
  cellHeight = 0.15,
  selectedCell = null,
  moveCells = [],
  attackCells = [],
  onCellClick,
}: BoardProps) {
  const [hovered, setHovered] = useState<string | null>(null);

  /* Pre-compute sets for O(1) lookup. */
  const moveSet = useMemo(() => setFromPositions(moveCells), [moveCells]);
  const attackSet = useMemo(() => setFromPositions(attackCells), [attackCells]);

  const offset = (gridSize * cellSize) / 2 - cellSize / 2;

  const handleClick = useCallback(
    (x: number, y: number) => {
      onCellClick?.({ x, y });
    },
    [onCellClick],
  );

  /* Build cell array. */
  const cells = useMemo(() => {
    const result: React.ReactNode[] = [];

    for (let x = 0; x < gridSize; x++) {
      for (let y = 0; y < gridSize; y++) {
        const key = posKey({ x, y });
        const isSelected = selectedCell?.x === x && selectedCell?.y === y;
        const isMove = moveSet.has(key);
        const isAttack = attackSet.has(key);

        /* Base color: alternating tile pattern. */
        const checkerboard = (x + y) % 2 === 0;
        let color = checkerboard ? THEME.cellLight : THEME.cellDark;
        let emissive = '#000000';
        let emissiveIntensity = 0;
        let opacity = 1;

        if (isSelected) {
          color = THEME.selectedHighlight;
          emissive = THEME.selectedHighlight;
          emissiveIntensity = 0.6;
        } else if (isAttack) {
          emissive = '#cc3333';
          emissiveIntensity = 0.5;
          opacity = 0.92;
        } else if (isMove) {
          emissive = '#33cc66';
          emissiveIntensity = 0.4;
          opacity = 0.92;
        }

        result.push(
          <Cell
            key={key}
            x={x}
            y={y}
            cellSize={cellSize}
            cellHeight={cellHeight}
            offset={offset}
            color={color}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
            opacity={opacity}
            isHovered={hovered === key}
            onClick={() => handleClick(x, y)}
            onHover={(h) => setHovered(h ? key : null)}
          />,
        );
      }
    }
    return result;
  }, [gridSize, cellSize, cellHeight, offset, selectedCell, moveSet, attackSet, hovered, handleClick]);

  return <group>{cells}</group>;
}

/* ──────────────────────────────────────────────
 * Individual cell (memoised for performance)
 * ────────────────────────────────────────────── */

interface CellProps {
  x: number;
  y: number;
  cellSize: number;
  cellHeight: number;
  offset: number;
  color: string;
  emissive: string;
  emissiveIntensity: number;
  opacity: number;
  isHovered: boolean;
  onClick: () => void;
  onHover: (hovered: boolean) => void;
}

const Cell = React.memo(function Cell({
  x,
  y,
  cellSize,
  cellHeight,
  offset,
  color,
  emissive,
  emissiveIntensity,
  opacity,
  isHovered,
  onClick,
  onHover,
}: CellProps) {
  return (
    <mesh
      position={[x * cellSize - offset, -0.5, y * cellSize - offset]}
      castShadow
      receiveShadow
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      onPointerOver={(e) => { e.stopPropagation(); onHover(true); }}
      onPointerOut={() => onHover(false)}
    >
      <boxGeometry args={[cellSize * 0.98, cellHeight, cellSize * 0.98]} />
      <meshStandardMaterial
        color={isHovered ? '#667766' : color}
        emissive={emissive}
        emissiveIntensity={isHovered ? emissiveIntensity + 0.2 : emissiveIntensity}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  );
});

export default Board;
