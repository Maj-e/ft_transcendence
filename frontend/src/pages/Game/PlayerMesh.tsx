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
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { GamePlayer, CharacterClass } from './types';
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
 * KayKit GLTF weapon models — maps weapon ID to GLTF asset + transform
 * ────────────────────────────────────────────── */

/** Default weapon ID per class (used when player.weapon is null). */
const CLASS_DEFAULT_WEAPON: Record<CharacterClass, string> = {
  fighter:   'we01', // 1-hand sword
  ranger:    'we03', // bow
  mage:      'we05', // staff
  rogue:     'we04', // dagger
  barbarian: 'we06', // 2-hand axe
};

interface WeaponDef {
  url: string;
  /** Scale applied to the loaded GLTF scene. */
  scale: number;
  /** Position offset relative to the hand bone. */
  position: [number, number, number];
  /** Euler rotation (x, y, z) in radians. */
  rotation: [number, number, number];
}

const WEAPON_DEFS: Record<string, WeaponDef> = {
  we01: { /* 1-hand sword */
    url: new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/sword_1handed.gltf', import.meta.url).href,
    scale: 0.45, position: [0, 0.05, 0], rotation: [0, 0, 0],
  },
  we02: { /* 2-hand sword */
    url: new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/sword_2handed.gltf', import.meta.url).href,
    scale: 0.45, position: [0, 0.05, 0], rotation: [0, 0, 0],
  },
  we03: { /* bow */
    url: new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/bow_withString.gltf', import.meta.url).href,
    scale: 0.45, position: [0, 0.1, 0.05], rotation: [0, Math.PI / 2, 0],
  },
  we04: { /* dagger */
    url: new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/dagger.gltf', import.meta.url).href,
    scale: 0.45, position: [0, 0.05, 0], rotation: [0, 0, 0],
  },
  we05: { /* staff */
    url: new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/staff.gltf', import.meta.url).href,
    scale: 0.45, position: [0, 0.0, 0], rotation: [0, 0, 0],
  },
  we06: { /* 2-hand axe */
    url: new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/axe_2handed.gltf', import.meta.url).href,
    scale: 0.45, position: [0, 0.05, 0], rotation: [0, 0, 0],
  },
  we07: { /* long bow */
    url: new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/bow_withString.gltf', import.meta.url).href,
    scale: 0.55, position: [0, 0.12, 0.05], rotation: [0, Math.PI / 2, 0],
  },
  we08: { /* precision bow → crossbow */
    url: new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/crossbow_1handed.gltf', import.meta.url).href,
    scale: 0.45, position: [0, 0.08, 0], rotation: [0, 0, 0],
  },
};

/**
 * Map text-based weapon names (used by local engine / inventory) to
 * the we0X identifiers used by WEAPON_DEFS and the backend.
 */
const WEAPON_NAME_TO_ID: Record<string, string> = {
  one_handed_sword: 'we01',
  two_handed_sword: 'we02',
  bow:              'we03',
  dagger:           'we04',
  staff:            'we05',
  two_handed_axe:   'we06',
  long_bow:         'we07',
  precision_bow:    'we08',
};

/** Resolve any weapon identifier (we0X or text name) to a valid WEAPON_DEFS key. */
function resolveWeaponDefId(rawId: string | null, classType: CharacterClass): string {
  if (!rawId) return CLASS_DEFAULT_WEAPON[classType];
  if (WEAPON_DEFS[rawId]) return rawId;                       // already we0X
  if (WEAPON_NAME_TO_ID[rawId]) return WEAPON_NAME_TO_ID[rawId]; // text name → we0X
  console.warn(`[PlayerMesh] Unknown weapon id "${rawId}", using class default`);
  return CLASS_DEFAULT_WEAPON[classType];
}

/** Shared GLTFLoader instance + GLTF scene cache to avoid redundant loads. */
const gltfLoader = new GLTFLoader();
const weaponCache: Record<string, THREE.Group> = {};

/**
 * Load a weapon GLTF and attach it to the given bone.
 * Returns a cleanup function to remove the weapon.
 */
function attachWeaponToBone(
  bone: THREE.Object3D,
  weaponId: string | null,
  classType: CharacterClass,
): (() => void) | undefined {
  const id = resolveWeaponDefId(weaponId, classType);
  const def = WEAPON_DEFS[id] ?? WEAPON_DEFS[CLASS_DEFAULT_WEAPON[classType]];
  if (import.meta.env.DEV) console.debug(`[PlayerMesh] attachWeaponToBone class=${classType} rawId=${weaponId} resolvedId=${id} defUrl=${def?.url?.slice(-30)}`);
  if (!def) return undefined;

  let cancelled = false;
  const placeholder = new THREE.Group();
  placeholder.name = '__weapon__';
  bone.add(placeholder);

  const applyModel = (cachedScene: THREE.Group) => {
    if (cancelled) return;
    const clone = cachedScene.clone(true);
    clone.scale.set(def.scale, def.scale, def.scale);
    clone.position.set(...def.position);
    clone.rotation.set(...def.rotation);
    placeholder.add(clone);
  };

  if (weaponCache[def.url]) {
    applyModel(weaponCache[def.url]);
  } else {
    gltfLoader.load(
      def.url,
      (gltf) => {
        weaponCache[def.url] = gltf.scene;
        applyModel(gltf.scene);
      },
      undefined,
      (err) => console.warn(`[PlayerMesh] Failed to load weapon ${id}:`, err),
    );
  }

  return () => {
    cancelled = true;
    bone.remove(placeholder);
  };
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

  /* Attach GLTF weapon to right-hand bone.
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

    /* Remove ALL stale weapon attachments first (safety net for re-renders) */
    const stale: THREE.Object3D[] = [];
    bone.children.forEach((c) => { if (c.name === '__weapon__') stale.push(c); });
    stale.forEach((c) => bone!.remove(c));
    if (stale.length > 0 && import.meta.env.DEV) console.debug(`[PlayerMesh] Cleaned ${stale.length} stale weapon(s) from bone`);

    if (import.meta.env.DEV) console.debug(`[PlayerMesh] Weapon useEffect: class=${classType} weaponId=${weaponId} bone=${bone.name}`);
    return attachWeaponToBone(bone, weaponId ?? null, classType);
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
  const teamColor = player.teamId ? THEME.teamColors[player.teamId] ?? undefined : undefined;
  return (
    <div style={{ textAlign: 'center', pointerEvents: 'none', userSelect: 'none' }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: player.isAI ? '#ff8888' : THEME.goldLight, textShadow: '0 1px 4px rgba(0,0,0,0.9)', letterSpacing: 0.5 }}>
        {player.name}
      </div>
      <div style={{ fontSize: 8, color: def.color, textShadow: '0 1px 3px rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
        {teamColor && (
          <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: teamColor, border: '1px solid rgba(255,255,255,0.3)', flexShrink: 0 }} />
        )}
        {def.name}
        {teamColor && (
          <span style={{ fontSize: 7, color: teamColor, fontWeight: 700, textTransform: 'uppercase' }}>
            {player.teamId}
          </span>
        )}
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
 * Team base ring (always visible in teams mode)
 * ────────────────────────────────────────────── */

function TeamRing({ teamId }: { teamId: string }) {
  const color = THEME.teamColors[teamId] ?? THEME.gold;
  return (
    <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.28, 0.34, 32]} />
      <meshBasicMaterial color={color} transparent opacity={0.45} side={THREE.DoubleSide} />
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
      {/* Team base ring (always visible when player has a team) */}
      {player.teamId && <TeamRing teamId={player.teamId} />}

      {/* Selection ring — only shown on the player you clicked (your character) */}
      {isSelected && <SelectionRing color={player.teamId ? (THEME.teamGlow[player.teamId] ?? THEME.gold) : (player.isAI ? THEME.hpRed : THEME.gold)} />}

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

/* Preload all character & animation assets. */
Object.values(MODEL_URLS).forEach((url) => useGLTF.preload(url));
useGLTF.preload(ANIM_GENERAL_URL);
useGLTF.preload(ANIM_MOVEMENT_URL);

export default PlayerMesh;
