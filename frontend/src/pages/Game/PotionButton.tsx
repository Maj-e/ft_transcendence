/**
 * PotionButton.tsx — In-game potion button.
 *
 * Displays the player's equipped potion (if any) as a clickable button.
 * Clicking it sends a "usePotion" action to the backend.
 * The potion is consumed on use (one-time) and the button goes grey.
 *
 * Potion types (from items.json):
 *   • Healing potions  → restore HP   (effect.hp)
 *   • Mana potions     → restore MP   (effect.magicPoints)
 *
 * Using a potion is a FREE action — it does NOT end the turn.
 */

import { useState, useEffect } from 'react';
import type { GamePlayer } from './types';

/* ──────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────── */

interface PotionButtonProps {
  /** The human player whose potion we display. */
  humanPlayer: GamePlayer | null;
  /** Is it currently the human player's turn? */
  canAct: boolean;
  /** Called when the player clicks the potion button. */
  onUsePotion: () => void;
}

/* ──────────────────────────────────────────────
 * Helpers
 * ────────────────────────────────────────────── */

/** Pick an emoji icon based on the potion's effect. */
function potionIcon(potion: GamePlayer['equippedPotion']): string {
  if (!potion) return '🧪';
  const fx = potion.effect ?? {};
  if (fx.hp && fx.hp > 0) return '❤️‍🩹';
  if (fx.magicPoints && fx.magicPoints > 0) return '💙';
  return '🧪';
}

/** Short label for the potion effect. */
function effectLabel(potion: GamePlayer['equippedPotion']): string {
  if (!potion) return '';
  const parts: string[] = [];
  const fx = potion.effect ?? {};
  if (fx.hp) parts.push(`+${fx.hp} HP`);
  if (fx.magicPoints) parts.push(`+${fx.magicPoints} MP`);
  return parts.join(', ');
}

/** Pick a glow colour based on potion type. */
function potionColor(potion: GamePlayer['equippedPotion']): string {
  if (!potion) return '#666';
  const fx = potion.effect ?? {};
  if (fx.hp && fx.hp > 0) return '#44cc77';   // green / heal
  if (fx.magicPoints && fx.magicPoints > 0) return '#6688ff'; // blue / mana
  return '#ccaa33'; // generic gold
}

/* ──────────────────────────────────────────────
 * Component
 * ────────────────────────────────────────────── */

export default function PotionButton({ humanPlayer, canAct, onUsePotion }: PotionButtonProps) {
  const [justUsed, setJustUsed] = useState(false);

  const potion = humanPlayer?.equippedPotion ?? null;
  const hasPotion = potion !== null && !justUsed;
  const disabled = !canAct || !hasPotion;

  const color = potionColor(potion);
  const icon = potionIcon(potion);
  const label = hasPotion ? potion!.name : 'No Potion';
  const effect = hasPotion ? effectLabel(potion) : '';

  const handleClick = () => {
    if (disabled) return;
    onUsePotion();
    setJustUsed(true);
  };

  // Reset "justUsed" when a new potion is equipped (e.g. new game)
  useEffect(() => {
    if (potion !== null) setJustUsed(false);
  }, [potion?.id]);

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      title={hasPotion ? `${potion!.description} (free action)` : 'No potion equipped'}
      className={[
        'relative flex flex-col items-center justify-center',
        'min-w-[80px] h-[56px] px-3 py-1 rounded-lg border transition-all duration-200',
        'font-sans select-none',
        hasPotion && canAct
          ? 'cursor-pointer hover:scale-105 active:scale-95'
          : 'cursor-not-allowed opacity-50',
      ].join(' ')}
      style={{
        background: hasPotion
          ? `linear-gradient(135deg, rgba(${color === '#44cc77' ? '30,80,50' : color === '#6688ff' ? '30,40,80' : '80,70,30'},0.85), rgba(20,15,10,0.95))`
          : 'rgba(40,35,30,0.7)',
        border: `1.5px solid ${hasPotion ? color : '#444'}`,
        boxShadow: hasPotion
          ? `0 0 12px ${color}44, inset 0 1px 0 rgba(255,255,255,0.08)`
          : 'none',
      }}
    >
      {/* Potion icon */}
      <span style={{ fontSize: 20, lineHeight: 1, filter: hasPotion ? 'none' : 'grayscale(1)' }}>
        {icon}
      </span>

      {/* Name */}
      <span
        className="truncate max-w-[90px] text-center"
        style={{
          fontSize: 9,
          fontWeight: 600,
          color: hasPotion ? '#e8d5a3' : '#666',
          marginTop: 2,
        }}
      >
        {label}
      </span>

      {/* Effect hint */}
      {effect && (
        <span
          style={{
            fontSize: 8,
            color: color,
            opacity: 0.85,
            marginTop: 1,
          }}
        >
          {effect}
        </span>
      )}

      {/* "FREE" badge */}
      {hasPotion && (
        <span
          style={{
            position: 'absolute',
            top: 2,
            right: 4,
            fontSize: 7,
            fontWeight: 700,
            color: '#aaffaa',
            textTransform: 'uppercase',
            letterSpacing: 0.5,
            opacity: 0.7,
          }}
        >
          free
        </span>
      )}
    </button>
  );
}
