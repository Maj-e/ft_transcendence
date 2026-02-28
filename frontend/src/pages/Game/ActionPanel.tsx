/**
 * ActionPanel.tsx — Popup panel when clicking on any unit.
 *
 * Shows the unit's name, class, HP, key stats, and an Attack button
 * if the clicked unit is an enemy within attack range.
 */

import type { GamePlayer } from './types';
import { THEME, getArmorClass, getMovement } from './types';
import { CLASS_DEFS, SPELLS } from './gameData';

/* ──────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────── */

interface AttackOption {
  label: string;
  skill: 'melee' | 'ranged' | 'magic';
  bonus: number;
  description: string;
  spellId?: string;
}

interface ActionPanelProps {
  /** The player that was clicked on. */
  target: GamePlayer | null;
  /** Can the current (human) player attack this target? */
  canAttack: boolean;
  /** Called when the default Attack button is pressed (fallback). */
  onAttack: () => void;
  /** Close this panel. */
  onClose: () => void;
  /** Screen position for the popup. */
  screenPos?: { x: number; y: number } | null;
  /** Available attack options with different skills. */
  attackOptions?: AttackOption[];
  /** Called when a specific attack skill is chosen. */
  onAttackWithSkill?: (skill: 'melee' | 'ranged' | 'magic', spellId?: string) => void;
  /** The human player (for team detection). */
  humanPlayer?: GamePlayer | null;
}

/* ──────────────────────────────────────────────
 * Component
 * ────────────────────────────────────────────── */

export default function ActionPanel({
  target,
  canAttack,
  onAttack,
  onClose,
  screenPos,
  attackOptions = [],
  onAttackWithSkill,
  humanPlayer,
}: ActionPanelProps) {
  if (!target) return null;

  const def = CLASS_DEFS[target.classType];
  const ac = getArmorClass(target);
  const hpPct = Math.max(0, target.currentHP / target.maxHP);
  const hpColor = hpPct > 0.5 ? THEME.hpGreen : hpPct > 0.25 ? THEME.hpYellow : THEME.hpRed;
  const isAlly = humanPlayer?.teamId != null && target.teamId === humanPlayer.teamId;
  const teamColor = target.teamId ? THEME.teamColors[target.teamId] ?? undefined : undefined;

  /* Position relative to click, or center of screen. */
  const left = screenPos ? Math.min(screenPos.x + 12, window.innerWidth - 200) : '50%';
  const top = screenPos ? Math.min(screenPos.y - 60, window.innerHeight - 200) : '40%';
  const transform = screenPos ? undefined : 'translate(-50%, -50%)';

  return (
    <div
      style={{
        position: 'fixed',
        left,
        top,
        transform,
        zIndex: 100,
        background: THEME.panelBg,
        border: `1px solid ${isAlly ? (teamColor ?? '#446644') : (target.isAI ? '#664444' : THEME.panelBorder)}`,
        borderRadius: 10,
        padding: 14,
        minWidth: 170,
        boxShadow: '0 8px 32px rgba(0,0,0,0.7)',
        fontFamily: "'Segoe UI', sans-serif",
        color: THEME.textPrimary,
        fontSize: 12,
      }}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        style={{
          position: 'absolute',
          top: 6,
          right: 8,
          background: 'none',
          border: 'none',
          color: THEME.textSecondary,
          cursor: 'pointer',
          fontSize: 14,
          padding: 0,
          lineHeight: 1,
        }}
      >
        ✕
      </button>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <div style={{
          width: 28,
          height: 28,
          borderRadius: '50%',
          background: def.color,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 14,
        }}>
          {target.classType === 'fighter' ? '⚔️' :
           target.classType === 'ranger' ? '🏹' :
           target.classType === 'mage' ? '🔮' :
           target.classType === 'rogue' ? '🗡️' : '🪓'}
        </div>
        <div>
          <div style={{ fontWeight: 700, color: target.isAI ? '#ff8888' : THEME.goldLight, display: 'flex', alignItems: 'center', gap: 4 }}>
            {target.name}
            {teamColor && (
              <span style={{
                fontSize: 7, fontWeight: 700, textTransform: 'uppercase',
                color: teamColor, background: 'rgba(0,0,0,0.3)',
                padding: '1px 4px', borderRadius: 3,
                border: `1px solid ${teamColor}`,
              }}>
                {isAlly ? 'ALLY' : 'ENEMY'}
              </span>
            )}
          </div>
          <div style={{ fontSize: 10, color: def.color }}>{def.name}</div>
        </div>
      </div>

      {/* HP bar */}
      <div style={{ marginBottom: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10 }}>
          <span>HP</span>
          <span style={{ fontFamily: 'monospace' }}>{target.currentHP}/{target.maxHP}</span>
        </div>
        <div style={{
          height: 8,
          background: 'rgba(255,255,255,0.08)',
          borderRadius: 4,
          overflow: 'hidden',
        }}>
          <div style={{
            width: `${hpPct * 100}%`,
            height: '100%',
            background: hpColor,
            borderRadius: 4,
            transition: 'width 0.3s ease',
          }} />
        </div>
      </div>

      {/* Quick stats */}
      <div style={{ display: 'flex', gap: 10, fontSize: 10, color: THEME.textSecondary, marginBottom: 8, flexWrap: 'wrap' }}>
        <span>AC {ac}</span>
        <span>Move {getMovement(target)}</span>
        {target.maxMagicPoints > 0 && (
          <span style={{ color: '#6688ee' }}>MP {target.magicPoints}/{target.maxMagicPoints}</span>
        )}
        <span>Pos ({target.position.x},{target.position.y})</span>
      </div>

      {/* Weapon */}
      {target.weapon && (
        <div style={{ fontSize: 10, color: THEME.textSecondary, marginBottom: 8 }}>
          🗡 {target.weapon.name} (range {target.weapon.range})
        </div>
      )}

      {/* Buffs */}
      {target.buffs.length > 0 && (
        <div style={{ fontSize: 10, color: '#66ccff', marginBottom: 8 }}>
          {target.buffs.map((b) => `${b.id}(${b.remaining}t)`).join(', ')}
        </div>
      )}

      {/* Spells info */}
      {target.spells && target.spells.length > 0 && (
        <div style={{ fontSize: 10, color: '#a888ff', marginBottom: 8 }}>
          🔮 {target.spells.map((sid) => SPELLS[sid]?.name ?? sid).join(', ')}
        </div>
      )}

      {/* Attack buttons */}
      {canAttack && attackOptions.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {attackOptions.map((opt, idx) => (
            <button
              key={`${opt.skill}-${idx}`}
              onClick={() => { onAttackWithSkill?.(opt.skill, opt.spellId); onClose(); }}
              title={opt.description}
              style={{
                width: '100%',
                padding: '7px 8px',
                background: `linear-gradient(135deg, ${THEME.accent}, ${THEME.accentLight})`,
                border: 'none',
                borderRadius: 6,
                color: '#fff',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                letterSpacing: 0.5,
                boxShadow: '0 2px 8px rgba(139,37,0,0.4)',
                transition: 'transform 0.1s ease',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.03)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            >
              <span>⚔ {opt.label}</span>
              <span style={{ fontSize: 10, opacity: 0.8 }}>+{opt.bonus}</span>
            </button>
          ))}
        </div>
      ) : canAttack ? (
        <button
          onClick={() => { onAttack(); onClose(); }}
          style={{
            width: '100%',
            padding: '8px 0',
            background: `linear-gradient(135deg, ${THEME.accent}, ${THEME.accentLight})`,
            border: 'none',
            borderRadius: 6,
            color: '#fff',
            fontSize: 13,
            fontWeight: 700,
            cursor: 'pointer',
            letterSpacing: 0.5,
            boxShadow: '0 2px 8px rgba(139,37,0,0.4)',
            transition: 'transform 0.1s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.03)')}
          onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
        >
          ⚔ Attack
        </button>
      ) : null}
    </div>
  );
}
