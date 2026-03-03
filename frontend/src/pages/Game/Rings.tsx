/**
 * Rings.tsx — Selection and team indicator rings for player characters.
 *
 * Extracted from PlayerMesh.tsx for modularity.
 *   • SelectionRing — Big pulsating ring shown under the player's own character.
 *   • TeamRing      — Small static ring shown under every team member.
 */

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { THEME } from './types';

/* ──────────────────────────────────────────────
 * Selection ring (big, pulsating)
 * ────────────────────────────────────────────── */

export function SelectionRing({ color = THEME.gold }: { color?: string }) {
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
 * Team base ring (small, always visible in teams mode)
 * ────────────────────────────────────────────── */

export function TeamRing({ teamId }: { teamId: string }) {
  const color = THEME.teamColors[teamId] ?? THEME.gold;
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 2) * 0.04;
      ref.current.scale.set(s, 1, s);
    }
  });
  return (
    <group>
      {/* Ground ring — raised above floor to avoid z-fighting */}
      <mesh ref={ref} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.22, 0.32, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.85} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}
