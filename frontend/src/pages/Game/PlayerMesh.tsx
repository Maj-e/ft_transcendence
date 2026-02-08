/**
 * PlayerMesh.tsx — 3D character rendering on the game board.
 *
 * Loads KayKit GLB models for each character class via drei's useGLTF.
 * Falls back to a tinted box if the model fails to load.
 * Shows an HP bar and name label above each character.
 */

import { Suspense, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, Clone, Html } from '@react-three/drei';
import * as THREE from 'three';
import type { GamePlayer, CharacterClass } from './types';
import { THEME } from './types';
import { CLASS_DEFS } from './gameData';

/* ──────────────────────────────────────────────
 * KayKit model URL resolution (Vite static assets)
 * ────────────────────────────────────────────── */

const MODEL_URLS: Record<CharacterClass, string> = {
  fighter: new URL('./KayKit_Adventurers_2.0_FREE/Characters/gltf/Knight.glb', import.meta.url).href,
  ranger: new URL('./KayKit_Adventurers_2.0_FREE/Characters/gltf/Ranger.glb', import.meta.url).href,
  mage: new URL('./KayKit_Adventurers_2.0_FREE/Characters/gltf/Mage.glb', import.meta.url).href,
  rogue: new URL('./KayKit_Adventurers_2.0_FREE/Characters/gltf/Rogue_Hooded.glb', import.meta.url).href,
  barbarian: new URL('./KayKit_Adventurers_2.0_FREE/Characters/gltf/Barbarian.glb', import.meta.url).href,
};

/* ──────────────────────────────────────────────
 * Character 3D model loader
 * ────────────────────────────────────────────── */

function CharacterModel({ classType, isEnemy }: { classType: CharacterClass; isEnemy: boolean }) {
  const url = MODEL_URLS[classType];
  const { scene } = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);

  /**
   * drei's <Clone> deep-clones skinned meshes (via SkeletonUtils)
   * so each instance gets its own skeleton, bones, and materials.
   * We tint enemy materials after mount via a ref traverse.
   */
  useEffect(() => {
    if (!isEnemy || !groupRef.current) return;
    groupRef.current.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
        mat.color.lerp(new THREE.Color('#ff4444'), 0.35);
        mat.emissive = new THREE.Color('#440000');
        mat.emissiveIntensity = 0.3;
        mesh.material = mat;
      }
    });
  }, [isEnemy]);

  return (
    <group ref={groupRef}>
      <Clone
        object={scene}
        scale={0.45}
        rotation={[0, Math.PI, 0]}
      />
    </group>
  );
}

/* ──────────────────────────────────────────────
 * Fallback box (used when model fails to load)
 * ────────────────────────────────────────────── */

function FallbackBox({ classType, isEnemy }: { classType: CharacterClass; isEnemy: boolean }) {
  const color = isEnemy
    ? THEME.classColors[classType]
    : THEME.classColors[classType];
  return (
    <mesh castShadow>
      <boxGeometry args={[0.5, 0.8, 0.5]} />
      <meshStandardMaterial
        color={color}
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
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      pointerEvents: 'none',
      userSelect: 'none',
    }}>
      {/* HP background */}
      <div style={{
        width: 48,
        height: 6,
        background: 'rgba(0,0,0,0.7)',
        borderRadius: 3,
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.2)',
      }}>
        <div style={{
          width: `${pct * 100}%`,
          height: '100%',
          background: color,
          borderRadius: 3,
          transition: 'width 0.3s ease',
        }} />
      </div>
      {/* HP text */}
      <span style={{
        fontSize: 9,
        color: THEME.parchment,
        textShadow: '0 1px 3px rgba(0,0,0,0.8)',
        marginTop: 1,
        fontFamily: 'monospace',
      }}>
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
    <div style={{
      textAlign: 'center',
      pointerEvents: 'none',
      userSelect: 'none',
    }}>
      <div style={{
        fontSize: 10,
        fontWeight: 700,
        color: player.isAI ? '#ff8888' : THEME.goldLight,
        textShadow: '0 1px 4px rgba(0,0,0,0.9)',
        letterSpacing: 0.5,
      }}>
        {player.name}
      </div>
      <div style={{
        fontSize: 8,
        color: def.color,
        textShadow: '0 1px 3px rgba(0,0,0,0.8)',
      }}>
        {def.name}
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────
 * Selection ring (glowing ring below selected unit)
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
    <mesh ref={ref} position={[0, -0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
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
  onClick?: () => void;
}

export function PlayerMesh({
  player,
  gridSize,
  cellSize = 1,
  isSelected = false,
  isCurrentTurn = false,
  onClick,
}: PlayerMeshProps) {
  const offset = (gridSize * cellSize) / 2 - cellSize / 2;
  const px = player.position.x * cellSize - offset;
  const pz = player.position.y * cellSize - offset;

  /* Gentle hover bob for the current-turn player. */
  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (groupRef.current && isCurrentTurn) {
      groupRef.current.position.y = -0.3 + Math.sin(clock.getElapsedTime() * 2) * 0.04;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[px, -0.3, pz]}
      onClick={(e) => { e.stopPropagation(); onClick?.(); }}
    >
      {/* Selection ring */}
      {isSelected && <SelectionRing color={player.isAI ? THEME.hpRed : THEME.gold} />}

      {/* Current turn pulse ring */}
      {isCurrentTurn && !isSelected && (
        <SelectionRing color={player.isAI ? '#883333' : '#338833'} />
      )}

      {/* 3D model with fallback */}
      <Suspense fallback={<FallbackBox classType={player.classType} isEnemy={player.isAI} />}>
        <CharacterModel classType={player.classType} isEnemy={player.isAI} />
      </Suspense>

      {/* HP bar and name plate (HTML overlay) */}
      <Html position={[0, 1.6, 0]} center distanceFactor={10} zIndexRange={[10, 0]}>
        <NamePlate player={player} />
        <HPBar current={player.currentHP} max={player.maxHP} />
      </Html>
    </group>
  );
}

/* Preload all character models. */
Object.values(MODEL_URLS).forEach((url) => {
  useGLTF.preload(url);
});

export default PlayerMesh;
