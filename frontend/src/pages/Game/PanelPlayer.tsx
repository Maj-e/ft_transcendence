/**
 * PanelPlayer.tsx — Full RPG stats panel for the selected/human player.
 *
 * Displays: name, class, HP bar, AP pips, all base stats, derived stats,
 * weapon info, active talents, active buffs, and position.
 */

import React from 'react';
import type { GamePlayer } from './types';
import {
  THEME,
  getArmorClass,
  getMovement,
  getMeleeAttack,
  getRangedAttack,
  getMagicAttack,
  getInitiative,
} from './types';
import { CLASS_DEFS, TALENTS, BUFFS, SPELLS } from './gameData';

/* ──────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────── */

interface PanelPlayerProps {
  player: GamePlayer | null;
}

/* ──────────────────────────────────────────────
 * Styles
 * ────────────────────────────────────────────── */

const panelStyle: React.CSSProperties = {
  padding: 8,
  width: '100%',
  boxSizing: 'border-box' as const,
  fontFamily: "'Segoe UI', sans-serif",
  color: THEME.textPrimary,
  fontSize: 'clamp(9px, 1vw, 11px)',
};

const sectionTitle: React.CSSProperties = {
  fontSize: 9,
  fontWeight: 700,
  color: THEME.textSecondary,
  textTransform: 'uppercase',
  letterSpacing: 1.2,
  marginTop: 6,
  marginBottom: 2,
  paddingBottom: 1,
  borderBottom: `1px solid ${THEME.panelBorder}`,
};

/* ──────────────────────────────────────────────
 * Sub-components
 * ────────────────────────────────────────────── */

function HPBar({ current, max }: { current: number; max: number }) {
  const pct = Math.max(0, Math.min(1, current / max));
  const color = pct > 0.5 ? THEME.hpGreen : pct > 0.25 ? THEME.hpYellow : THEME.hpRed;
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
        <span style={{ fontWeight: 600 }}>HP</span>
        <span style={{ fontFamily: 'monospace' }}>{current}/{max}</span>
      </div>
      <div style={{ height: 10, background: 'rgba(255,255,255,0.08)', borderRadius: 5, overflow: 'hidden' }}>
        <div style={{
          width: `${pct * 100}%`,
          height: '100%',
          background: color,
          borderRadius: 5,
          transition: 'width 0.4s ease',
        }} />
      </div>
    </div>
  );
}

function MPBar({ current, max }: { current: number; max: number }) {
  const pct = Math.max(0, Math.min(1, current / max));
  return (
    <div style={{ marginTop: 4 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
        <span style={{ fontWeight: 600, color: '#6688ee' }}>MP</span>
        <span style={{ fontFamily: 'monospace', color: '#6688ee' }}>{current}/{max}</span>
      </div>
      <div style={{ height: 8, background: 'rgba(255,255,255,0.08)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{
          width: `${pct * 100}%`,
          height: '100%',
          background: 'linear-gradient(90deg, #4466cc, #6688ee)',
          borderRadius: 4,
          transition: 'width 0.4s ease',
        }} />
      </div>
    </div>
  );
}

function TPBar({ current, max }: { current: number; max: number }) {
  const pct = Math.max(0, Math.min(1, current / max));
  return (
    <div style={{ marginTop: 4 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
        <span style={{ fontWeight: 600, color: '#e8b854' }}>TP</span>
        <span style={{ fontFamily: 'monospace', color: '#e8b854' }}>{current}/{max}</span>
      </div>
      <div style={{ height: 8, background: 'rgba(255,255,255,0.08)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{
          width: `${pct * 100}%`,
          height: '100%',
          background: 'linear-gradient(90deg, #c49a30, #e8b854)',
          borderRadius: 4,
          transition: 'width 0.4s ease',
        }} />
      </div>
    </div>
  );
}

function APPips({ current, max }: { current: number; max: number }) {
  const pips = [];
  for (let i = 0; i < max; i++) {
    pips.push(
      <div key={i} style={{
        width: 12,
        height: 12,
        borderRadius: '50%',
        background: i < current ? THEME.apGold : THEME.apEmpty,
        border: `2px solid ${i < current ? '#c4a35a' : '#555'}`,
        transition: 'all 0.3s ease',
        boxShadow: i < current ? `0 0 6px ${THEME.apGold}44` : 'none',
      }} />,
    );
  }
  return (
    <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginTop: 2 }}>
      <span style={{ fontWeight: 600, marginRight: 2, fontSize: 10 }}>AP</span>
      {pips}
    </div>
  );
}

function StatRow({ label, value, color, tooltip }: { label: string; value: number | string; color?: string; tooltip?: string }) {
  const [show, setShow] = React.useState(false);
  return (
    <div
      style={{ display: 'flex', justifyContent: 'space-between', padding: '1px 0', position: 'relative', cursor: tooltip ? 'help' : 'default' }}
      onMouseEnter={() => tooltip && setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      <span style={{ color: THEME.textSecondary }}>{label}</span>
      <span style={{ fontFamily: 'monospace', color: color ?? THEME.textPrimary, fontWeight: 600 }}>{value}</span>
      {show && tooltip && (
        <div style={{
          position: 'absolute',
          left: '105%',
          top: -4,
          background: 'rgba(20,15,10,0.95)',
          border: `1px solid ${THEME.gold}44`,
          borderRadius: 6,
          padding: '6px 10px',
          fontSize: 10,
          color: THEME.parchment,
          width: 180,
          zIndex: 100,
          boxShadow: '0 4px 12px rgba(0,0,0,0.6)',
          pointerEvents: 'none',
          lineHeight: 1.4,
        }}>
          {tooltip}
        </div>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────
 * MAIN EXPORT
 * ────────────────────────────────────────────── */

export default function PanelPlayer({ player }: PanelPlayerProps) {
  if (!player) return null;

  const def = CLASS_DEFS[player.classType];
  const ac = getArmorClass(player);
  const mov = getMovement(player);
  const init = getInitiative(player);
  const meleeAtk = getMeleeAttack(player);
  const rangedAtk = getRangedAttack(player);
  const magicAtk = getMagicAttack(player);

  return (
    <div style={panelStyle}>
      {/* Header: Name & class */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
        <div style={{
          width: 24,
          height: 24,
          borderRadius: '50%',
          background: def.color,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 12,
          flexShrink: 0,
          border: player.teamId ? `2px solid ${THEME.teamColors[player.teamId] ?? def.color}` : undefined,
        }}>
          {player.classType === 'fighter' ? '⚔️' :
           player.classType === 'ranger' ? '🏹' :
           player.classType === 'mage' ? '🔮' :
           player.classType === 'rogue' ? '🗡️' : '🪓'}
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 12, color: THEME.goldLight, display: 'flex', alignItems: 'center', gap: 4 }}>
            {player.name}
            {player.teamId && (
              <span style={{
                fontSize: 8, fontWeight: 700, textTransform: 'uppercase',
                color: THEME.teamColors[player.teamId] ?? THEME.textSecondary,
                background: 'rgba(0,0,0,0.3)',
                padding: '1px 5px', borderRadius: 4,
                border: `1px solid ${THEME.teamColors[player.teamId] ?? THEME.panelBorder}`,
              }}>
                {player.teamId}
              </span>
            )}
          </div>
          <div style={{ fontSize: 9, color: def.color }}>{def.name}</div>
        </div>
      </div>

      {/* HP */}
      <HPBar current={player.currentHP} max={player.maxHP} />

      {/* MP bar (mages) */}
      {player.maxMagicPoints > 0 && (
        <MPBar current={player.magicPoints} max={player.maxMagicPoints} />
      )}

      {/* TP system removed — non-mage classes use cooldowns only */}

      {/* Turn Actions Status */}
      <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 4 }}>
        <span style={{
          padding: '2px 8px',
          borderRadius: 4,
          fontSize: 10,
          fontWeight: 600,
          background: !player.hasMoved ? 'rgba(90,196,120,0.15)' : 'rgba(80,80,80,0.15)',
          border: `1px solid ${!player.hasMoved ? '#5ac47855' : '#55555555'}`,
          color: !player.hasMoved ? '#7ed89a' : '#666',
        }}>
          Move {player.hasMoved ? '✓' : '○'}
        </span>
        <span style={{
          padding: '2px 8px',
          borderRadius: 4,
          fontSize: 10,
          fontWeight: 600,
          background: !player.hasCommitted ? 'rgba(196,90,90,0.15)' : 'rgba(80,80,80,0.15)',
          border: `1px solid ${!player.hasCommitted ? '#c45a5a55' : '#55555555'}`,
          color: !player.hasCommitted ? '#d88a7e' : '#666',
        }}>
          Action {player.hasCommitted ? '✓' : '○'}
        </span>
      </div>

      {/* Base Stats — compact 2×2 grid */}
      <div style={sectionTitle}>Stats</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 8px', fontSize: 10 }}>
        <StatRow label="STR" value={player.str + (player.bonuses?.str ?? 0)} color="#cc6633" />
        <StatRow label="DEX" value={player.dex + (player.bonuses?.dex ?? 0)} color="#33aa66" />
        <StatRow label="CON" value={player.con + (player.bonuses?.con ?? 0)} color="#aa6633" />
        <StatRow label="INT" value={player.int + (player.bonuses?.int ?? 0)} color="#6666cc" />
      </div>

      {/* Derived — compact 2×3 grid */}
      <div style={sectionTitle}>Derived</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 8px', fontSize: 10 }}>
        <StatRow label="AC" value={ac} />
        <StatRow label="Init" value={init >= 0 ? `+${init}` : `${init}`} />
        <StatRow label="Mov" value={mov} />
        <StatRow label="Melee" value={player.melee + (player.bonuses?.melee ?? 0)} />
        <StatRow label="Range" value={player.ranged + (player.bonuses?.ranged ?? 0)} />
        <StatRow label="Magic" value={player.magic + (player.bonuses?.magic ?? 0)} />
      </div>

      {/* Weapon */}
      <div style={sectionTitle}>Weapon</div>
      {player.weapon ? (
        <div>
          <div style={{ fontWeight: 600 }}>{player.weapon.name}</div>
          <div style={{ fontSize: 10, color: THEME.textSecondary }}>
            {player.weapon.type} • Range {player.weapon.range} • {player.weapon.attack_skill} skill
          </div>
        </div>
      ) : (
        <div style={{ color: THEME.textMuted }}>Unarmed</div>
      )}

      {/* Talents */}
      {player.talents.length > 0 && (
        <>
          <div style={sectionTitle}>Talents</div>
          {player.talents.map((tid) => {
            const t = TALENTS[tid];
            if (!t) return null;
            const isActive = t.type === 'active';
            const cd = (player as any).cooldowns?.[tid] ?? 0;
            return (
              <div key={tid} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0', opacity: (isActive && cd > 0) ? 0.5 : 1 }}>
                <span style={{ color: isActive ? THEME.gold : THEME.textSecondary, fontWeight: 600, fontSize: 11 }}>
                  {isActive ? '⚡' : '🛡️'} {t.name}
                </span>
                <span style={{ fontFamily: 'monospace', fontSize: 9, color: cd > 0 ? THEME.hpRed : THEME.textSecondary }}>
                  {isActive
                    ? (cd > 0 ? `CD ${cd}` : (t.target === 'self' ? 'Self' : t.target === 'enemy' ? 'Enemy' : t.target === 'area' ? 'Area' : t.target === 'aoe_ally' ? 'AoE' : ''))
                    : Object.entries(t.effects).map(([k, v]) => `${k} +${typeof v === 'number' ? v : '?'}`).join(', ')}
                </span>
              </div>
            );
          })}
        </>
      )}

      {/* Spells */}
      {player.spells && player.spells.length > 0 && (
        <>
          <div style={sectionTitle}>Spells</div>
          {player.spells.map((sid) => {
            const spell = SPELLS[sid];
            if (!spell) return null;
            const cd = player.cooldowns?.[sid] ?? 0;
            return (
              <div key={sid} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0', opacity: cd > 0 ? 0.5 : 1 }}>
                <span style={{ color: '#a888ff', fontSize: 11 }}>🔮 {spell.name}</span>
                <span style={{ fontFamily: 'monospace', fontSize: 9, color: cd > 0 ? THEME.hpRed : THEME.textSecondary }}>
                  {cd > 0 ? `CD ${cd}` : `${spell.mpCost}MP`}
                </span>
              </div>
            );
          })}
        </>
      )}

      {/* Buffs */}
      {player.buffs.length > 0 && (
        <>
          <div style={sectionTitle}>Buffs</div>
          {player.buffs.map((ab, i) => {
            const tmpl = BUFFS[ab.id];
            return (
              <div key={`${ab.id}-${i}`} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                <span style={{ color: '#66ccff' }}>{tmpl?.name ?? ab.id}</span>
                <span style={{ fontFamily: 'monospace', fontSize: 10 }}>{ab.remaining} turns</span>
              </div>
            );
          })}
        </>
      )}

      {/* Position */}
      <div style={{ marginTop: 4, fontSize: 9, color: THEME.textMuted, textAlign: 'center' }}>
        Pos: ({player.position.x}, {player.position.y})
      </div>
    </div>
  );
}
