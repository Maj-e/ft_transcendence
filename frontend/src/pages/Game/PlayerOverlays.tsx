/**
 * PlayerOverlays.tsx — HTML overlay components rendered above player meshes.
 *
 * Extracted from PlayerMesh.tsx for modularity.
 *   • NamePlate   — Character name, class, and team indicator.
 *   • HPBar       — Health bar with colour-coded fill.
 *   • FallbackBox — Simple cube shown while GLTF model is loading.
 */

import type { CharacterClass, GamePlayer } from './types';
import { THEME } from './types';
import { CLASS_DEFS } from './gameData';

/* ──────────────────────────────────────────────
 * HP Bar (HTML overlay)
 * ────────────────────────────────────────────── */

export function HPBar({ current, max }: { current: number; max: number }) {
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

export function NamePlate({ player }: { player: GamePlayer }) {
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
 * Fallback box (shown during GLTF loading)
 * ────────────────────────────────────────────── */

export function FallbackBox({ classType, isEnemy }: { classType: CharacterClass; isEnemy: boolean }) {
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
