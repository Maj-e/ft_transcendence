// Player.tsx
// Player.tsx

// Estructura del jugador
export type Player = { type: "square"; cellX: number; cellY: number; id?: string; name?: string; class?: string };

// React component that renders the player. If `animatedPos` is provided it will be
// used as the world coordinates [x, z] for rendering (smooth animation). Otherwise
// the player is drawn centered in its logical `cellX`,`cellY`.
export function PlayerMesh({ player, size, cellSize, animatedPos }: { player: Player; size: number; cellSize: number; animatedPos?: [number, number] | null }) {
  if (player.type !== "square") return null;
  const offset = (size * cellSize) / 2 - cellSize / 2;
  const px = animatedPos ? animatedPos[0] : player.cellX * cellSize - offset;
  const py = animatedPos ? animatedPos[1] : player.cellY * cellSize - offset;
  return (
    <mesh position={[px, 0, py]}>
      <boxGeometry args={[0.15, 1.2, 0.15]} />
      <meshStandardMaterial color="#ff9900" />
    </mesh>
  );
}
