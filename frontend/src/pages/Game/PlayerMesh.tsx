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
import type { GamePlayer, CharacterClass, Weapon } from './types';
import { THEME } from './types';
import { CLASS_DEFS } from './gameData';

/* ──────────────────────────────────────────────
 * Animation state type (shared with Game.tsx)
 * ────────────────────────────────────────────── */

export type AnimState = 'idle' | 'walk' | 'run' | 'attack_melee' | 'attack_ranged' | 'hit' | 'death' | 'spawn' | 'pickup' | 'use_item';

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

/* Map from our AnimState to clip names in the GLBs.
 * We use the best matching clip from KayKit:
 *   General.glb  → Death_A/B, Hit_A/B, Idle_A/B, Interact, PickUp, Spawn_Air/Ground, Throw, Use_Item
 *   Movement.glb → Walking_A/B/C, Running_A/B, Jump_*
 */
const CLIP_MAP: Record<AnimState, string> = {
  idle:          'Idle_A',
  walk:          'Walking_A',
  run:           'Running_A',
  attack_melee:  'Interact',
  attack_ranged: 'Throw',
  hit:           'Hit_A',
  death:         'Death_A',
  spawn:         'Spawn_Air',
  pickup:        'PickUp',
  use_item:      'Use_Item',
};

/* ──────────────────────────────────────────────
 * Procedural weapon geometries
 * Maps weapon ID → visual. Falls back to class default when no weapon.
 * ────────────────────────────────────────────── */

/** Default weapon ID per class (used when player.weapon is null). */
const CLASS_DEFAULT_WEAPON: Record<CharacterClass, string> = {
  fighter:   'we01', // 1-hand sword
  ranger:    'we03', // bow
  mage:      'we05', // staff
  rogue:     'we04', // dagger
  barbarian: 'we06', // 2-hand axe
};

function createWeaponGroup(weaponId: string | null, classType: CharacterClass): THREE.Group {
  const id = weaponId ?? CLASS_DEFAULT_WEAPON[classType];
  const g = new THREE.Group();

  switch (id) {
    /* ── Swords ── */
    case 'we01': /* one-handed sword */ {
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.55, 0.015),
        new THREE.MeshStandardMaterial({ color: '#c0c0d0', metalness: 0.9, roughness: 0.15 }),
      );
      blade.position.set(0, 0.35, 0);
      const guard = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.025, 0.03),
        new THREE.MeshStandardMaterial({ color: '#8b6914' }),
      );
      guard.position.set(0, 0.07, 0);
      const grip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 0.12, 8),
        new THREE.MeshStandardMaterial({ color: '#5c3a1e' }),
      );
      grip.position.set(0, -0.02, 0);
      g.add(blade, guard, grip);
      g.rotation.set(0, 0, -Math.PI / 4);
      break;
    }
    case 'we02': /* two-handed sword */ {
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.75, 0.018),
        new THREE.MeshStandardMaterial({ color: '#c0c0d0', metalness: 0.9, roughness: 0.15 }),
      );
      blade.position.set(0, 0.48, 0);
      const guard = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.03, 0.035),
        new THREE.MeshStandardMaterial({ color: '#8b6914' }),
      );
      guard.position.set(0, 0.1, 0);
      const grip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.18, 8),
        new THREE.MeshStandardMaterial({ color: '#5c3a1e' }),
      );
      grip.position.set(0, -0.02, 0);
      g.add(blade, guard, grip);
      g.rotation.set(0, 0, -Math.PI / 4);
      break;
    }

    /* ── Bows ── */
    case 'we03': /* bow */
    case 'we07': /* long bow */
    case 'we08': /* precision bow */ {
      const bowRadius = id === 'we07' ? 0.28 : 0.22;
      const bow = new THREE.Mesh(
        new THREE.TorusGeometry(bowRadius, 0.015, 8, 16, Math.PI * 0.85),
        new THREE.MeshStandardMaterial({ color: '#8b5e3c' }),
      );
      bow.rotation.set(0, 0, Math.PI / 2);
      const string = new THREE.Mesh(
        new THREE.CylinderGeometry(0.003, 0.003, bowRadius * 1.8, 4),
        new THREE.MeshStandardMaterial({ color: '#d4c4a0' }),
      );
      string.position.set(bowRadius * 0.32, 0, 0);
      g.add(bow, string);
      g.position.set(0, 0.15, 0.05);
      break;
    }

    /* ── Dagger ── */
    case 'we04': {
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.25, 0.01),
        new THREE.MeshStandardMaterial({ color: '#b0b0c0', metalness: 0.9, roughness: 0.1 }),
      );
      blade.position.set(0, 0.18, 0);
      const grip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.018, 0.1, 8),
        new THREE.MeshStandardMaterial({ color: '#2d2d2d' }),
      );
      grip.position.set(0, 0.02, 0);
      g.add(blade, grip);
      g.rotation.set(0, 0, -Math.PI / 4);
      break;
    }

    /* ── Staff ── */
    case 'we05': {
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.02, 0.9, 8),
        new THREE.MeshStandardMaterial({ color: '#5c3a1e' }),
      );
      shaft.position.set(0, 0.3, 0);
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 12, 12),
        new THREE.MeshStandardMaterial({ color: '#6644cc', emissive: '#4422aa', emissiveIntensity: 0.8 }),
      );
      orb.position.set(0, 0.78, 0);
      g.add(shaft, orb);
      g.rotation.set(0.2, 0, -Math.PI / 6);
      break;
    }

    /* ── Two-handed axe ── */
    case 'we06': {
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.02, 0.8, 8),
        new THREE.MeshStandardMaterial({ color: '#5c3a1e' }),
      );
      handle.position.set(0, 0.25, 0);
      const head = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.2, 0.025),
        new THREE.MeshStandardMaterial({ color: '#888899', metalness: 0.85, roughness: 0.2 }),
      );
      head.position.set(0, 0.65, 0);
      head.rotation.set(0, 0, Math.PI / 4);
      g.add(handle, head);
      g.rotation.set(0.1, 0, -Math.PI / 5);
      break;
    }

    /* ── Fallback: same as class default ── */
    default: {
      return createWeaponGroup(CLASS_DEFAULT_WEAPON[classType], classType);
    }
  }
  return g;
}

/* ──────────────────────────────────────────────
 * Animated character (loads model + retargets anims)
 * ────────────────────────────────────────────── */

interface CharacterModelProps {
  classType: CharacterClass;
  isEnemy: boolean;
  animState: AnimState;
  /** Weapon ID from player.weapon?.id — drives the visual weapon mesh. */
  weaponId?: string | null;
  /** Called when a one-shot animation (attack, hit, death) finishes */
  onAnimDone?: () => void;
}

export function CharacterModel({ classType, isEnemy, animState, weaponId, onAnimDone }: CharacterModelProps) {
  const { scene } = useGLTF(MODEL_URLS[classType]);
  const { animations: generalAnims } = useGLTF(ANIM_GENERAL_URL);
  const { animations: moveAnims }    = useGLTF(ANIM_MOVEMENT_URL);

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

  /* Attach procedural weapon to right-hand bone.
   * KayKit models may use different bone naming conventions, so we
   * search through several common names. If none found, we fall back
   * to a manual search for any bone with "hand" + "r"/"right" in the name.
   */
  useEffect(() => {
    const HAND_BONE_NAMES = [
      'handslot.r',
      'HandSlot_R',
      'Hand_R',
      'mixamorigRightHand',
      'RightHand',
      'right_hand',
      'hand.R',
      'hand_r',
      'Bip01_R_Hand',
      'J_Bip_R_Hand',
    ];

    let bone: THREE.Object3D | undefined;

    /* Try exact names first */
    for (const name of HAND_BONE_NAMES) {
      bone = clonedScene.getObjectByName(name) ?? undefined;
      if (bone) break;
    }

    /* Fallback: traverse the entire tree and look for right-hand-ish bone */
    if (!bone) {
      clonedScene.traverse((child: THREE.Object3D) => {
        if (bone) return;
        const n = child.name.toLowerCase();
        if (
          (child as any).isBone &&
          (n.includes('hand') || n.includes('wrist')) &&
          (n.includes('r') || n.includes('right'))
        ) {
          bone = child;
        }
      });
    }

    /* Last resort: attach to any bone with "arm" + "r" heuristic */
    if (!bone) {
      clonedScene.traverse((child: THREE.Object3D) => {
        if (bone) return;
        const n = child.name.toLowerCase();
        if ((child as any).isBone && n.includes('arm') && (n.includes('r') || n.includes('right'))) {
          bone = child;
        }
      });
    }

    if (!bone) {
      console.warn(`[PlayerMesh] No hand bone found for ${classType}. Weapon not attached.`);
      return;
    }

    const weaponGroup = createWeaponGroup(weaponId ?? null, classType);
    weaponGroup.name = '__weapon__';
    bone.add(weaponGroup);
    return () => { bone!.remove(weaponGroup); };
  }, [clonedScene, classType, weaponId]);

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
    const isLoop = animState === 'idle' || animState === 'walk' || animState === 'run';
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
          weaponId={player.weapon?.id ?? null}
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

/* Preload all character & animation assets. */
Object.values(MODEL_URLS).forEach((url) => useGLTF.preload(url));
useGLTF.preload(ANIM_GENERAL_URL);
useGLTF.preload(ANIM_MOVEMENT_URL);

export default PlayerMesh;
