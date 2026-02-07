// Player.tsx
// Player.tsx

// Estructura del jugador
export type Player = { type: "square"; cellX: number; cellY: number };

// Dibuja un jugador como una línea naranja vertical en el centro de una casilla
// Dibuja el jugador según el tipo de tablero y su posición lógica
export function drawPlayer(player: Player, size: number, cellSize: number) {
  if (player.type === "square") {
    const offset = (size * cellSize) / 2 - cellSize / 2;
    const px = player.cellX * cellSize - offset;
    const py = player.cellY * cellSize - offset;
    return (
      <mesh position={[px, 0, py]}>
        <boxGeometry args={[0.15, 1.2, 0.15]} />
        <meshStandardMaterial color="#ff9900" />
      </mesh>
    );
  }
  return null;
}
