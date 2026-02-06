import * as THREE from "three";

// Casilla triangular equilátera
export function TriangleCell({ x = 0, y = 0, size = 1, height = 0.1, up = true, color = "#b0c4de", selected = false, onClick }) {
  const h = Math.sqrt(3) / 2 * size;
  const shape = new THREE.Shape();
  if (up) {
    shape.moveTo(-size / 2, 0);
    shape.lineTo(size / 2, 0);
    shape.lineTo(0, h);
    shape.lineTo(-size / 2, 0);
  } else {
    shape.moveTo(-size / 2, h);
    shape.lineTo(size / 2, h);
    shape.lineTo(0, 0);
    shape.lineTo(-size / 2, h);
  }
  return (
    <mesh
      position={[x, -0.5, y]}
      rotation={[-Math.PI / 2, 0, 0]}
      onClick={onClick}
      castShadow
      receiveShadow
    >
      <extrudeGeometry args={[shape, { depth: height, bevelEnabled: false }]} />
      <meshStandardMaterial color={selected ? "#ffff66" : color} emissive={selected ? "#ffff66" : undefined} emissiveIntensity={selected ? 0.7 : 0} />
    </mesh>
  );
}

// Tablero triangular equilátero de triángulos pequeños
export function TriangleBoardEquilateral({ sideLength = 10, subdivisions = 10, cellHeight = 0.1, selectedCell = null, onCellClick = null }) {
  const cellSize = sideLength / subdivisions;
  const cellH = (Math.sqrt(3) / 2) * cellSize;
  const H = (Math.sqrt(3) / 2) * sideLength;
  const colors = ["#222", "#666", "#aaa", "#eee"];
  const cells = [];
  let idx = 0;
  for (let row = 0; row < subdivisions; row++) {
    const pz = -2 * H / 3 + (row + 1) * cellH;
    for (let j = 0; j <= row; j++) {
      const px = cellSize * (j - row / 2);
      const color = colors[(row + j * 2) % 4];
      const isSelected = selectedCell && selectedCell.type === "up" && selectedCell.row === row && selectedCell.col === j;
      cells.push(
        <TriangleCell
          key={`u-${row}-${j}`}
          x={px}
          y={pz}
          size={cellSize}
          height={cellHeight}
          up={true}
          color={color}
          selected={isSelected}
          onClick={onCellClick ? () => onCellClick({ type: "up", row, col: j }) : undefined}
        />
      );
      idx++;
    }
    for (let k = 0; k < row; k++) {
      const px = cellSize * (k + 0.5 - row / 2);
      const color = colors[(row + k * 2 + 1) % 4];
      const isSelected = selectedCell && selectedCell.type === "down" && selectedCell.row === row && selectedCell.col === k;
      cells.push(
        <TriangleCell
          key={`d-${row}-${k}`}
          x={px}
          y={pz}
          size={cellSize}
          height={cellHeight}
          up={false}
          color={color}
          selected={isSelected}
          onClick={onCellClick ? () => onCellClick({ type: "down", row, col: k }) : undefined}
        />
      );
      idx++;
    }
  }
  return <group>{cells}</group>;
}

// Tablero 2.5D de 20x20 cubos bajos
export function Board({ size = 20, cellSize = 1, cellHeight = 0.2, selectedCell = null, onCellClick = null }) {
  const offset = (size * cellSize) / 2 - cellSize / 2;
  const cells = [];
  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      const isSelected = selectedCell && selectedCell.x === x && selectedCell.y === y;
      cells.push(
        <mesh
          key={x + '-' + y}
          position={[x * cellSize - offset, -0.5, y * cellSize - offset]}
          castShadow
          receiveShadow
          onClick={onCellClick ? () => onCellClick({ x, y }) : undefined}
        >
          <boxGeometry args={[cellSize, cellHeight, cellSize]} />
          <meshStandardMaterial color={isSelected ? "#ffff66" : ((x + y) % 2 === 0 ? "#b0c4de" : "#e0e0e0")}
            emissive={isSelected ? "#ffff66" : undefined}
            emissiveIntensity={isSelected ? 0.7 : 0}
          />
        </mesh>
      );
    }
  }
  return <group>{cells}</group>;
}
