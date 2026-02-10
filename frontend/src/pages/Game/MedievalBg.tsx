/**
 * MedievalBg.tsx — Richly detailed procedural medieval arena.
 *
 * Low-poly KayKit-style flat-shaded environment surrounding the game board.
 * Includes: castle walls with merlons, corner towers with windows, gate arch,
 * scattered props (barrels, crates, weapon racks, market stalls, hay bales,
 * well, training dummies), banners, torches, cobblestone paths, trees, bushes,
 * and atmospheric fog/lighting.
 */

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/* ─── KayKit flat-shaded palette ─── */
const C = {
  stone: '#7a7568',
  stoneLight: '#8f8778',
  stoneDark: '#5c574d',
  wood: '#5c3a1e',
  woodLight: '#7a5533',
  woodDark: '#3d2510',
  plank: '#8b6b43',
  grass: '#4a6e2f',
  grassLight: '#5c8a3d',
  grassDark: '#3a5623',
  treeTrunk: '#5c4020',
  leaves: '#3d6b1e',
  leavesDark: '#2d5214',
  leavesLight: '#5a8a30',
  ground: '#6b5d3e',
  dirt: '#7a6944',
  cobble: '#636058',
  cobbleLight: '#7a7668',
  roof: '#8b3030',
  roofDark: '#6b2020',
  fabric: '#883322',
  fabricBlue: '#224488',
  fabricGreen: '#228844',
  fabricGold: '#886622',
  iron: '#6a6a6a',
  gold: '#c4a35a',
  torch: '#ffaa33',
  flame: '#ff6622',
  hay: '#c4a848',
  hayDark: '#9a8030',
  water: '#3a5a6a',
};

/** Flat-shaded material helper */
function FM({ color, emissive, emissiveIntensity, side }: {
  color: string; emissive?: string; emissiveIntensity?: number; side?: THREE.Side;
}) {
  return (
    <meshStandardMaterial
      color={color}
      emissive={emissive}
      emissiveIntensity={emissiveIntensity ?? 0}
      flatShading
      side={side}
    />
  );
}

/* ═══════════════════════════════════════
 * BUILDINGS
 * ═══════════════════════════════════════ */

function Tower({ position, roofColor = C.roof }: { position: [number, number, number]; roofColor?: string }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <cylinderGeometry args={[1.0, 1.15, 4.5, 8]} />
        <FM color={C.stone} />
      </mesh>
      <mesh position={[0, 2.5, 0]}>
        <cylinderGeometry args={[1.15, 1.15, 0.4, 8]} />
        <FM color={C.stoneLight} />
      </mesh>
      {/* Merlons */}
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 1.05, 2.9, Math.sin(a) * 1.05]} castShadow>
            <boxGeometry args={[0.25, 0.4, 0.25]} />
            <FM color={C.stoneLight} />
          </mesh>
        );
      })}
      {/* Conical roof */}
      <mesh position={[0, 3.6, 0]} castShadow>
        <coneGeometry args={[1.2, 1.8, 8]} />
        <FM color={roofColor} />
      </mesh>
      {/* Roof tip */}
      <mesh position={[0, 4.65, 0]}>
        <sphereGeometry args={[0.08, 6, 6]} />
        <FM color={C.gold} emissive={C.gold} emissiveIntensity={0.3} />
      </mesh>
      {/* Window slits */}
      {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((a, i) => (
        <mesh key={i} position={[Math.cos(a) * 1.01, 1.2, Math.sin(a) * 1.01]} rotation={[0, -a, 0]}>
          <boxGeometry args={[0.08, 0.35, 0.05]} />
          <FM color={C.stoneDark} />
        </mesh>
      ))}
      <pointLight position={[0.8, 2.0, 0.8]} color={C.torch} intensity={3} distance={8} decay={2} />
    </group>
  );
}

function Wall({ from, to, height = 2.8 }: { from: [number, number]; to: [number, number]; height?: number }) {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const length = Math.sqrt(dx * dx + dz * dz);
  const angle = Math.atan2(dz, dx);
  const cx = (from[0] + to[0]) / 2;
  const cz = (from[1] + to[1]) / 2;
  const merlonCount = Math.floor(length / 0.8);

  return (
    <group position={[cx, 0, cz]} rotation={[0, -angle, 0]}>
      <mesh position={[0, height / 2 - 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[length - 1.5, height, 0.5]} />
        <FM color={C.stone} />
      </mesh>
      <mesh position={[0, height - 0.4, 0]}>
        <boxGeometry args={[length - 1.5, 0.15, 0.7]} />
        <FM color={C.stoneLight} />
      </mesh>
      {Array.from({ length: merlonCount }).map((_, i) => {
        const x = (i - (merlonCount - 1) / 2) * 0.8;
        if (i % 2 !== 0) return null;
        return (
          <mesh key={i} position={[x, height + 0.05, 0]} castShadow>
            <boxGeometry args={[0.35, 0.45, 0.55]} />
            <FM color={C.stoneLight} />
          </mesh>
        );
      })}
    </group>
  );
}

function Gate({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[-0.6, 0.8, 0]} castShadow>
        <boxGeometry args={[0.5, 2.5, 0.6]} />
        <FM color={C.stoneDark} />
      </mesh>
      <mesh position={[0.6, 0.8, 0]} castShadow>
        <boxGeometry args={[0.5, 2.5, 0.6]} />
        <FM color={C.stoneDark} />
      </mesh>
      <mesh position={[0, 2.2, 0]} castShadow>
        <boxGeometry args={[1.7, 0.5, 0.6]} />
        <FM color={C.stoneDark} />
      </mesh>
      <mesh position={[0, 0.8, 0.05]}>
        <boxGeometry args={[1.1, 2.0, 0.08]} />
        <FM color={C.woodDark} />
      </mesh>
      {[-0.3, 0.3, 0.9, 1.3].map((y, i) => (
        <mesh key={i} position={[0, y, 0.1]}>
          <boxGeometry args={[1.15, 0.06, 0.02]} />
          <FM color={C.iron} />
        </mesh>
      ))}
    </group>
  );
}

/* ═══════════════════════════════════════
 * PROPS & DECORATIONS
 * ═══════════════════════════════════════ */

function Barrel({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <cylinderGeometry args={[0.18, 0.2, 0.4, 8]} />
        <FM color={C.plank} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <torusGeometry args={[0.19, 0.015, 4, 8]} />
        <FM color={C.iron} />
      </mesh>
      <mesh position={[0, -0.1, 0]}>
        <torusGeometry args={[0.2, 0.015, 4, 8]} />
        <FM color={C.iron} />
      </mesh>
    </group>
  );
}

function Crate({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <mesh position={position} rotation={[0, rotation, 0]} castShadow>
      <boxGeometry args={[0.35, 0.35, 0.35]} />
      <FM color={C.plank} />
    </mesh>
  );
}

function HayBale({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <mesh position={position} rotation={[0, rotation, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.25, 0.25, 0.4, 8]} />
      <FM color={C.hay} />
    </mesh>
  );
}

function Tree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={[scale, scale, scale]}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 1.2, 6]} />
        <FM color={C.treeTrunk} />
      </mesh>
      <mesh position={[0, 1.3, 0]} castShadow>
        <coneGeometry args={[0.6, 0.9, 6]} />
        <FM color={C.leaves} />
      </mesh>
      <mesh position={[0, 1.8, 0]} castShadow>
        <coneGeometry args={[0.45, 0.7, 6]} />
        <FM color={C.leavesLight} />
      </mesh>
      <mesh position={[0, 2.2, 0]} castShadow>
        <coneGeometry args={[0.28, 0.5, 6]} />
        <FM color={C.leavesDark} />
      </mesh>
    </group>
  );
}

function Bush({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={[scale, scale, scale]}>
      <mesh position={[0, 0.15, 0]} castShadow>
        <sphereGeometry args={[0.25, 6, 5]} />
        <FM color={C.leaves} />
      </mesh>
      <mesh position={[0.15, 0.12, 0.1]} castShadow>
        <sphereGeometry args={[0.18, 6, 5]} />
        <FM color={C.leavesLight} />
      </mesh>
      <mesh position={[-0.12, 0.1, -0.08]} castShadow>
        <sphereGeometry args={[0.2, 6, 5]} />
        <FM color={C.leavesDark} />
      </mesh>
    </group>
  );
}

function WeaponRack({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[0.6, 0.06, 0.12]} />
        <FM color={C.wood} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[0.6, 0.06, 0.12]} />
        <FM color={C.wood} />
      </mesh>
      <mesh position={[-0.27, 0.35, 0]}>
        <boxGeometry args={[0.05, 0.7, 0.1]} />
        <FM color={C.wood} />
      </mesh>
      <mesh position={[0.27, 0.35, 0]}>
        <boxGeometry args={[0.05, 0.7, 0.1]} />
        <FM color={C.wood} />
      </mesh>
      {[-0.15, 0, 0.15].map((x, i) => (
        <group key={i} position={[x, 0.55, 0]}>
          <mesh>
            <boxGeometry args={[0.02, 0.35, 0.008]} />
            <FM color="#c0c0d0" />
          </mesh>
          <mesh position={[0, -0.2, 0]}>
            <boxGeometry args={[0.06, 0.02, 0.02]} />
            <FM color={C.gold} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function TrainingDummy({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.05, 1.2, 6]} />
        <FM color={C.wood} />
      </mesh>
      <mesh position={[0, 0.7, 0]} castShadow>
        <boxGeometry args={[0.5, 0.05, 0.05]} />
        <FM color={C.wood} />
      </mesh>
      <mesh position={[0, 0.75, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.12, 0.35, 6]} />
        <FM color={C.hayDark} />
      </mesh>
      <mesh position={[0, 1.0, 0]} castShadow>
        <sphereGeometry args={[0.1, 6, 6]} />
        <FM color={C.hay} />
      </mesh>
    </group>
  );
}

function Well({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.4, 0.5, 8]} />
        <FM color={C.stone} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.05, 8]} />
        <FM color={C.water} />
      </mesh>
      <mesh position={[-0.3, 0.7, 0]} castShadow>
        <boxGeometry args={[0.05, 1.0, 0.05]} />
        <FM color={C.wood} />
      </mesh>
      <mesh position={[0.3, 0.7, 0]} castShadow>
        <boxGeometry args={[0.05, 1.0, 0.05]} />
        <FM color={C.wood} />
      </mesh>
      <mesh position={[0, 1.2, 0]}>
        <boxGeometry args={[0.7, 0.05, 0.05]} />
        <FM color={C.wood} />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.06, 0.05, 0.1, 6]} />
        <FM color={C.woodDark} />
      </mesh>
    </group>
  );
}

function MarketStall({ position, rotation = 0, color = C.fabric }: {
  position: [number, number, number]; rotation?: number; color?: string;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[[-0.4, 0, -0.25], [0.4, 0, -0.25], [-0.4, 0, 0.25], [0.4, 0, 0.25]].map(([x, _, z], i) => (
        <mesh key={i} position={[x, 0.6, z]} castShadow>
          <cylinderGeometry args={[0.03, 0.035, 1.5, 6]} />
          <FM color={C.wood} />
        </mesh>
      ))}
      <mesh position={[0, 0.35, 0]} castShadow>
        <boxGeometry args={[0.9, 0.06, 0.55]} />
        <FM color={C.plank} />
      </mesh>
      <mesh position={[0, 1.35, 0]} castShadow>
        <boxGeometry args={[1.0, 0.04, 0.65]} />
        <meshStandardMaterial color={color} side={THREE.DoubleSide} flatShading />
      </mesh>
    </group>
  );
}

function Torch({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.intensity = 3 + Math.sin(clock.getElapsedTime() * 8 + position[0]) * 0.8;
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.025, 0.035, 1.3, 6]} />
        <FM color={C.wood} />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <cylinderGeometry args={[0.05, 0.03, 0.12, 6]} />
        <FM color={C.iron} />
      </mesh>
      <mesh position={[0, 1.3, 0]}>
        <sphereGeometry args={[0.06, 5, 5]} />
        <FM color={C.flame} emissive={C.flame} emissiveIntensity={2.5} />
      </mesh>
      <pointLight ref={ref} position={[0, 1.4, 0]} color={C.torch} intensity={3} distance={8} decay={2} />
    </group>
  );
}

function Banner({ position, color = C.fabric }: { position: [number, number, number]; color?: string }) {
  const flagRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (flagRef.current) flagRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 2 + position[0] * 3) * 0.12;
  });
  return (
    <group position={position}>
      <mesh>
        <cylinderGeometry args={[0.025, 0.03, 3.5, 6]} />
        <FM color={C.wood} />
      </mesh>
      <mesh ref={flagRef} position={[0.3, 1.3, 0]}>
        <planeGeometry args={[0.6, 0.8]} />
        <meshStandardMaterial color={color} side={THREE.DoubleSide} flatShading />
      </mesh>
      <mesh position={[0.3, 0.8, 0]}>
        <coneGeometry args={[0.15, 0.35, 3]} />
        <meshStandardMaterial color={color} side={THREE.DoubleSide} flatShading />
      </mesh>
      <mesh position={[0, 1.8, 0]}>
        <sphereGeometry args={[0.05, 6, 6]} />
        <FM color={C.gold} emissive={C.gold} emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

/* ═══════════════════════════════════════
 * GROUND & TERRAIN
 * ═══════════════════════════════════════ */

function ArenaGround({ boardSize }: { boardSize: number }) {
  const half = boardSize / 2;

  return (
    <group>
      {/* Large outer grass */}
      <mesh position={[0, -0.55, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[boardSize * 4, boardSize * 4]} />
        <meshStandardMaterial color={C.grass} />
      </mesh>
      {/* Lighter grass patches */}
      {[
        [-8, -0.53, -10], [10, -0.53, 8], [-12, -0.53, 6], [7, -0.53, -12],
        [14, -0.53, -5], [-6, -0.53, 14], [-15, -0.53, -8], [12, -0.53, 12],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[-Math.PI / 2, i * 0.7, 0]} receiveShadow>
          <circleGeometry args={[1.5 + (i % 3) * 0.5, 6]} />
          <meshStandardMaterial color={i % 2 === 0 ? C.grassLight : C.grassDark} />
        </mesh>
      ))}
      {/* Arena dirt floor */}
      <mesh position={[0, -0.52, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[boardSize + 2.5, boardSize + 2.5]} />
        <meshStandardMaterial color={C.ground} />
      </mesh>
      {/* Arena sand inner */}
      <mesh position={[0, -0.515, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[boardSize + 1, boardSize + 1]} />
        <meshStandardMaterial color={C.dirt} />
      </mesh>
      {/* Stone border */}
      {[
        { pos: [-half - 0.9, -0.3, 0] as [number, number, number], size: [0.5, 0.35, boardSize + 2.5] as [number, number, number] },
        { pos: [half + 0.9, -0.3, 0] as [number, number, number], size: [0.5, 0.35, boardSize + 2.5] as [number, number, number] },
        { pos: [0, -0.3, -half - 0.9] as [number, number, number], size: [boardSize + 2.5, 0.35, 0.5] as [number, number, number] },
        { pos: [0, -0.3, half + 0.9] as [number, number, number], size: [boardSize + 2.5, 0.35, 0.5] as [number, number, number] },
      ].map(({ pos, size }, i) => (
        <mesh key={i} position={pos} castShadow receiveShadow>
          <boxGeometry args={size} />
          <FM color={C.stoneLight} />
        </mesh>
      ))}
    </group>
  );
}

/* ═══════════════════════════════════════
 * MAIN COMPONENT
 * ═══════════════════════════════════════ */

export default function MedievalBg({ boardSize }: { boardSize: number }) {
  const half = boardSize / 2;
  const wd = half + 5;

  return (
    <group>
      <ArenaGround boardSize={boardSize} />

      {/* Corner Towers */}
      <Tower position={[-wd, 1.7, -wd]} roofColor={C.roof} />
      <Tower position={[wd, 1.7, -wd]} roofColor={C.roofDark} />
      <Tower position={[-wd, 1.7, wd]} roofColor={C.roofDark} />
      <Tower position={[wd, 1.7, wd]} roofColor={C.roof} />

      {/* Walls */}
      <Wall from={[-wd, -wd]} to={[wd, -wd]} />
      <Wall from={[-wd, wd]}  to={[wd, wd]} />
      <Wall from={[-wd, -wd]} to={[-wd, wd]} />
      <Wall from={[wd, -wd]}  to={[wd, wd]} />

      {/* Gates */}
      <Gate position={[0, 0, -wd]} rotation={0} />
      <Gate position={[0, 0, wd]} rotation={Math.PI} />

      {/* Banners along walls */}
      <Banner position={[-half - 2, 1.2, -wd + 0.5]} color={C.fabric} />
      <Banner position={[half + 2, 1.2, -wd + 0.5]} color={C.fabricBlue} />
      <Banner position={[-half - 2, 1.2, wd - 0.5]} color={C.fabricGreen} />
      <Banner position={[half + 2, 1.2, wd - 0.5]} color={C.fabricGold} />
      <Banner position={[-wd + 0.5, 1.2, -half]} color={C.fabricBlue} />
      <Banner position={[-wd + 0.5, 1.2, half]} color={C.fabric} />
      <Banner position={[wd - 0.5, 1.2, -half]} color={C.fabricGold} />
      <Banner position={[wd - 0.5, 1.2, half]} color={C.fabricGreen} />

      {/* Torches around arena */}
      {[
        [half + 1.8, 0, 0], [-half - 1.8, 0, 0],
        [0, 0, half + 1.8], [0, 0, -half - 1.8],
        [half + 1.8, 0, half + 1.8], [-half - 1.8, 0, -half - 1.8],
        [half + 1.8, 0, -half - 1.8], [-half - 1.8, 0, half + 1.8],
      ].map(([x, y, z], i) => (
        <Torch key={`at${i}`} position={[x, y, z]} />
      ))}

      {/* Wall torches */}
      {[
        [-wd + 0.7, 1.5, -3], [-wd + 0.7, 1.5, 3],
        [wd - 0.7, 1.5, -3], [wd - 0.7, 1.5, 3],
        [-3, 1.5, -wd + 0.7], [3, 1.5, -wd + 0.7],
        [-3, 1.5, wd - 0.7], [3, 1.5, wd - 0.7],
      ].map(([x, y, z], i) => (
        <Torch key={`wt${i}`} position={[x, y, z]} />
      ))}

      {/* Barrels */}
      <Barrel position={[-wd + 1.5, -0.3, -wd + 1.8]} />
      <Barrel position={[-wd + 1.8, -0.3, -wd + 1.5]} />
      <Barrel position={[-wd + 1.6, 0.1, -wd + 1.6]} />
      <Barrel position={[wd - 1.5, -0.3, wd - 1.8]} />
      <Barrel position={[wd - 1.8, -0.3, wd - 1.5]} />
      <Barrel position={[-half - 2.5, -0.3, 0]} />
      <Barrel position={[-half - 2.8, -0.3, 0.3]} />

      {/* Crates */}
      <Crate position={[wd - 1.5, -0.3, -wd + 2]} rotation={0.3} />
      <Crate position={[wd - 1.8, -0.3, -wd + 2.3]} rotation={0.8} />
      <Crate position={[wd - 1.6, 0.05, -wd + 2.1]} rotation={1.2} />
      <Crate position={[half + 2.2, -0.3, 0.5]} rotation={0.5} />

      {/* Hay Bales */}
      <HayBale position={[-wd + 2, -0.3, wd - 2]} rotation={0.4} />
      <HayBale position={[-wd + 2.4, -0.3, wd - 1.8]} rotation={1.2} />
      <HayBale position={[half + 2, -0.3, -2]} rotation={0.7} />

      {/* Weapon Racks */}
      <WeaponRack position={[-half - 2.5, -0.15, -3]} rotation={Math.PI / 2} />
      <WeaponRack position={[half + 2.5, -0.15, 3]} rotation={-Math.PI / 2} />

      {/* Training Dummies */}
      <TrainingDummy position={[-half - 3, -0.15, 2]} rotation={Math.PI / 4} />
      <TrainingDummy position={[half + 3, -0.15, -2]} rotation={-Math.PI / 3} />

      {/* Well */}
      <Well position={[half + 3, -0.2, half + 3]} />

      {/* Market Stalls */}
      <MarketStall position={[-half - 3.5, -0.1, -half - 2]} rotation={Math.PI / 4} color={C.fabric} />
      <MarketStall position={[half + 3.5, -0.1, half + 2]} rotation={-Math.PI / 4} color={C.fabricBlue} />

      {/* Trees outside walls */}
      {[
        [-wd - 2, -0.3, -wd - 2], [wd + 2, -0.3, -wd - 3], [-wd - 3, -0.3, wd + 2],
        [wd + 3, -0.3, wd + 2], [-wd - 4, -0.3, 0], [wd + 4, -0.3, 0],
        [0, -0.3, -wd - 3], [0, -0.3, wd + 3],
        [-wd - 2, -0.3, -3], [-wd - 2, -0.3, 4],
        [wd + 2, -0.3, -4], [wd + 2, -0.3, 3],
      ].map(([x, y, z], i) => (
        <Tree key={`t${i}`} position={[x, y, z]} scale={0.8 + (i % 4) * 0.15} />
      ))}

      {/* Bushes */}
      {[
        [-wd - 1, -0.35, -2], [wd + 1, -0.35, 2],
        [-3, -0.35, -wd - 1], [4, -0.35, wd + 1],
        [-wd - 1.5, -0.35, wd + 1], [wd + 1.5, -0.35, -wd - 1],
        [-wd + 2, -0.35, 0], [wd - 2, -0.35, 0],
      ].map(([x, y, z], i) => (
        <Bush key={`b${i}`} position={[x, y, z]} scale={0.7 + (i % 3) * 0.15} />
      ))}

      {/* Fog / atmosphere */}
      <fog attach="fog" args={['#1a1510', 20, boardSize * 4]} />
    </group>
  );
}
