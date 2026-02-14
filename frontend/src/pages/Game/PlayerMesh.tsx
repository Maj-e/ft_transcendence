/**
 * PlayerMesh.tsx — 3D character rendering with KayKit animations.
 *
 * Loads character GLB + separate animation GLBs. Retargets animation clips
 * from the rig files onto each character's skeleton via SkeletonUtils.
 * Supports: idle, walk, attack (melee/ranged), hit, death.
 *
 * Animated position is driven by `animatedPos` prop (lerped cell-by-cell
 * by the parent Game.tsx) — the model itself doesn't know about the grid.
 */

import { Suspense, useRef, useMemo, useEffect, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, Html } from '@react-three/drei';
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { GamePlayer, CharacterClass, Position } from './types';
import { THEME } from './types';
import { CLASS_DEFS } from './gameData';

/* ──────────────────────────────────────────────
 * Animation state type (shared with Game.tsx)
 * ────────────────────────────────────────────── */

export type AnimState = 'idle' | 'walk' | 'attack_melee' | 'attack_ranged' | 'hit' | 'death';

/* ──────────────────────────────────────────────
 * KayKit asset URL resolution (Vite static)
 * ────────────────────────────────────────────── */

const MODEL_URLS: Record<CharacterClass, string> = {
  fighter:   new URL('./KayKit_Adventurers_2.0_FREE/Characters/gltf/Knight.glb',        import.meta.url).href,
  ranger:    new URL('./KayKit_Adventurers_2.0_FREE/Characters/gltf/Ranger.glb',        import.meta.url).href,
  mage:      new URL('./KayKit_Adventurers_2.0_FREE/Characters/gltf/Mage.glb',          import.meta.url).href,
  rogue:     new URL('./KayKit_Adventurers_2.0_FREE/Characters/gltf/Rogue_Hooded.glb',  import.meta.url).href,
  barbarian: new URL('./KayKit_Adventurers_2.0_FREE/Characters/gltf/Barbarian.glb',     import.meta.url).href,
};

const ANIM_GENERAL_URL   = new URL('./KayKit_Adventurers_2.0_FREE/Animations/gltf/Rig_Medium/Rig_Medium_General.glb',       import.meta.url).href;
const ANIM_MOVEMENT_URL  = new URL('./KayKit_Adventurers_2.0_FREE/Animations/gltf/Rig_Medium/Rig_Medium_MovementBasic.glb', import.meta.url).href;

/* Weapon model URLs (gltf format — .bin co-located) */
const WEAPON_URLS: Record<CharacterClass, string> = {
  fighter:   new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/sword_1handed.gltf',   import.meta.url).href,
  ranger:    new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/bow_withString.gltf',  import.meta.url).href,
  mage:      new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/staff.gltf',           import.meta.url).href,
  rogue:     new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/dagger.gltf',          import.meta.url).href,
  barbarian: new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/axe_2handed.gltf',     import.meta.url).href,
};

/* Map from our AnimState to clip names in the GLBs */
const CLIP_MAP: Record<AnimState, string> = {
  idle:          'Idle_A',
  walk:          'Walking_A',
  attack_melee:  'Interact',     // Best melee-like clip available
  attack_ranged: 'Throw',        // Best ranged/magic clip available
  hit:           'Hit_A',
  death:         'Death_A',
};

/* ──────────────────────────────────────────────
 * Animated character (loads model + retargets anims)
 * ────────────────────────────────────────────── */

interface CharacterModelProps {
  classType: CharacterClass;
  isEnemy: boolean;
  animState: AnimState;
  /** Called when a one-shot animation (attack, hit, death) finishes */
  onAnimDone?: () => void;
}

export function CharacterModel({ classType, isEnemy, animState, onAnimDone }: CharacterModelProps) {
  const { scene } = useGLTF(MODEL_URLS[classType]);
  const { animations: generalAnims } = useGLTF(ANIM_GENERAL_URL);
  const { animations: moveAnims }    = useGLTF(ANIM_MOVEMENT_URL);
  const { scene: weaponScene }       = useGLTF(WEAPON_URLS[classType]);

  /* All available clips merged */
  const allClips = useMemo(() => [...generalAnims, ...moveAnims], [generalAnims, moveAnims]);

  /* Deep-clone model so each player gets own skeleton & materials */
  const clonedScene = useMemo(() => {
    const clone = SkeletonUtils.clone(scene);
    clone.scale.set(0.45, 0.45, 0.45);
    if (isEnemy) {
      clone.traverse((child: THREE.Object3D) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
          mat.color.lerp(new THREE.Color('#ff4444'), 0.35);
          mat.emissive = new THREE.Color('#440000');
          mat.emissiveIntensity = 0.3;
          mesh.material = mat;
        }
      });
    }
    return clone;
  }, [scene, isEnemy]);

  /* Attach weapon to right-hand slot bone */
  useEffect(() => {
    const bone = clonedScene.getObjectByName('handslot.r');
    if (!bone || !weaponScene) return;
    const wClone = weaponScene.clone();
    bone.add(wClone);
    return () => { bone.remove(wClone); };
  }, [clonedScene, weaponScene]);

  /* AnimationMixer bound to the cloned scene */
  const mixer = useMemo(() => new THREE.AnimationMixer(clonedScene), [clonedScene]);
  const activeAction = useRef<THREE.AnimationAction | null>(null);
  const prevAnimState = useRef<AnimState>('idle');

  /* Play the correct clip when animState changes */
  useEffect(() => {
    const clipName = CLIP_MAP[animState];
    const clip = allClips.find((c) => c.name === clipName);
    if (!clip) return;

    const action = mixer.clipAction(clip);

    /* Determine if loop or one-shot */
    const isLoop = animState === 'idle' || animState === 'walk';
    action.setLoop(isLoop ? THREE.LoopRepeat : THREE.LoopOnce, isLoop ? Infinity : 1);
    action.clampWhenFinished = !isLoop;

    /* Crossfade from previous action */
    if (activeAction.current && activeAction.current !== action) {
      activeAction.current.fadeOut(0.15);
    }
    action.reset().fadeIn(0.15).play();
    activeAction.current = action;
    prevAnimState.current = animState;

    /* One-shot callback */
    if (!isLoop && onAnimDone) {
      const onFinish = (e: { action: THREE.AnimationAction }) => {
        if (e.action === action) {
          mixer.removeEventListener('finished', onFinish);
          onAnimDone();
        }
      };
      mixer.addEventListener('finished', onFinish);
      return () => { mixer.removeEventListener('finished', onFinish); };
    }
  }, [animState, allClips, mixer, onAnimDone]);

  /* Tick the mixer each frame */
  useFrame((_, delta) => {
    mixer.update(delta);
  });

  return <primitive object={clonedScene} />;
}

/* ──────────────────────────────────────────────
 * Fallback box
 * ────────────────────────────────────────────── */

function FallbackBox({ classType, isEnemy }: { classType: CharacterClass; isEnemy: boolean }) {
  return (
    <mesh castShadow>
      <boxGeometry args={[0.5, 0.8, 0.5]} />
      <meshStandardMaterial
        color={THEME.classColors[classType]}
        emissive={isEnemy ? '#660000' : '#000000'}
        emissiveIntensity={isEnemy ? 0.4 : 0}
      />
    </mesh>
  );
}

/* ──────────────────────────────────────────────
 * HP Bar (HTML overlay)
 * ────────────────────────────────────────────── */

function HPBar({ current, max }: { current: number; max: number }) {
  const pct = Math.max(0, Math.min(1, current / max));
  const color = pct > 0.5 ? THEME.hpGreen : pct > 0.25 ? THEME.hpYellow : THEME.hpRed;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', pointerEvents: 'none', userSelect: 'none' }}>
      <div style={{ width: 48, height: 6, background: 'rgba(0,0,0,0.7)', borderRadius: 3, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.2)' }}>
        <div style={{ width: `${pct * 100}%`, height: '100%', background: color, borderRadius: 3, transition: 'width 0.3s ease' }} />
      </div>
      <span style={{ fontSize: 9, color: THEME.parchment, textShadow: '0 1px 3px rgba(0,0,0,0.8)', marginTop: 1, fontFamily: 'monospace' }}>
        {current}/{max}
      </span>
    </div>
  );
}

/* ──────────────────────────────────────────────
 * Name plate
 * ────────────────────────────────────────────── */

function NamePlate({ player }: { player: GamePlayer }) {
  const def = CLASS_DEFS[player.classType];
  return (
    <div style={{ textAlign: 'center', pointerEvents: 'none', userSelect: 'none' }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: player.isAI ? '#ff8888' : THEME.goldLight, textShadow: '0 1px 4px rgba(0,0,0,0.9)', letterSpacing: 0.5 }}>
        {player.name}
      </div>
      <div style={{ fontSize: 8, color: def.color, textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}>
        {def.name}
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────
 * Selection ring
 * ────────────────────────────────────────────── */

function SelectionRing({ color = THEME.gold }: { color?: string }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 3) * 0.08;
      ref.current.scale.set(s, 1, s);
    }
  });
  return (
    <mesh ref={ref} position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.35, 0.45, 32]} />
      <meshBasicMaterial color={color} transparent opacity={0.7} side={THREE.DoubleSide} />
    </mesh>
  );
}

/* ──────────────────────────────────────────────
 * MAIN EXPORT: PlayerMesh
 * ────────────────────────────────────────────── */

export interface PlayerMeshProps {
  player: GamePlayer;
  gridSize: number;
  cellSize?: number;
  isSelected?: boolean;
  isCurrentTurn?: boolean;
  /** Animated world position (driven by Game.tsx lerp). */
  animatedPos?: { x: number; z: number } | null;
  /** Direction the model should face (radians). */
  facingAngle?: number;
  /** Current animation state. */
  animState?: AnimState;
  /** Called when a one-shot anim finishes. */
  onAnimDone?: () => void;
  onClick?: () => void;
}

export function PlayerMesh({
  player,
  gridSize,
  cellSize = 1,
  isSelected = false,
  isCurrentTurn = false,
  animatedPos,
  facingAngle = 0,
  animState = 'idle',
  onAnimDone,
  onClick,
}: PlayerMeshProps) {
  const offset = (gridSize * cellSize) / 2 - cellSize / 2;

  /* If no external animatedPos provided, use grid position. */
  const worldX = animatedPos?.x ?? (player.position.x * cellSize - offset);
  const worldZ = animatedPos?.z ?? (player.position.y * cellSize - offset);

  /* Smooth rotation */
  const groupRef = useRef<THREE.Group>(null);
  const currentAngle = useRef(facingAngle);

  useFrame(() => {
    if (!groupRef.current) return;
    /* Lerp rotation for smooth turning */
    let diff = facingAngle - currentAngle.current;
    /* Shortest arc */
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    currentAngle.current += diff * 0.15;
    groupRef.current.rotation.y = currentAngle.current;

    /* Update position */
    groupRef.current.position.x = worldX;
    groupRef.current.position.z = worldZ;
  });

  const stableOnAnimDone = useCallback(() => onAnimDone?.(), [onAnimDone]);

  return (
    <group
      ref={groupRef}
      position={[worldX, -0.42, worldZ]}
      onClick={(e) => { e.stopPropagation(); onClick?.(); }}
    >
      {/* Selection ring */}
      {isSelected && <SelectionRing color={player.isAI ? THEME.hpRed : THEME.gold} />}
      {isCurrentTurn && !isSelected && (
        <SelectionRing color={player.isAI ? '#883333' : '#338833'} />
      )}

      {/* 3D model with animations */}
      <Suspense fallback={<FallbackBox classType={player.classType} isEnemy={player.isAI} />}>
        <CharacterModel
          classType={player.classType}
          isEnemy={player.isAI}
          animState={player.alive ? animState : 'death'}
          onAnimDone={stableOnAnimDone}
        />
      </Suspense>

      {/* HP bar and name plate */}
      <Html position={[0, 1.6, 0]} center distanceFactor={10} zIndexRange={[10, 0]}>
        <NamePlate player={player} />
        <HPBar current={player.currentHP} max={player.maxHP} />
      </Html>
    </group>
  );
}

/* Preload all assets. */
Object.values(MODEL_URLS).forEach((url) => useGLTF.preload(url));
Object.values(WEAPON_URLS).forEach((url) => useGLTF.preload(url));
useGLTF.preload(ANIM_GENERAL_URL);
useGLTF.preload(ANIM_MOVEMENT_URL);

export default PlayerMesh;
