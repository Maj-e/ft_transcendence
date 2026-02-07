// Tipos de celda exportados para uso en Game.tsx
export type SquareCellId = { x: number; y: number };
export type CellId = SquareCellId | null;

// Tablero 2.5D de 20x20 cubos bajos
type BoardProps = {
  size?: number;
  cellSize?: number;
  cellHeight?: number;
  selectedCell?: SquareCellId | null;
  onCellClick?: ((cell: SquareCellId) => void) | null;
};
export function Board({ size = 12, cellSize = 1, cellHeight = 0.2, selectedCell = null, onCellClick = null }: BoardProps) {
  const offset = (size * cellSize) / 2 - cellSize / 2;
  const cells = [] as React.ReactNode[];
  // 5 tonos de gris (claro a oscuro)
  const grayShades = ["#1f1f1f", "#3a3a3a", "#555555", "#7f7f7f", "#bfbfbf"];
  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      const isSelected = selectedCell && selectedCell.x === x && selectedCell.y === y;
      const shade = grayShades[(x + y) % grayShades.length];
      cells.push(
        <mesh
          key={x + '-' + y}
          position={[x * cellSize - offset, -0.5, y * cellSize - offset]}
          castShadow
          receiveShadow
          onClick={onCellClick ? () => onCellClick({ x, y }) : undefined}
        >
          <boxGeometry args={[cellSize, cellHeight, cellSize]} />
          <meshStandardMaterial color={isSelected ? "#ffff66" : shade}
            emissive={isSelected ? "#ffff66" : undefined}
            emissiveIntensity={isSelected ? 0.7 : 0}
          />
        </mesh>
      );
    }
  }
  return <group>{cells}</group>;
}
