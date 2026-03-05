/**
 * PlayerMesh.tsx — 3D character rendering with KayKit animations.
 *
 * Loads character GLB + separate animation GLBs. Retargets animation clips
 * from the rig files onto each character's skeleton via SkeletonUtils.
 * Supports: idle, walk, attack (melee/ranged), hit, death.
 *
 * Animated position is driven by `animatedPos` prop (lerped cell-by-cell
 * by the parent Game.tsx) — the model itself doesn't know about the grid.
 *
 * Sub-components extracted for modularity:
 *   • weaponLoader.ts    — Weapon definitions, loading, bone attachment
 *   • Rings.tsx           — SelectionRing, TeamRing
 *   • PlayerOverlays.tsx  — HPBar, NamePlate, FallbackBox
 */

import { Suspense, useRef, useMemo, useEffect, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, Html } from '@react-three/drei';
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { GamePlayer, CharacterClass } from './types';
import { THEME } from './types';

/* ── Extracted sub-modules ── */
import { attachWeaponToBone, resolveWeaponDefId } from './weaponLoader';
import { SelectionRing, TeamRing } from './Rings';
import { HPBar, NamePlate, FallbackBox } from './PlayerOverlays';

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
  barbarian: new URL('./KayKit_Adventurers_2.0_EXTRA/Characters/gltf/Barbarian_Large.glb', import.meta.url).href,
};

/* Medium rig animations (used by most classes) */
const ANIM_GENERAL_URL   = new URL('./KayKit_Adventurers_2.0_FREE/Animations/gltf/Rig_Medium/Rig_Medium_General.glb',       import.meta.url).href;
const ANIM_MOVEMENT_URL  = new URL('./KayKit_Adventurers_2.0_FREE/Animations/gltf/Rig_Medium/Rig_Medium_MovementBasic.glb', import.meta.url).href;

/* Large rig animations (used by barbarian) */
const ANIM_GENERAL_LARGE_URL   = new URL('./KayKit_Adventurers_2.0_EXTRA/Animations/gltf/Rig_Large/Rig_Large_General.glb',       import.meta.url).href;
const ANIM_MOVEMENT_LARGE_URL  = new URL('./KayKit_Adventurers_2.0_EXTRA/Animations/gltf/Rig_Large/Rig_Large_MovementBasic.glb', import.meta.url).href;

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

  /* Pick rig-matched animations: Large rig for barbarian, Medium for the rest */
  const isLargeRig = classType === 'barbarian';
  const { animations: generalAnims } = useGLTF(isLargeRig ? ANIM_GENERAL_LARGE_URL : ANIM_GENERAL_URL);
  const { animations: moveAnims }    = useGLTF(isLargeRig ? ANIM_MOVEMENT_LARGE_URL : ANIM_MOVEMENT_URL);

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

  /* Attach GLTF weapon to the appropriate hand bone.
   * Bows (we03, we07, we08, we15) go to the LEFT hand; all other weapons
   * go to the RIGHT hand. KayKit models may use different bone naming
   * conventions so we try several exact names before falling back to a tree
   * traversal with safe suffix matching (avoids false-positives like "forearm").
   */
  useEffect(() => {
    /* undefined = player data not yet loaded; skip and wait for real value */
    if (weaponId === undefined) return;

    const resolvedId = resolveWeaponDefId(weaponId, classType);
    const isBow = ['we03', 'we07', 'we08', 'we15'].includes(resolvedId) ||
      resolvedId.toLowerCase().includes('bow');

    const HAND_BONE_NAMES = isBow
      ? ['wristl', 'HandSlot_L', 'Hand_L', 'mixamorigLeftHand', 'LeftHand', 'left_hand', 'hand.L', 'hand_l', 'Bip01_L_Hand', 'J_Bip_L_Hand']
      : ['wristr', 'HandSlot_R', 'Hand_R', 'mixamorigRightHand', 'RightHand', 'right_hand', 'hand.R', 'hand_r', 'Bip01_R_Hand', 'J_Bip_R_Hand'];

    const sideTokens = isBow ? ['l', 'left'] : ['r', 'right'];

    let bone: THREE.Object3D | undefined;

    /* Try exact names first */
    for (const name of HAND_BONE_NAMES) {
      bone = clonedScene.getObjectByName(name) ?? undefined;
      if (bone) break;
    }

    /* Fallback: traverse the tree looking for hand/wrist bone on the correct side */
    if (!bone) {
      clonedScene.traverse((child: THREE.Object3D) => {
        if (bone) return;
        const n = child.name.toLowerCase();
        if (
          (child as any).isBone &&
          (n.includes('hand') || n.includes('wrist')) &&
          sideTokens.some((s) => n.endsWith(s) || n.includes('_' + s) || n.includes('.' + s))
        ) {
          bone = child;
        }
      });
    }

    if (!bone) {
      console.warn(`[PlayerMesh] No hand bone found for ${classType}. Weapon not attached.`);
      return;
    }

    /* Remove ALL stale weapon attachments first (safety net for re-renders) */
    const stale: THREE.Object3D[] = [];
    bone.children.forEach((c) => { if (c.name === '__weapon__') stale.push(c); });
    stale.forEach((c) => bone!.remove(c));
    if (stale.length > 0 && import.meta.env.DEV) console.debug(`[PlayerMesh] Cleaned ${stale.length} stale weapon(s) from bone`);

    if (import.meta.env.DEV) console.debug(`[PlayerMesh] Weapon useEffect: class=${classType} weaponId=${weaponId} bone=${bone.name} side=${isBow ? 'left' : 'right'}`);
    return attachWeaponToBone(bone, weaponId, classType);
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

  /* Dispose cloned geometry/materials on unmount to prevent WebGL memory leaks */
  useEffect(() => {
    return () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(clonedScene);
      clonedScene.traverse((child: THREE.Object3D) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else if (mesh.material) {
            (mesh.material as THREE.Material).dispose();
          }
        }
      });
    };
  }, [clonedScene, mixer]);

  return <primitive object={clonedScene} />;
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
      {/* Team base ring (always visible when player has a team) */}
      {player.teamId && <TeamRing teamId={player.teamId} />}

      {/* Selection ring — only shown on the player you clicked (your character) */}
      {isSelected && <SelectionRing color={THEME.gold} />}

      {/* 3D model with animations.
       * key={classType} forces a clean remount when the character class changes
       * (e.g. spectator watching a barbarian after having seen another class),
       * preventing stale animation mixer / rig mismatch. */}
      <Suspense fallback={<FallbackBox classType={player.classType} isEnemy={player.isAI} />}>
        <CharacterModel
          key={player.classType}
          classType={player.classType}
          isEnemy={player.isAI}
          weaponId={player.weapon?.id ?? null}
          animState={player.alive ? animState : 'death'}
          onAnimDone={stableOnAnimDone}
        />
      </Suspense>

      {/* HP bar and name plate — hidden for dead players */}
      {player.alive && (
        <Html position={[0, 1.6, 0]} center distanceFactor={10} zIndexRange={[10, 0]}>
          <NamePlate player={player} />
          <HPBar current={player.currentHP} max={player.maxHP} />
        </Html>
      )}
    </group>
  );
}

/* Preload all character & animation assets.
 * Both Medium rig (most classes) and Large rig (barbarian) must be preloaded
 * so that CharacterModel never suspends mid-render with stale rig data. */
Object.values(MODEL_URLS).forEach((url) => useGLTF.preload(url));
useGLTF.preload(ANIM_GENERAL_URL);
useGLTF.preload(ANIM_MOVEMENT_URL);
useGLTF.preload(ANIM_GENERAL_LARGE_URL);
useGLTF.preload(ANIM_MOVEMENT_LARGE_URL);

export default PlayerMesh;
