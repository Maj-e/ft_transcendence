/**
 * WeaponsPanel.tsx — Weapon inventory and switching panel.
 *
 * Displays all weapons in the player's inventory with stats.
 * Clicking a weapon switches to it (free action, doesn't cost AP).
 * Currently equipped weapon is highlighted.
 */

import type { GamePlayer, Weapon } from './types';
import { THEME } from './types';
import { WEAPONS } from './gameData';

/* ──────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────── */

interface WeaponsPanelProps {
  player: GamePlayer | null;
  isPlayerTurn: boolean;
  onChangeWeapon: (weaponId: string) => void;
}

/* ──────────────────────────────────────────────
 * Weapon icon by type
 * ────────────────────────────────────────────── */

function weaponIcon(weapon: Weapon): string {
  switch (weapon.id) {
    case 'one_handed_sword': return '🗡️';
    case 'two_handed_sword': return '⚔️';
    case 'two_handed_axe': return '🪓';
    case 'staff': return '🪄';
    case 'bow': return '🏹';
    case 'dagger': return '🔪';
    default: return '⚔️';
  }
}

function skillColor(skill: string): string {
  switch (skill) {
    case 'melee': return '#cc6633';
    case 'ranged': return '#33aa66';
    case 'magic': return '#6666cc';
    default: return THEME.textSecondary;
  }
}

/* ──────────────────────────────────────────────
 * Component
 * ────────────────────────────────────────────── */

export default function WeaponsPanel({ player, isPlayerTurn, onChangeWeapon }: WeaponsPanelProps) {
  if (!player || player.inventory.length === 0) return null;

  return (
    <div style={{
      padding: '8px 10px',
      fontFamily: "'Segoe UI', sans-serif",
      color: THEME.textPrimary,
      fontSize: 11,
    }}>
      <div style={{
        fontSize: 9,
        color: THEME.textMuted,
        marginBottom: 6,
        textAlign: 'center',
        fontStyle: 'italic',
      }}>
        Click to switch (free action)
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {player.inventory.map((weaponId) => {
          const w = WEAPONS[weaponId];
          if (!w) return null;
          const isEquipped = player.weapon?.id === weaponId;

          return (
            <button
              key={weaponId}
              onClick={() => {
                if (!isEquipped && isPlayerTurn) onChangeWeapon(weaponId);
              }}
              disabled={isEquipped || !isPlayerTurn}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 8px',
                background: isEquipped
                  ? 'rgba(196,163,90,0.2)'
                  : 'rgba(255,255,255,0.04)',
                border: `1px solid ${isEquipped ? THEME.gold + '88' : THEME.panelBorder}`,
                borderRadius: 6,
                color: isEquipped ? THEME.gold : THEME.textPrimary,
                cursor: isEquipped || !isPlayerTurn ? 'default' : 'pointer',
                textAlign: 'left',
                fontFamily: "'Segoe UI', sans-serif",
                fontSize: 11,
                transition: 'all 0.15s',
                opacity: isPlayerTurn || isEquipped ? 1 : 0.6,
              }}
              onMouseEnter={(e) => {
                if (!isEquipped && isPlayerTurn)
                  e.currentTarget.style.background = 'rgba(196,163,90,0.15)';
              }}
              onMouseLeave={(e) => {
                if (!isEquipped)
                  e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
              }}
            >
              {/* Weapon icon */}
              <span style={{ fontSize: 16, flexShrink: 0 }}>{weaponIcon(w)}</span>

              {/* Weapon info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontWeight: isEquipped ? 700 : 500,
                  fontSize: 11,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>
                  {w.name}
                  {isEquipped && (
                    <span style={{
                      fontSize: 8,
                      marginLeft: 4,
                      color: THEME.gold,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                    }}>
                      equipped
                    </span>
                  )}
                </div>
                <div style={{
                  display: 'flex',
                  gap: 8,
                  fontSize: 9,
                  color: THEME.textSecondary,
                  marginTop: 1,
                }}>
                  <span style={{ color: skillColor(w.attack_skill) }}>
                    {w.attack_skill}
                  </span>
                  <span>range {w.range}</span>
                  <span>{w.type}</span>
                  <span>{w.handedness === 'two' ? '2H' : '1H'}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
