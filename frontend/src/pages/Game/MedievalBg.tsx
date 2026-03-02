/**
 * MedievalBg.tsx — Procedural medieval arena with KayKit-style flat shading.
 *
 * Castle walls, corner towers, gates, torches, banners, scattered props
 * (barrels, crates, weapon racks, hay bales, training dummies), trees, bushes,
 * and green grass ground.
 */

import { useRef, useMemo, useEffect, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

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
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 1.05, 2.9, Math.sin(a) * 1.05]} castShadow>
            <boxGeometry args={[0.25, 0.4, 0.25]} />
            <FM color={C.stoneLight} />
          </mesh>
        );
      })}
      <mesh position={[0, 3.6, 0]} castShadow>
        <coneGeometry args={[1.2, 1.8, 8]} />
        <FM color={roofColor} />
      </mesh>
      <mesh position={[0, 4.65, 0]}>
        <sphereGeometry args={[0.08, 6, 6]} />
        <FM color={C.gold} emissive={C.gold} emissiveIntensity={0.3} />
      </mesh>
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

function Wall({ from, to, height = 3.2 }: { from: [number, number]; to: [number, number]; height?: number }) {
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
      <mesh position={[0, 1.8, 0]}>
        <sphereGeometry args={[0.05, 6, 6]} />
        <FM color={C.gold} emissive={C.gold} emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

/* ═══════════════════════════════════════
 * WALL SPECTATORS — KayKit characters watching from the walls
 * ═══════════════════════════════════════ */

/** Map game classType → KayKit model URL */
const CLASS_MODEL_MAP: Record<string, string> = {
  fighter:   new URL('./KayKit_Adventurers_2.0_FREE/Characters/gltf/Knight.glb',       import.meta.url).href,
  barbarian: new URL('./KayKit_Adventurers_2.0_FREE/Characters/gltf/Barbarian_Large.glb',    import.meta.url).href,
  mage:      new URL('./KayKit_Adventurers_2.0_FREE/Characters/gltf/Mage.glb',         import.meta.url).href,
  ranger:    new URL('./KayKit_Adventurers_2.0_FREE/Characters/gltf/Ranger.glb',       import.meta.url).href,
  rogue:     new URL('./KayKit_Adventurers_2.0_FREE/Characters/gltf/Rogue_Hooded.glb', import.meta.url).href,
};
const SPECTATOR_FALLBACK = new URL('./KayKit_Adventurers_2.0_FREE/Characters/gltf/Knight.glb', import.meta.url).href;
const SPECTATOR_IDLE_URL       = new URL('./KayKit_Adventurers_2.0_FREE/Animations/gltf/Rig_Medium/Rig_Medium_General.glb', import.meta.url).href;
const SPECTATOR_IDLE_LARGE_URL = new URL('./KayKit_Adventurers_2.0_EXTRA/Animations/gltf/Rig_Large/Rig_Large_General.glb',  import.meta.url).href;

/** Classes that use the Large rig (Barbarian_Large model) */
const LARGE_RIG_CLASSES = new Set(['barbarian']);

/* Preload all spectator assets */
Object.values(CLASS_MODEL_MAP).forEach((url) => useGLTF.preload(url));
useGLTF.preload(SPECTATOR_IDLE_URL);
useGLTF.preload(SPECTATOR_IDLE_LARGE_URL);

/** A single KayKit character standing on the wall, playing Idle_A or Idle_B. */
function KayKitSpectator({ modelUrl, idleClipName, isLargeRig }: { modelUrl: string; idleClipName: string; isLargeRig?: boolean }) {
  const { scene } = useGLTF(modelUrl);
  const { animations } = useGLTF(isLargeRig ? SPECTATOR_IDLE_LARGE_URL : SPECTATOR_IDLE_URL);
  const ref = useRef<THREE.Group>(null);

  const clone = useMemo(() => {
    const c = SkeletonUtils.clone(scene);
    c.scale.set(0.4, 0.4, 0.4);
    return c;
  }, [scene]);

  const mixer = useMemo(() => new THREE.AnimationMixer(clone), [clone]);

  useEffect(() => {
    const clip = animations.find((a) => a.name === idleClipName);
    if (!clip) return;
    const action = mixer.clipAction(clip);
    action.setLoop(THREE.LoopRepeat, Infinity);
    action.play();
    return () => { mixer.stopAllAction(); };
  }, [animations, mixer, idleClipName]);

  useFrame((_, delta) => { mixer.update(delta); });

  return <primitive ref={ref} object={clone} />;
}

function WallSpectator({ position, rotation, modelUrl, idleVariant, classType }: {
  position: [number, number, number];
  rotation: number;
  modelUrl: string;
  idleVariant: number;
  classType?: string;
}) {
  const idle = idleVariant % 2 === 0 ? 'Idle_A' : 'Idle_B';
  const isLargeRig = LARGE_RIG_CLASSES.has(classType ?? '');

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <Suspense fallback={null}>
        <KayKitSpectator modelUrl={modelUrl} idleClipName={idle} isLargeRig={isLargeRig} />
      </Suspense>
    </group>
  );
}

/* ═══════════════════════════════════════
 * GROUND
 * ═══════════════════════════════════════ */

function ArenaGround({ boardSize, wd }: { boardSize: number; wd: number }) {
  const half = boardSize / 2;

  return (
    <group>
      {/* Green grass field — exactly within castle walls */}
      <mesh position={[0, -0.58, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[wd * 2 - 0.5, wd * 2 - 0.5]} />
        <meshStandardMaterial color={C.grassDark} />
      </mesh>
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

export default function MedievalBg({ boardSize, spectators: spectatorData = [] }: {
  boardSize: number;
  spectators?: Array<{ classType: string }>;
}) {
  const half = boardSize / 2;
  const wd = half + 5; // wall distance

  /* Seeded pseudo-random for consistent decoration placement */
  const decorations = useMemo(() => {
    let seed = 42;
    function seededRandom() {
      seed = (seed * 16807 + 0) % 2147483647;
      return (seed - 1) / 2147483646;
    }

    const minR = half + 1.5;
    const maxR = wd - 1.5;

    function randomArenaPos(r?: number): [number, number, number] {
      const side = Math.floor(seededRandom() * 4);
      const offset = minR + seededRandom() * (maxR - minR);
      const along = (seededRandom() - 0.5) * 2 * (wd - 1.5);
      switch (side) {
        case 0: return [along, r ?? -0.3, -offset];
        case 1: return [along, r ?? -0.3, offset];
        case 2: return [-offset, r ?? -0.3, along];
        default: return [offset, r ?? -0.3, along];
      }
    }

    const barrels: [number, number, number][] = [];
    for (let i = 0; i < 8; i++) barrels.push(randomArenaPos());

    const crates: { pos: [number, number, number]; rot: number }[] = [];
    for (let i = 0; i < 6; i++) crates.push({ pos: randomArenaPos(), rot: seededRandom() * Math.PI });

    const hays: { pos: [number, number, number]; rot: number }[] = [];
    for (let i = 0; i < 4; i++) hays.push({ pos: randomArenaPos(), rot: seededRandom() * Math.PI });

    const racks: { pos: [number, number, number]; rot: number }[] = [];
    for (let i = 0; i < 3; i++) racks.push({ pos: randomArenaPos(-0.15), rot: seededRandom() * Math.PI * 2 });

    const dummies: { pos: [number, number, number]; rot: number }[] = [];
    for (let i = 0; i < 3; i++) dummies.push({ pos: randomArenaPos(-0.15), rot: seededRandom() * Math.PI * 2 });

    /* Trees placed INSIDE the castle walls, in the margin between arena and walls */
    const trees: { pos: [number, number, number]; scale: number }[] = [];
    for (let i = 0; i < 10; i++) {
      const side = Math.floor(seededRandom() * 4);
      const offset = minR + seededRandom() * (maxR - minR);
      const along = (seededRandom() - 0.5) * 2 * (maxR - 1);
      let pos: [number, number, number];
      switch (side) {
        case 0: pos = [along, -0.3, -offset]; break;
        case 1: pos = [along, -0.3, offset]; break;
        case 2: pos = [-offset, -0.3, along]; break;
        default: pos = [offset, -0.3, along]; break;
      }
      trees.push({ pos, scale: 0.6 + seededRandom() * 0.5 });
    }

    /* Bushes also INSIDE the castle walls */
    const bushes: { pos: [number, number, number]; scale: number }[] = [];
    for (let i = 0; i < 8; i++) {
      const side = Math.floor(seededRandom() * 4);
      const offset = minR + seededRandom() * (maxR - minR);
      const along = (seededRandom() - 0.5) * 2 * (maxR - 1);
      let pos: [number, number, number];
      switch (side) {
        case 0: pos = [along, -0.35, -offset]; break;
        case 1: pos = [along, -0.35, offset]; break;
        case 2: pos = [-offset, -0.35, along]; break;
        default: pos = [offset, -0.35, along]; break;
      }
      bushes.push({ pos, scale: 0.5 + seededRandom() * 0.4 });
    }

    return { barrels, crates, hays, racks, dummies, trees, bushes };
  }, [half, wd]);

  /* Spectators on the castle walls — placed BETWEEN merlons (gap slots) */
  const spectatorPlacements = useMemo(() => {
    if (!spectatorData || spectatorData.length === 0) return [];

    /* Compute merlon gap positions along a wall.
     * Merlons sit at even indices of a 0.8-unit grid; gaps at odd indices.
     * We skip positions near the center (gate) and near the edges (towers). */
    const wallLen = wd * 2;
    const merlonCount = Math.floor(wallLen / 0.8);
    const gapSlots: number[] = [];
    for (let i = 0; i < merlonCount; i++) {
      if (i % 2 === 0) continue; // even = merlon block, odd = gap
      const along = (i - (merlonCount - 1) / 2) * 0.8;
      if (Math.abs(along) < 2.5) continue;        // skip gate area
      if (Math.abs(along) > wallLen / 2 - 3) continue; // skip tower area
      gapSlots.push(along);
    }

    const wallY = 2.85; // walkway top (wall body 2.7 + trim 0.15)
    /* 4 walls: north, south, west, east */
    const walls: { axis: 'x' | 'z'; coord: number; rot: number }[] = [
      { axis: 'x', coord: -wd, rot: 0 },           // north: along x, z = -wd
      { axis: 'x', coord: wd,  rot: Math.PI },      // south: along x, z = +wd
      { axis: 'z', coord: -wd, rot: Math.PI / 2 },  // west:  along z, x = -wd
      { axis: 'z', coord: wd,  rot: -Math.PI / 2 }, // east:  along z, x = +wd
    ];

    const result: { pos: [number, number, number]; rot: number; modelUrl: string; classType: string }[] = [];
    let gapIdx = 0;
    let wallIdx = 0;

    for (let si = 0; si < spectatorData.length; si++) {
      if (gapSlots.length === 0) break; // no valid gaps
      const spec = spectatorData[si];
      const wall = walls[wallIdx % 4];
      const gap  = gapSlots[gapIdx % gapSlots.length];

      const pos: [number, number, number] = wall.axis === 'x'
        ? [gap, wallY, wall.coord]
        : [wall.coord, wallY, gap];

      const modelUrl = CLASS_MODEL_MAP[spec.classType] ?? SPECTATOR_FALLBACK;
      result.push({ pos, rot: wall.rot, modelUrl, classType: spec.classType ?? '' });

      gapIdx++;
      if (gapIdx >= gapSlots.length) {
        gapIdx = 0;
        wallIdx++;
      }
    }
    return result;
  }, [wd, spectatorData]);

  return (
    <group>
      <ArenaGround boardSize={boardSize} wd={wd} />

      {/* Corner Towers — receiveShadow to fix dark corner artifacts */}
      <Tower position={[-wd, 1.7, -wd]} roofColor={C.roof} />
      <Tower position={[wd, 1.7, -wd]} roofColor={C.roofDark} />
      <Tower position={[-wd, 1.7, wd]} roofColor={C.roofDark} />
      <Tower position={[wd, 1.7, wd]} roofColor={C.roof} />

      {/* Mid-wall towers (skip front/+Z tower — it blocks the camera) */}
      <Tower position={[0, 1.7, -wd]} roofColor={C.roof} />
      {/* <Tower position={[0, 1.7, wd]} roofColor={C.roofDark} /> — removed: blocks front camera */}
      <Tower position={[-wd, 1.7, 0]} roofColor={C.roof} />
      <Tower position={[wd, 1.7, 0]} roofColor={C.roofDark} />

      {/* Walls — all 4 sides */}
      <Wall from={[-wd, -wd]} to={[wd, -wd]} height={3.2} />
      <Wall from={[-wd, wd]} to={[wd, wd]} height={3.2} />
      <Wall from={[-wd, -wd]} to={[-wd, wd]} height={3.2} />
      <Wall from={[wd, -wd]} to={[wd, wd]} height={3.2} />

      {/* Gates */}
      <Gate position={[0, 0, -wd]} rotation={0} />
      <Gate position={[0, 0, wd]} rotation={Math.PI} />
      <Gate position={[-wd, 0, 0]} rotation={Math.PI / 2} />
      <Gate position={[wd, 0, 0]} rotation={-Math.PI / 2} />

      {/* Banners */}
      {[
        [-half - 2, 1.2, -wd + 0.5, C.fabric],
        [half + 2, 1.2, -wd + 0.5, C.fabricBlue],
        [-half - 2, 1.2, wd - 0.5, C.fabricGreen],
        [half + 2, 1.2, wd - 0.5, C.fabricGold],
        [-wd + 0.5, 1.2, -half, C.fabricBlue],
        [-wd + 0.5, 1.2, half, C.fabric],
        [wd - 0.5, 1.2, -half, C.fabricGold],
        [wd - 0.5, 1.2, half, C.fabricGreen],
      ].map(([x, y, z, c], i) => (
        <Banner key={`bn-${i}`} position={[x as number, y as number, z as number]} color={c as string} />
      ))}

      {/* Torches around the arena */}
      {[
        [half + 1.8, 0, 0], [-half - 1.8, 0, 0],
        [0, 0, half + 1.8], [0, 0, -half - 1.8],
        [half + 1.8, 0, half + 1.8], [-half - 1.8, 0, -half - 1.8],
        [half + 1.8, 0, -half - 1.8], [-half - 1.8, 0, half + 1.8],
      ].map(([x, y, z], i) => (
        <Torch key={`at${i}`} position={[x, y, z]} />
      ))}

      {/* Decorations */}
      {decorations.barrels.map((pos, i) => <Barrel key={`rb-${i}`} position={pos} />)}
      {decorations.crates.map((c, i) => <Crate key={`rc-${i}`} position={c.pos} rotation={c.rot} />)}
      {decorations.hays.map((h, i) => <HayBale key={`rh-${i}`} position={h.pos} rotation={h.rot} />)}
      {decorations.racks.map((r, i) => <WeaponRack key={`rk-${i}`} position={r.pos} rotation={r.rot} />)}
      {decorations.dummies.map((d, i) => <TrainingDummy key={`td-${i}`} position={d.pos} rotation={d.rot} />)}
      {decorations.trees.map((t, i) => <Tree key={`rt-${i}`} position={t.pos} scale={t.scale} />)}
      {decorations.bushes.map((b, i) => <Bush key={`rbu-${i}`} position={b.pos} scale={b.scale} />)}

      {/* Spectators watching from the walls (KayKit characters matching their class) */}
      {spectatorPlacements.map((s, i) => (
        <WallSpectator key={`ws-${i}`} position={s.pos} rotation={s.rot} modelUrl={s.modelUrl} idleVariant={i} classType={s.classType} />
      ))}
    </group>
  );
}
