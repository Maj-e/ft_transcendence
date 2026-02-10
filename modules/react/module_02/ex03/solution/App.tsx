// Exercise 03 — Solution
// Full PanelPlayer component inspired by the project's PanelPlayer.tsx

import { useState } from 'react';

/* ──────────────────────────────────────────────
 * Theme Constants (matching the project's THEME)
 * ────────────────────────────────────────────── */
const THEME = {
  textPrimary: '#e8dcc8',
  textSecondary: '#a8926e',
  gold: '#d4a574',
  goldLight: '#ffd700',
  panelBorder: '#333',
  hpGreen: '#44cc44',
  hpYellow: '#ccaa22',
  hpRed: '#cc4444',
  apGold: '#d4a040',
  apEmpty: '#333',
  parchment: '#e8dcc8',
};

const CLASS_COLORS: Record<string, string> = {
  fighter: '#cc6644',
  ranger: '#44aa44',
  mage: '#6688ee',
  rogue: '#aa66cc',
  barbarian: '#cc4444',
};

const CLASS_ICONS: Record<string, string> = {
  fighter: '⚔️',
  ranger: '🏹',
  mage: '🔮',
  rogue: '🗡️',
  barbarian: '🪓',
};

/* ──────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────── */
interface Player {
  name: string;
  classType: 'fighter' | 'ranger' | 'mage' | 'rogue' | 'barbarian';
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  ap: number;
  maxAp: number;
  stats: { str: number; dex: number; con: number; int: number; wis: number };
  weapon: { name: string; type: string };
}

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
      <div style={{
        height: 10,
        background: 'rgba(255,255,255,0.08)',
        borderRadius: 5,
        overflow: 'hidden',
      }}>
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
    <div style={{ marginTop: 6 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
        <span style={{ fontWeight: 600, color: '#6688ee' }}>MP</span>
        <span style={{ fontFamily: 'monospace', color: '#6688ee' }}>{current}/{max}</span>
      </div>
      <div style={{
        height: 8,
        background: 'rgba(255,255,255,0.08)',
        borderRadius: 4,
        overflow: 'hidden',
      }}>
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
      }} />
    );
  }

  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 6 }}>
      <span style={{ fontWeight: 600, marginRight: 4 }}>AP</span>
      {pips}
    </div>
  );
}

function StatRow({ label, value, color }: { label: string; value: number | string; color?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
      <span style={{ color: THEME.textSecondary }}>{label}</span>
      <span style={{ fontFamily: 'monospace', color: color ?? THEME.textPrimary, fontWeight: 600 }}>
        {value}
      </span>
    </div>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <div style={{
      fontSize: 10,
      fontWeight: 700,
      color: THEME.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 1.2,
      marginTop: 12,
      marginBottom: 4,
      paddingBottom: 2,
      borderBottom: `1px solid ${THEME.panelBorder}`,
    }}>
      {children}
    </div>
  );
}

/* ──────────────────────────────────────────────
 * PanelPlayer — Main Component
 * ────────────────────────────────────────────── */

function PanelPlayer({ player }: { player: Player }) {
  const classColor = CLASS_COLORS[player.classType] || '#888';
  const classIcon = CLASS_ICONS[player.classType] || '🧙';

  // Derived stats (simplified formulas)
  const armorClass = 10 + Math.floor(player.stats.dex / 3);
  const movement = 3 + Math.floor(player.stats.dex / 5);
  const initiative = player.stats.dex + Math.floor(player.stats.wis / 2);

  return (
    <div style={{
      padding: 16,
      width: 280,
      fontFamily: "'Segoe UI', sans-serif",
      color: THEME.textPrimary,
      fontSize: 12,
      background: '#14100c',
      borderRadius: 10,
      border: `1px solid ${THEME.panelBorder}`,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <div style={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          background: classColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 18,
          flexShrink: 0,
        }}>
          {classIcon}
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, color: THEME.goldLight }}>
            {player.name}
          </div>
          <div style={{ fontSize: 11, color: classColor, textTransform: 'capitalize' }}>
            {player.classType}
          </div>
        </div>
      </div>

      {/* HP / MP / AP */}
      <HPBar current={player.hp} max={player.maxHp} />
      <MPBar current={player.mp} max={player.maxMp} />
      <APPips current={player.ap} max={player.maxAp} />

      {/* Base Stats */}
      <SectionTitle>Base Stats</SectionTitle>
      <StatRow label="STR" value={player.stats.str} color="#cc6644" />
      <StatRow label="DEX" value={player.stats.dex} color="#44aa44" />
      <StatRow label="CON" value={player.stats.con} color="#ccaa22" />
      <StatRow label="INT" value={player.stats.int} color="#6688ee" />
      <StatRow label="WIS" value={player.stats.wis} color="#aa66cc" />

      {/* Derived Stats */}
      <SectionTitle>Derived Stats</SectionTitle>
      <StatRow label="Armor Class" value={armorClass} />
      <StatRow label="Movement" value={movement} />
      <StatRow label="Initiative" value={initiative} />

      {/* Equipment */}
      <SectionTitle>Equipment</SectionTitle>
      <StatRow label="Weapon" value={player.weapon.name} color={THEME.goldLight} />
      <StatRow label="Type" value={player.weapon.type} />
    </div>
  );
}

/* ──────────────────────────────────────────────
 * App — Demo with interactive controls
 * ────────────────────────────────────────────── */

export default function App() {
  const [player, setPlayer] = useState<Player>({
    name: 'Thorin Oakenshield',
    classType: 'fighter',
    hp: 42,
    maxHp: 50,
    mp: 10,
    maxMp: 15,
    ap: 2,
    maxAp: 3,
    stats: { str: 16, dex: 12, con: 14, int: 8, wis: 10 },
    weapon: { name: 'Excalibur', type: 'melee' },
  });

  const takeDamage = () =>
    setPlayer(p => ({ ...p, hp: Math.max(0, p.hp - 8) }));

  const heal = () =>
    setPlayer(p => ({ ...p, hp: Math.min(p.maxHp, p.hp + 10) }));

  const useAP = () =>
    setPlayer(p => ({ ...p, ap: Math.max(0, p.ap - 1) }));

  const resetAP = () =>
    setPlayer(p => ({ ...p, ap: p.maxAp }));

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0d0d0d',
      color: '#e8dcc8',
      padding: 40,
      fontFamily: "'Segoe UI', sans-serif",
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
    }}>
      <h1 style={{ color: '#d4a574', marginBottom: 30 }}>
        PanelPlayer — Game HUD
      </h1>

      <div style={{ display: 'flex', gap: 30, alignItems: 'flex-start', flexWrap: 'wrap', justifyContent: 'center' }}>
        {/* The Panel */}
        <PanelPlayer player={player} />

        {/* Controls */}
        <div style={{
          padding: 20,
          background: '#1a1410',
          borderRadius: 10,
          border: '1px solid #333',
          width: 200,
        }}>
          <h3 style={{ color: '#d4a574', marginBottom: 12, fontSize: 14 }}>Controls</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button onClick={takeDamage} style={btnStyle('#cc4444')}>
              Take Damage (-8)
            </button>
            <button onClick={heal} style={btnStyle('#44cc44')}>
              Heal (+10)
            </button>
            <button onClick={useAP} style={btnStyle('#d4a040')}>
              Use AP (-1)
            </button>
            <button onClick={resetAP} style={btnStyle('#6688ee')}>
              Reset AP
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function btnStyle(bg: string): React.CSSProperties {
  return {
    padding: '8px 14px',
    background: bg,
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontFamily: "'Segoe UI', sans-serif",
  };
}
