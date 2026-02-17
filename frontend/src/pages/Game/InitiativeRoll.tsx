/**
 * InitiativeRoll.tsx — Animated initiative roll overlay.
 *
 * Shows a row of cards, one per player. Each card displays the player name
 * and a fast-scrolling number (1-20) that stops at a random value.
 * After all stop, cards reorder by total and turn order is shown briefly,
 * then onComplete is called to dismiss the overlay.
 */

import { useState, useEffect, useRef } from 'react';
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
const SPIN_INTERVAL = 45;      // ms between number changes during spin
const MIN_SPIN_MS = 1200;      // minimum spin time per card
const STAGGER_MS = 400;        // stagger stop between cards
const SORT_PAUSE = 900;        // pause before reorder animation
const SHOW_ORDER_MS = 2000;    // show final order before closing

/* ── Spinning Number Component ── */
function SpinningNumber({
  finalValue,
  stopAtMs,
  isStopped,
}: {
  finalValue: number;
  stopAtMs: number;
  isStopped: boolean;
}) {
  const [display, setDisplay] = useState(Math.floor(Math.random() * 20) + 1);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stoppedRef = useRef(false);

  useEffect(() => {
    if (stoppedRef.current) return;
    intervalRef.current = setInterval(() => {
      setDisplay(Math.floor(Math.random() * 20) + 1);
    }, SPIN_INTERVAL);

    const stopTimer = setTimeout(() => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      stoppedRef.current = true;
      setDisplay(finalValue);
    }, stopAtMs);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      clearTimeout(stopTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isNat20 = isStopped && finalValue === 20;
  const isNat1 = isStopped && finalValue === 1;

  return (
    <div style={{
      width: 52,
      height: 52,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 8,
      border: `2px solid ${isStopped ? (isNat20 ? '#ffd700' : isNat1 ? '#cc3333' : '#8a7a5a') : '#c4a35a'}`,
      background: isStopped
        ? (isNat20 ? 'rgba(255,215,0,0.1)' : isNat1 ? 'rgba(200,50,50,0.1)' : 'rgba(40,30,20,0.6)')
        : 'rgba(40,30,20,0.8)',
      boxShadow: !isStopped
        ? '0 0 12px rgba(196,163,90,0.4)'
        : (isNat20 ? '0 0 16px rgba(255,215,0,0.4)' : 'none'),
      transition: 'all 0.3s ease',
    }}>
      <span style={{
        fontSize: isStopped ? 24 : 20,
        fontWeight: 800,
        color: isNat20 ? '#ffd700' : (isNat1 ? '#cc3333' : (isStopped ? THEME.textPrimary : '#c4a35a')),
        fontFamily: "'Georgia', serif",
        textShadow: !isStopped
          ? '0 0 8px rgba(196,163,90,0.8)'
          : (isNat20 ? '0 0 10px rgba(255,215,0,0.5)' : '0 1px 3px rgba(0,0,0,0.6)'),
        transition: 'font-size 0.2s',
        fontVariantNumeric: 'tabular-nums',
        minWidth: 28,
        textAlign: 'center',
      }}>
        {display}
      </span>
    </div>
  );
}

/* ── Main Component ── */

export default function InitiativeRoll({ rolls, onComplete }: InitiativeRollProps) {
  const [phase, setPhase] = useState<'spinning' | 'revealed' | 'sorting' | 'done'>('spinning');
  const [stoppedCards, setStoppedCards] = useState<boolean[]>(rolls.map(() => false));
  const [sortedOrder, setSortedOrder] = useState<number[]>(rolls.map((_, i) => i));
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Each card stops at a staggered time
  const stopTimes = useRef(rolls.map((_, i) => MIN_SPIN_MS + i * STAGGER_MS));
  const allStopTime = stopTimes.current[stopTimes.current.length - 1] ?? MIN_SPIN_MS;

  useEffect(() => {
    if (completedRef.current) return;

    // Mark each card as stopped at its time
    const stopTimers = rolls.map((_, i) => {
      return setTimeout(() => {
        setStoppedCards(prev => {
          const next = [...prev];
          next[i] = true;
          return next;
        });
      }, stopTimes.current[i]);
    });

    // All cards stopped => reveal phase
    const revealTimer = setTimeout(() => {
      setPhase('revealed');
    }, allStopTime + 200);

    // Sort phase
    const sortTimer = setTimeout(() => {
      const sorted = rolls
        .map((r, i) => ({ total: r.total, origIdx: i }))
        .sort((a, b) => b.total - a.total)
        .map(r => r.origIdx);
      setSortedOrder(sorted);
      setPhase('sorting');
    }, allStopTime + 200 + SORT_PAUSE);

    // Done — call onComplete to dismiss
    const doneTimer = setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        setPhase('done');
        onCompleteRef.current();
      }
    }, allStopTime + 200 + SORT_PAUSE + SHOW_ORDER_MS);

    return () => {
      stopTimers.forEach(t => clearTimeout(t));
      clearTimeout(revealTimer);
      clearTimeout(sortTimer);
      clearTimeout(doneTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Card dimensions
  const cardWidth = 140;
  const gap = 14;
  const totalWidth = rolls.length * cardWidth + (rolls.length - 1) * gap;

  // Fade out on done
  const fading = phase === 'done';

  return (
    <div style={{
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      pointerEvents: 'none',
      width: '100%',
      maxWidth: '95vw',
      opacity: fading ? 0 : 1,
      transition: 'opacity 0.5s ease',
    }}>
      {/* Title */}
      <div style={{
        color: THEME.gold,
        fontSize: 22,
        fontWeight: 700,
        letterSpacing: 3,
        textTransform: 'uppercase',
        textShadow: '0 2px 12px rgba(0,0,0,0.9)',
        fontFamily: "'Georgia', serif",
        marginBottom: 18,
      }}>
        ⚔ Initiative Roll ⚔
      </div>

      {/* Cards container */}
      <div style={{
        position: 'relative',
        width: totalWidth,
        maxWidth: '95vw',
        height: 200,
        display: 'flex',
        justifyContent: 'center',
      }}>
        {rolls.map((r, origIdx) => {
          const sortedPosition = phase === 'sorting' || phase === 'done'
            ? sortedOrder.indexOf(origIdx)
            : origIdx;

          const x = sortedPosition * (cardWidth + gap);
          const def = CLASS_DEFS[r.classType] ?? CLASS_DEFS.fighter;
          const isStopped = stoppedCards[origIdx];
          const isNat20 = isStopped && r.roll === 20;

          return (
            <div
              key={r.id ?? origIdx}
              style={{
                position: 'absolute',
                left: x,
                top: 0,
                width: cardWidth,
                transition: phase === 'sorting'
                  ? 'left 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)'
                  : 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <div style={{
                background: 'linear-gradient(180deg, rgba(45,35,22,0.95) 0%, rgba(28,20,14,0.95) 100%)',
                border: `2px solid ${isNat20 ? '#ffd700' : def.color}55`,
                borderRadius: 12,
                padding: '12px 10px 14px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                boxShadow: isNat20
                  ? '0 0 20px rgba(255,215,0,0.3), 0 4px 24px rgba(0,0,0,0.7)'
                  : '0 4px 24px rgba(0,0,0,0.7)',
                backdropFilter: 'blur(10px)',
                width: '100%',
                boxSizing: 'border-box',
              }}>
                {/* Class color dot + Name */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  width: '100%',
                  justifyContent: 'center',
                }}>
                  <div style={{
                    width: 9, height: 9, borderRadius: '50%',
                    background: def.color,
                    boxShadow: `0 0 6px ${def.color}88`,
                    flexShrink: 0,
                  }} />
                  <span style={{
                    color: THEME.textPrimary,
                    fontSize: 13,
                    fontWeight: 600,
                    fontFamily: "'Segoe UI', sans-serif",
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: 100,
                  }}>
                    {r.name || 'Player'}
                  </span>
                </div>

                {/* Spinning / stopped number */}
                <SpinningNumber
                  finalValue={r.roll}
                  stopAtMs={stopTimes.current[origIdx]}
                  isStopped={isStopped}
                />

                {/* Modifier line — visible once stopped */}
                <div style={{
                  opacity: isStopped ? 1 : 0,
                  transition: 'opacity 0.3s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: 11,
                  color: '#999',
                  fontFamily: "'Segoe UI', sans-serif",
                }}>
                  <span style={{
                    color: r.roll === 20 ? '#ffd700' : (r.roll === 1 ? '#cc3333' : THEME.textPrimary),
                    fontWeight: 600,
                  }}>
                    {r.roll}
                  </span>
                  <span>+</span>
                  <span style={{ color: r.modifier >= 0 ? '#88cc88' : '#cc8888' }}>
                    {r.modifier}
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

                {/* Turn order — visible after sorting */}
                <div style={{
                  opacity: phase === 'sorting' || phase === 'done' ? 1 : 0,
                  transition: 'opacity 0.5s',
                  marginTop: 2,
                }}>
                  <span style={{
                    fontSize: 11,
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
    </div>
  );
}
