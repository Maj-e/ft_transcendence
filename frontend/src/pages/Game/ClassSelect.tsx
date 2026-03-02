/**
 * ClassSelect.tsx — Character class selection screen.
 *
 * Displays the five character classes as cards with stats preview.
 * The player picks a class and starts the game.
 */

import React, { useState } from 'react';
import type { CharacterClass } from './types';
import { THEME, getArmorClass, getMovement, getMeleeAttack, getRangedAttack, getMagicAttack } from './types';
import { CLASS_DEFS, WEAPONS } from './gameData';

/* ──────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────── */

interface ClassSelectProps {
  playerName: string;
  onSelect: (classType: CharacterClass) => void | Promise<void>;
  onBack?: () => void;
}

/* ──────────────────────────────────────────────
 * Styles
 * ────────────────────────────────────────────── */

const containerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '100vh',
  background: THEME.bgGradient,
  padding: 24,
  fontFamily: "'Segoe UI', sans-serif",
};

const titleStyle: React.CSSProperties = {
  color: THEME.gold,
  fontSize: 32,
  fontWeight: 700,
  marginBottom: 8,
  textShadow: '0 2px 8px rgba(0,0,0,0.6)',
  letterSpacing: 2,
};

const subtitleStyle: React.CSSProperties = {
  color: THEME.textSecondary,
  fontSize: 14,
  marginBottom: 28,
};

const gridStyle: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 16,
  justifyContent: 'center',
  maxWidth: 900,
};

/* ──────────────────────────────────────────────
 * Stat bar helper
 * ────────────────────────────────────────────── */

function StatBar({ label, value, max = 12, color }: { label: string; value: number; max?: number; color: string }) {
  const pct = Math.min(1, value / max) * 100;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
      <span style={{ width: 36, fontSize: 10, color: THEME.textSecondary, textAlign: 'right' }}>{label}</span>
      <div style={{
        flex: 1,
        height: 8,
        background: 'rgba(255,255,255,0.08)',
        borderRadius: 4,
        overflow: 'hidden',
      }}>
        <div style={{
          width: `${pct}%`,
          height: '100%',
          background: color,
          borderRadius: 4,
          transition: 'width 0.3s ease',
        }} />
      </div>
      <span style={{ width: 18, fontSize: 10, color: THEME.textPrimary, textAlign: 'right', fontFamily: 'monospace' }}>{value}</span>
    </div>
  );
}

/* ──────────────────────────────────────────────
 * Class card
 * ────────────────────────────────────────────── */

function ClassCard({
  classType,
  isSelected,
  onSelect,
}: {
  classType: CharacterClass;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const def = CLASS_DEFS[classType];
  const weapon = WEAPONS[def.defaultWeapons[0]];
  const secondaryWeapon = def.defaultWeapons.length > 1 ? WEAPONS[def.defaultWeapons[1]] : null;

  /* Fake a player object to compute derived stats. */
  const fakePlayer = {
    str: def.str, dex: def.dex, con: def.con, int: def.int,
    melee: def.melee, ranged: def.ranged, magic: def.magic,
  } as Parameters<typeof getArmorClass>[0];

  const ac = getArmorClass(fakePlayer);
  const mov = getMovement(fakePlayer);
  const hp = 15 + def.con * 2;
  const meleeAtk = getMeleeAttack(fakePlayer);
  const rangedAtk = getRangedAttack(fakePlayer);
  const magicAtk = getMagicAttack(fakePlayer);

  /* Pick the most relevant attack stat for display. */
  const mainAtk = weapon?.attack_skill === 'ranged' ? rangedAtk
    : weapon?.attack_skill === 'magic' ? magicAtk
    : meleeAtk;

  return (
    <div
      onClick={onSelect}
      style={{
        width: 155,
        background: isSelected ? 'rgba(196,163,90,0.15)' : THEME.panelBg,
        border: `2px solid ${isSelected ? THEME.gold : THEME.panelBorder}`,
        borderRadius: 10,
        padding: 14,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        boxShadow: isSelected ? `0 0 20px rgba(196,163,90,0.3)` : THEME.panelShadow,
        transform: isSelected ? 'translateY(-4px)' : 'none',
      }}
    >
      {/* Class icon (colored circle placeholder) */}
      <div style={{
        width: 44,
        height: 44,
        borderRadius: '50%',
        background: def.color,
        margin: '0 auto 10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 20,
        boxShadow: `0 0 10px ${def.color}44`,
      }}>
        {classType === 'fighter' ? '⚔️' :
         classType === 'ranger' ? '🏹' :
         classType === 'mage' ? '🔮' :
         classType === 'rogue' ? '🗡️' : '🪓'}
      </div>

      <h3 style={{
        color: def.color,
        fontSize: 16,
        fontWeight: 700,
        textAlign: 'center',
        margin: '0 0 6px',
      }}>
        {def.name}
      </h3>

      <p style={{
        color: THEME.textSecondary,
        fontSize: 9,
        lineHeight: 1.4,
        textAlign: 'center',
        marginBottom: 10,
        minHeight: 44,
      }}>
        {def.description}
      </p>

      {/* Stats */}
      <StatBar label="STR" value={def.str} color="#cc6633" />
      <StatBar label="DEX" value={def.dex} color="#33aa66" />
      <StatBar label="CON" value={def.con} color="#aa6633" />
      <StatBar label="INT" value={def.int} color="#6666cc" />

      <div style={{ borderTop: `1px solid ${THEME.panelBorder}`, marginTop: 8, paddingTop: 8, fontSize: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: THEME.textPrimary }}>
          <span>HP</span><span style={{ fontFamily: 'monospace' }}>{hp}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: THEME.textPrimary }}>
          <span>AC</span><span style={{ fontFamily: 'monospace' }}>{ac}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: THEME.textPrimary }}>
          <span>Move</span><span style={{ fontFamily: 'monospace' }}>{mov}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: THEME.textPrimary }}>
          <span>ATK</span><span style={{ fontFamily: 'monospace' }}>+{mainAtk}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: THEME.textSecondary }}>
          <span>Weapons</span>
          <span style={{ textAlign: 'right', fontSize: 9 }}>
            {weapon?.name ?? '—'}
            {secondaryWeapon ? ` / ${secondaryWeapon.name}` : ''}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────
 * MAIN EXPORT
 * ────────────────────────────────────────────── */

const ALL_CLASSES: CharacterClass[] = ['fighter', 'ranger', 'mage', 'rogue', 'barbarian'];

export default function ClassSelect({ playerName, onSelect, onBack }: ClassSelectProps) {
  const [selected, setSelected] = useState<CharacterClass>('fighter');
  const [loading, setLoading] = useState(false);

  const handleSelect = async () => {
    setLoading(true);
    try {
      await onSelect(selected);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      {/* Back button */}
      {onBack && (
        <button
          onClick={onBack}
          style={{
            position: 'absolute',
            top: 24,
            left: 24,
            background: 'rgba(0,0,0,0.4)',
            border: `1px solid ${THEME.panelBorder}`,
            borderRadius: 8,
            color: THEME.parchment,
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            transition: 'background 0.15s',
            zIndex: 10,
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(196,163,90,0.25)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,0,0,0.4)'}
        >
          ← Back
        </button>
      )}
      <h1 style={titleStyle}>Choose Your Class</h1>
      <p style={subtitleStyle}>Welcome, <span style={{ color: THEME.gold }}>{playerName}</span>. Select a class to begin.</p>

      <div style={gridStyle}>
        {ALL_CLASSES.map((ct) => (
          <ClassCard
            key={ct}
            classType={ct}
            isSelected={selected === ct}
            onSelect={() => setSelected(ct)}
          />
        ))}
      </div>

      <button
        onClick={handleSelect}
        disabled={loading}
        style={{
          marginTop: 28,
          padding: '12px 48px',
          background: loading ? '#666' : `linear-gradient(135deg, ${THEME.gold}, ${THEME.goldLight})`,
          border: 'none',
          borderRadius: 8,
          color: THEME.bg,
          fontSize: 16,
          fontWeight: 700,
          cursor: loading ? 'wait' : 'pointer',
          letterSpacing: 1,
          boxShadow: loading ? 'none' : `0 4px 16px rgba(196,163,90,0.4)`,
          transition: 'transform 0.15s ease',
          opacity: loading ? 0.7 : 1,
        }}
        onMouseEnter={(e) => { if (!loading) e.currentTarget.style.transform = 'scale(1.04)'; }}
        onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
      >
        {loading ? 'Joining...' : 'Enter Battle'}
      </button>
    </div>
  );
}
