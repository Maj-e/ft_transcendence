/**
 * Boards.tsx — 3D game board with cell highlighting.
 *
 * Each cell is a flat box rendered in a medieval stone/earth palette with
 * natural variation (no strict checkerboard). Supports highlighting sets:
 * movement range (green), attack range (red), selected (gold), hovered.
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
  /** Cells valid for area spell targeting (shown in purple). */
  areaTargetCells?: Position[];
  /** Cells in the impact zone of the hovered area spell (shown in orange). */
  aoePreviewCells?: Position[];
  /** Map of posKey → team color for cells occupied by players. */
  occupiedTeamCells?: Record<string, string>;
  /** Callback when any cell is clicked. */
  onCellClick?: (cell: Position) => void;
  /** Fires when the pointer enters/leaves a cell (for AoE preview). */
  onCellHover?: (cell: Position | null) => void;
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

/**
 * Simple hash-based pseudo-random for deterministic per-cell variation.
 * Returns a float ∈ [0, 1).
 */
function cellHash(x: number, y: number): number {
  let h = (x * 374761 + y * 668265) & 0x7fffffff;
  h = ((h >> 16) ^ h) * 0x45d9f3b;
  h = ((h >> 16) ^ h) * 0x45d9f3b;
  h = (h >> 16) ^ h;
  return (h & 0x7fffffff) / 0x80000000;
}

/** Natural stone tile palette — eight shades mixed pseudo-randomly. */
const TILE_PALETTE = [
  '#4a5a3d', // dark mossy stone
  '#3e5035', // deep forest stone
  '#465840', // olive stone
  '#3a4e38', // dark green-grey
  '#4f5c44', // warm moss
  '#435438', // middle green stone
  '#3c4f3a', // cool forest
  '#505e48', // light moss stone
];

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
  areaTargetCells = [],
  aoePreviewCells = [],
  occupiedTeamCells = {},
  onCellClick,
  onCellHover,
}: BoardProps) {
  const [hovered, setHovered] = useState<string | null>(null);

  /* Pre-compute sets for O(1) lookup. */
  const moveSet = useMemo(() => setFromPositions(moveCells), [moveCells]);
  const attackSet = useMemo(() => setFromPositions(attackCells), [attackCells]);
  const areaSet = useMemo(() => setFromPositions(areaTargetCells), [areaTargetCells]);
  const aoePreviewSet = useMemo(() => setFromPositions(aoePreviewCells), [aoePreviewCells]);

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
        const isArea = areaSet.has(key);
        const isAoePreview = aoePreviewSet.has(key);
        const teamOccupied = occupiedTeamCells[key] ?? null;

        /* Natural stone tile — random palette pick per cell (deterministic). */
        const h = cellHash(x, y);
        const paletteIdx = Math.floor(h * TILE_PALETTE.length);
        let color = TILE_PALETTE[paletteIdx];
        let emissive = '#000000';
        let emissiveIntensity = 0;
        let opacity = 1;
        /* Slight height variation for natural look */
        const heightVariation = (h - 0.5) * 0.02;

        if (isSelected) {
          color = THEME.selectedHighlight;
          emissive = THEME.selectedHighlight;
          emissiveIntensity = 0.6;
        } else if (isAoePreview) {
          emissive = '#ff8c00';
          emissiveIntensity = 0.6;
          opacity = 0.92;
        } else if (isArea) {
          emissive = '#9933ff';
          emissiveIntensity = 0.5;
          opacity = 0.92;
        } else if (isAttack) {
          emissive = teamOccupied ?? '#cc3333';
          emissiveIntensity = 0.5;
          opacity = 0.92;
        } else if (isMove) {
          emissive = '#33cc66';
          emissiveIntensity = 0.4;
          opacity = 0.92;
        }
        /* Team-occupied cells are NOT colored by default anymore —
         * the TeamRing component handles team identification visually.
         * Cell color only appears when in attack/move range. */

        result.push(
          <Cell
            key={key}
            x={x}
            y={y}
            cellSize={cellSize}
            cellHeight={cellHeight}
            heightOffset={heightVariation}
            offset={offset}
            color={color}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
            opacity={opacity}
            isHovered={hovered === key}
            onClick={() => handleClick(x, y)}
            onHover={(h) => {
              setHovered(h ? key : null);
              onCellHover?.(h ? { x, y } : null);
            }}
          />,
        );
      }
    }
    return result;
  }, [gridSize, cellSize, cellHeight, offset, selectedCell, moveSet, attackSet, areaSet, aoePreviewSet, occupiedTeamCells, hovered, handleClick, onCellHover]);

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
  heightOffset: number;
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
  heightOffset,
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
      position={[x * cellSize - offset, -0.5 + heightOffset, y * cellSize - offset]}
      castShadow
      receiveShadow
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      onPointerOver={(e) => { e.stopPropagation(); onHover(true); }}
      onPointerOut={() => onHover(false)}
    >
      <boxGeometry args={[cellSize * 0.97, cellHeight, cellSize * 0.97]} />
      <meshStandardMaterial
        color={isHovered ? '#6a7a6a' : color}
        emissive={emissive}
        emissiveIntensity={isHovered ? emissiveIntensity + 0.2 : emissiveIntensity}
        transparent={opacity < 1}
        opacity={opacity}
        flatShading
      />
    </mesh>
  );
});

export default Board;
