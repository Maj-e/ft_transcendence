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
import { CLASS_DEFS, TALENTS, BUFFS } from './gameData';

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
  background: THEME.panelBg,
  border: `1px solid ${THEME.panelBorder}`,
  borderRadius: 10,
  padding: 14,
  width: 220,
  boxShadow: THEME.panelShadow,
  fontFamily: "'Segoe UI', sans-serif",
  color: THEME.textPrimary,
  fontSize: 12,
  overflow: 'hidden',
};

const sectionTitle: React.CSSProperties = {
  fontSize: 10,
  fontWeight: 700,
  color: THEME.textSecondary,
  textTransform: 'uppercase',
  letterSpacing: 1.2,
  marginTop: 10,
  marginBottom: 4,
  paddingBottom: 2,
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

function APPips({ current, max }: { current: number; max: number }) {
  const pips = [];
  for (let i = 0; i < max; i++) {
    pips.push(
      <div key={i} style={{
        width: 16,
        height: 16,
        borderRadius: '50%',
        background: i < current ? THEME.apGold : THEME.apEmpty,
        border: `2px solid ${i < current ? '#c4a35a' : '#555'}`,
        transition: 'all 0.3s ease',
        boxShadow: i < current ? `0 0 6px ${THEME.apGold}44` : 'none',
      }} />,
    );
  }
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 2 }}>
      <span style={{ fontWeight: 600, marginRight: 4 }}>AP</span>
      {pips}
    </div>
  );
}

function StatRow({ label, value, color }: { label: string; value: number | string; color?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1px 0' }}>
      <span style={{ color: THEME.textSecondary }}>{label}</span>
      <span style={{ fontFamily: 'monospace', color: color ?? THEME.textPrimary, fontWeight: 600 }}>{value}</span>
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
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <div style={{
          width: 32,
          height: 32,
          borderRadius: '50%',
          background: def.color,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 16,
          flexShrink: 0,
        }}>
          {player.classType === 'fighter' ? '⚔️' :
           player.classType === 'ranger' ? '🏹' :
           player.classType === 'mage' ? '🔮' :
           player.classType === 'rogue' ? '🗡️' : '🪓'}
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, color: THEME.goldLight }}>{player.name}</div>
          <div style={{ fontSize: 10, color: def.color }}>{def.name}</div>
        </div>
      </div>

      {/* HP */}
      <HPBar current={player.currentHP} max={player.maxHP} />

      {/* AP */}
      <APPips current={player.actionPoints} max={player.defaultActionPoints} />

      {/* Base stats */}
      <div style={sectionTitle}>Base Stats</div>
      <StatRow label="STR" value={player.str} color="#cc6633" />
      <StatRow label="DEX" value={player.dex} color="#33aa66" />
      <StatRow label="CON" value={player.con} color="#aa6633" />
      <StatRow label="INT" value={player.int} color="#6666cc" />

      {/* Derived stats */}
      <div style={sectionTitle}>Derived</div>
      <StatRow label="Armor Class" value={ac} />
      <StatRow label="Initiative" value={init >= 0 ? `+${init}` : `${init}`} />
      <StatRow label="Movement" value={mov} />
      <StatRow label="Melee ATK" value={meleeAtk >= 0 ? `+${meleeAtk}` : `${meleeAtk}`} />
      <StatRow label="Ranged ATK" value={rangedAtk >= 0 ? `+${rangedAtk}` : `${rangedAtk}`} />
      <StatRow label="Magic ATK" value={magicAtk >= 0 ? `+${magicAtk}` : `${magicAtk}`} />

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
          <div style={sectionTitle}>Talent</div>
          {player.talents.map((tid) => {
            const t = TALENTS[tid];
            if (!t) return null;
            return (
              <div key={tid} style={{ padding: '2px 0' }}>
                <span style={{ color: THEME.gold, fontWeight: 600 }}>{t.name}</span>
                <span style={{ color: THEME.textSecondary, fontSize: 10, marginLeft: 6 }}>
                  ({Object.entries(t.effects).map(([k, v]) => `${k} +${v}`).join(', ')})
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
          {player.buffs.map((ab) => {
            const tmpl = BUFFS[ab.id];
            return (
              <div key={ab.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                <span style={{ color: '#66ccff' }}>{tmpl?.name ?? ab.id}</span>
                <span style={{ fontFamily: 'monospace', fontSize: 10 }}>{ab.remaining} turns</span>
              </div>
            );
          })}
        </>
      )}

      {/* Position */}
      <div style={{ marginTop: 10, fontSize: 10, color: THEME.textMuted, textAlign: 'center' }}>
        Position: ({player.position.x}, {player.position.y})
      </div>
    </div>
  );
}
