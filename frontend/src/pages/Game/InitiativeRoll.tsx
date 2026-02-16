/**
 * InitiativeRoll.tsx — Animated d20 initiative roll overlay.
 *
 * Shows a row of cards at the bottom of the screen, one per player.
 * Each card displays the player name, a d20 rolling animation, the dex modifier,
 * and the total. After rolling, the cards slide into sorted order showing
 * the final turn sequence.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { THEME, type CharacterClass } from './types';
import { CLASS_DEFS } from './gameData';

/* ── Types ── */

export interface InitiativeRollData {
  id: number;
  name: string;
  classType: CharacterClass;
  roll: number;       // d20 result
  modifier: number;   // dex modifier
  total: number;       // roll + modifier
}

interface InitiativeRollProps {
  rolls: InitiativeRollData[];
  onComplete: () => void;
}

/* ── Constants ── */
const ROLL_DURATION = 1800;   // ms — dice spin time
const SORT_DELAY = 800;       // ms — pause before reorder
const DISPLAY_DELAY = 1800;   // ms — show final order before closing
const SPIN_INTERVAL = 60;     // ms — how fast numbers change during spin

/* ── D20 face SVG ── */
function D20Face({ value, spinning, size = 56 }: { value: number; spinning: boolean; size?: number }) {
  return (
    <div style={{
      width: size,
      height: size,
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      {/* Icosahedron shape */}
      <svg viewBox="0 0 100 100" width={size} height={size} style={{ position: 'absolute' }}>
        <polygon
          points="50,5 95,35 82,88 18,88 5,35"
          fill="none"
          stroke={spinning ? '#c4a35a' : (value === 20 ? '#ffd700' : '#8a7a5a')}
          strokeWidth={spinning ? 3 : 2.5}
          style={{
            filter: spinning ? 'drop-shadow(0 0 6px rgba(196,163,90,0.6))' : 'none',
            transition: 'stroke 0.2s, filter 0.2s',
          }}
        />
        {/* Inner lines for d20 facets */}
        <line x1="50" y1="5" x2="18" y2="88" stroke={spinning ? '#c4a35a44' : '#8a7a5a33'} strokeWidth={1} />
        <line x1="50" y1="5" x2="82" y2="88" stroke={spinning ? '#c4a35a44' : '#8a7a5a33'} strokeWidth={1} />
        <line x1="5" y1="35" x2="82" y2="88" stroke={spinning ? '#c4a35a44' : '#8a7a5a33'} strokeWidth={1} />
        <line x1="95" y1="35" x2="18" y2="88" stroke={spinning ? '#c4a35a44' : '#8a7a5a33'} strokeWidth={1} />
        <line x1="5" y1="35" x2="95" y2="35" stroke={spinning ? '#c4a35a44' : '#8a7a5a33'} strokeWidth={1} />
      </svg>
      {/* Number */}
      <span style={{
        position: 'relative',
        zIndex: 1,
        fontSize: spinning ? 18 : (value === 20 ? 22 : 20),
        fontWeight: 800,
        color: value === 20 ? '#ffd700' : (value === 1 ? '#cc3333' : THEME.textPrimary),
        fontFamily: "'Georgia', serif",
        textShadow: spinning
          ? '0 0 8px rgba(196,163,90,0.8)'
          : (value === 20 ? '0 0 10px rgba(255,215,0,0.6)' : '0 2px 4px rgba(0,0,0,0.6)'),
        transition: 'all 0.15s',
      }}>
        {value}
      </span>
    </div>
  );
}

/* ── Main Component ── */

export default function InitiativeRoll({ rolls, onComplete }: InitiativeRollProps) {
  // Phases: rolling → reveal → sorting → done
  const [phase, setPhase] = useState<'rolling' | 'reveal' | 'sorting' | 'done'>('rolling');
  const [displayValues, setDisplayValues] = useState<number[]>(rolls.map(() => 1));
  const [sortedOrder, setSortedOrder] = useState<number[]>(rolls.map((_, i) => i));
  const spinRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasStarted = useRef(false);

  // Original (unsorted) order for initial display
  const originalOrder = useRef(rolls.map((_, i) => i));

  // Start the rolling animation
  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;

    // Spin phase: rapidly change displayed numbers
    spinRef.current = setInterval(() => {
      setDisplayValues(rolls.map(() => Math.floor(Math.random() * 20) + 1));
    }, SPIN_INTERVAL);

    // After ROLL_DURATION, stop spinning and show real values
    const revealTimer = setTimeout(() => {
      if (spinRef.current) clearInterval(spinRef.current);
      setDisplayValues(rolls.map((r) => r.roll));
      setPhase('reveal');
    }, ROLL_DURATION);

    // After reveal pause, animate reorder
    const sortTimer = setTimeout(() => {
      // Compute sorted order: indices 0..n-1 sorted by total descending
      const sorted = rolls
        .map((r, i) => ({ ...r, origIdx: i }))
        .sort((a, b) => b.total - a.total)
        .map((r) => r.origIdx);
      setSortedOrder(sorted);
      setPhase('sorting');
    }, ROLL_DURATION + SORT_DELAY);

    // After display time, call onComplete
    const doneTimer = setTimeout(() => {
      setPhase('done');
      onComplete();
    }, ROLL_DURATION + SORT_DELAY + DISPLAY_DELAY);

    return () => {
      if (spinRef.current) clearInterval(spinRef.current);
      clearTimeout(revealTimer);
      clearTimeout(sortTimer);
      clearTimeout(doneTimer);
    };
  }, [rolls, onComplete]);

  // Compute card positions based on sort phase
  const cardWidth = 130;
  const gap = 12;
  const totalWidth = rolls.length * cardWidth + (rolls.length - 1) * gap;

  return (
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      pointerEvents: 'none',
    }}>
      {/* Title */}
      <div style={{
        color: THEME.gold,
        fontSize: 20,
        fontWeight: 700,
        letterSpacing: 2,
        textTransform: 'uppercase',
        textShadow: '0 2px 10px rgba(0,0,0,0.8)',
        fontFamily: "'Georgia', serif",
        marginBottom: 12,
        opacity: phase === 'done' ? 0 : 1,
        transition: 'opacity 0.4s',
      }}>
        ⚔ Initiative Roll ⚔
      </div>

      {/* Cards container */}
      <div style={{
        position: 'relative',
        width: totalWidth,
        height: 170,
        marginBottom: 20,
        opacity: phase === 'done' ? 0 : 1,
        transition: 'opacity 0.5s',
      }}>
        {rolls.map((r, origIdx) => {
          // Where should this card be positioned?
          const sortedPosition = phase === 'sorting' || phase === 'done'
            ? sortedOrder.indexOf(origIdx)
            : origIdx;
          const x = sortedPosition * (cardWidth + gap);
          const def = CLASS_DEFS[r.classType] ?? CLASS_DEFS.fighter;
          const isNat20 = r.roll === 20;
          const isNat1 = r.roll === 1;

          return (
            <div
              key={r.id}
              style={{
                position: 'absolute',
                left: x,
                top: 0,
                width: cardWidth,
                transition: phase === 'sorting' ? 'left 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)' : 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              {/* Card */}
              <div style={{
                background: 'linear-gradient(180deg, rgba(40,30,20,0.95) 0%, rgba(25,18,12,0.95) 100%)',
                border: `2px solid ${isNat20 && phase !== 'rolling' ? '#ffd700' : def.color}55`,
                borderRadius: 10,
                padding: '10px 8px 12px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                boxShadow: isNat20 && phase !== 'rolling'
                  ? '0 0 20px rgba(255,215,0,0.3), 0 4px 20px rgba(0,0,0,0.6)'
                  : '0 4px 20px rgba(0,0,0,0.6)',
                backdropFilter: 'blur(8px)',
                width: '100%',
                boxSizing: 'border-box',
              }}>
                {/* Class color dot + Name */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%', justifyContent: 'center' }}>
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: def.color,
                    boxShadow: `0 0 4px ${def.color}88`,
                  }} />
                  <span style={{
                    color: THEME.textPrimary,
                    fontSize: 12,
                    fontWeight: 600,
                    fontFamily: "'Segoe UI', sans-serif",
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: 90,
                  }}>
                    {r.name}
                  </span>
                </div>

                {/* D20 */}
                <D20Face
                  value={displayValues[origIdx]}
                  spinning={phase === 'rolling'}
                />

                {/* Modifier line (visible after roll) */}
                <div style={{
                  opacity: phase === 'rolling' ? 0 : 1,
                  transition: 'opacity 0.3s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: 11,
                  color: '#aaa',
                  fontFamily: "'Segoe UI', sans-serif",
                }}>
                  <span style={{ color: isNat20 ? '#ffd700' : (isNat1 ? '#cc3333' : THEME.textPrimary), fontWeight: 600 }}>
                    {r.roll}
                  </span>
                  <span>+</span>
                  <span style={{ color: r.modifier >= 0 ? '#88cc88' : '#cc8888' }}>
                    {r.modifier >= 0 ? r.modifier : r.modifier}
                  </span>
                  <span>=</span>
                  <span style={{
                    color: THEME.gold,
                    fontWeight: 700,
                    fontSize: 13,
                  }}>
                    {r.total}
                  </span>
                </div>

                {/* Turn order number (visible after sort) */}
                <div style={{
                  opacity: phase === 'sorting' || phase === 'done' ? 1 : 0,
                  transition: 'opacity 0.5s',
                  marginTop: 2,
                }}>
                  <span style={{
                    fontSize: 10,
                    color: sortedOrder.indexOf(origIdx) === 0 ? THEME.gold : '#888',
                    fontWeight: sortedOrder.indexOf(origIdx) === 0 ? 700 : 400,
                    fontFamily: "'Segoe UI', sans-serif",
                    letterSpacing: 0.5,
                  }}>
                    {sortedOrder.indexOf(origIdx) === 0 ? '★ FIRST' : `#${sortedOrder.indexOf(origIdx) + 1}`}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Background dimmer */}
      <div style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        zIndex: -1,
        opacity: phase === 'done' ? 0 : 1,
        transition: 'opacity 0.5s',
      }} />
    </div>
  );
}
