/**
 * MedievalBg.tsx — Procedural medieval scene rendered behind the game board.
 *
 * Uses Three.js primitives to create a low-poly medieval arena environment
 * in the same art style as the KayKit characters: flat-shaded, warm palette.
 * Rendered inside the main Canvas (behind the board at lower Y coordinates).
 */

import { useMemo } from 'react';
import * as THREE from 'three';

/* ─── Colors matching KayKit palette ─── */
const C = {
  ground: '#6b5d3e',
  grass: '#5c7a3d',
  stone: '#7a7568',
  stoneLight: '#8f8778',
  wood: '#5c3a1e',
  woodLight: '#7a5533',
  roof: '#8b3030',
  roofDark: '#6b2020',
  torch: '#ffaa33',
  banner: '#883322',
  bannerGold: '#c4a35a',
  sky: '#1a1510',
};

/** Simple flat-material helper */
function FM({ color, emissive, emissiveIntensity }: { color: string; emissive?: string; emissiveIntensity?: number }) {
  return <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={emissiveIntensity ?? 0} flatShading />;
}

/** A medieval tower (stone cylinder + conical roof) */
function Tower({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Stone base */}
      <mesh castShadow>
        <cylinderGeometry args={[0.8, 0.9, 3.5, 8]} />
        <FM color={C.stone} />
      </mesh>
      {/* Battlement ring */}
      <mesh position={[0, 1.9, 0]}>
        <cylinderGeometry args={[0.95, 0.95, 0.3, 8]} />
        <FM color={C.stoneLight} />
      </mesh>
      {/* Conical roof */}
      <mesh position={[0, 2.8, 0]} castShadow>
        <coneGeometry args={[1.0, 1.5, 8]} />
        <FM color={C.roof} />
      </mesh>
      {/* Torch */}
      <pointLight position={[0.6, 1.5, 0.6]} color={C.torch} intensity={2} distance={6} />
    </group>
  );
}

/** A stone wall segment */
function Wall({ from, to, height = 2 }: { from: [number, number]; to: [number, number]; height?: number }) {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const length = Math.sqrt(dx * dx + dz * dz);
  const angle = Math.atan2(dz, dx);
  const cx = (from[0] + to[0]) / 2;
  const cz = (from[1] + to[1]) / 2;

  return (
    <mesh position={[cx, height / 2 - 0.5, cz]} rotation={[0, -angle, 0]} castShadow receiveShadow>
      <boxGeometry args={[length, height, 0.4]} />
      <FM color={C.stone} />
    </mesh>
  );
}

/** Ground plane with a slightly elevated arena */
function ArenaGround({ boardSize }: { boardSize: number }) {
  const half = boardSize / 2;
  return (
    <group>
      {/* Outer grass area */}
      <mesh position={[0, -0.55, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[boardSize * 3, boardSize * 3]} />
        <meshStandardMaterial color={C.grass} />
      </mesh>
      {/* Arena dirt floor (slightly above grass) */}
      <mesh position={[0, -0.52, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[boardSize + 2, boardSize + 2]} />
        <meshStandardMaterial color={C.ground} />
      </mesh>
      {/* Stone border around the arena */}
      {[
        [-half - 0.7, 0, 0, boardSize + 2, 0.3, 0.5],  // left
        [half + 0.7, 0, 0, boardSize + 2, 0.3, 0.5],   // right
        [0, 0, -half - 0.7, 0.5, 0.3, boardSize + 2],  // top
        [0, 0, half + 0.7, 0.5, 0.3, boardSize + 2],   // bottom
      ].map(([x, _y, z, sx, sy, sz], i) => (
        <mesh key={i} position={[x, -0.35, z]} castShadow receiveShadow>
          <boxGeometry args={[sx, sy, sz]} />
          <FM color={C.stoneLight} />
        </mesh>
      ))}
    </group>
  );
}

/** Banner on a pole */
function Banner({ position, color = C.banner }: { position: [number, number, number]; color?: string }) {
  return (
    <group position={position}>
      {/* Pole */}
      <mesh>
        <cylinderGeometry args={[0.03, 0.03, 3, 6]} />
        <FM color={C.wood} />
      </mesh>
      {/* Flag */}
      <mesh position={[0.25, 1.1, 0]}>
        <planeGeometry args={[0.5, 0.7]} />
        <meshStandardMaterial color={color} side={THREE.DoubleSide} />
      </mesh>
      {/* Top ornament */}
      <mesh position={[0, 1.55, 0]}>
        <sphereGeometry args={[0.06, 6, 6]} />
        <FM color={C.bannerGold} emissive={C.bannerGold} emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
}

/* ─── Main background component ─── */

export default function MedievalBg({ boardSize }: { boardSize: number }) {
  const half = boardSize / 2;
  const wallDist = half + 4;

  return (
    <group>
      <ArenaGround boardSize={boardSize} />

      {/* Corner towers */}
      <Tower position={[-wallDist, 1.2, -wallDist]} />
      <Tower position={[wallDist, 1.2, -wallDist]} />
      <Tower position={[-wallDist, 1.2, wallDist]} />
      <Tower position={[wallDist, 1.2, wallDist]} />

      {/* Walls between towers */}
      <Wall from={[-wallDist, -wallDist]} to={[wallDist, -wallDist]} />
      <Wall from={[-wallDist, wallDist]}  to={[wallDist, wallDist]} />
      <Wall from={[-wallDist, -wallDist]} to={[-wallDist, wallDist]} />
      <Wall from={[wallDist, -wallDist]}  to={[wallDist, wallDist]} />

      {/* Banners around the arena */}
      <Banner position={[-half - 1.5, 1, -half - 1.5]} color="#883322" />
      <Banner position={[half + 1.5, 1, -half - 1.5]} color="#224488" />
      <Banner position={[-half - 1.5, 1, half + 1.5]} color="#228844" />
      <Banner position={[half + 1.5, 1, half + 1.5]} color="#886622" />

      {/* Atmospheric torches around arena perimeter */}
      {[
        [half + 1.5, 0],
        [-half - 1.5, 0],
        [0, half + 1.5],
        [0, -half - 1.5],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          {/* Torch pole */}
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.03, 0.04, 1.5, 6]} />
            <FM color={C.wood} />
          </mesh>
          {/* Flame glow */}
          <pointLight position={[0, 1.4, 0]} color="#ff8833" intensity={3} distance={8} decay={2} />
          <mesh position={[0, 1.3, 0]}>
            <sphereGeometry args={[0.08, 6, 6]} />
            <FM color="#ff6622" emissive="#ff6622" emissiveIntensity={2} />
          </mesh>
        </group>
      ))}

      {/* Fog / atmosphere */}
      <fog attach="fog" args={['#1a1510', 15, boardSize * 3]} />
    </group>
  );
}
