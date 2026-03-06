/**
 * GameOverlays.tsx — Floating HUD overlays rendered on top of the 3-D scene.
 *
 * Contains: Initiative overlay, Countdown timer, AI-thinking banner,
 * Select-character hint, Abandon button, Camera-recenter button,
 * Action panel (attack options).
 *
 * Extracted from Game.tsx for modularity.
 */

import type { GamePlayer } from './types';
import { THEME } from './types';
import ActionPanel from './ActionPanel';
import InitiativeRoll from './InitiativeRoll';
import type { InitiativeRollData } from './InitiativeRoll';
import { playSoundClick } from './useSound';

/* ── Attack option shape (mirrors the one computed in Game.tsx) ── */
export interface AttackOption {
  label: string;
  skill: 'melee' | 'ranged' | 'magic';
  bonus: number;
  description: string;
  spellId?: string;
}

export interface GameOverlaysProps {
    actionBarProps?: { render: () => JSX.Element };
    bottomPanelProps?: { render: () => JSX.Element };
    combatLogProps?: { render: () => JSX.Element };
    chatPanelProps?: { render: () => JSX.Element };
  showInitiative: boolean;
  initiativeFading: boolean;
  initiativeRolls: InitiativeRollData[];
  onInitiativeComplete: () => void;
  isGameOver: boolean;
  countdown: number | null;
  gameMode: 'local' | 'online';
  onBackToMenu: () => void;
  onRecenterCamera: () => void;
  aiTurnActive: boolean;
  isPlayerTurn: boolean;
  selectedPlayerId: string | null;
  animBusy: boolean;
  actionTarget: GamePlayer | null;
  attackOptions: AttackOption[];
  onAttack: (skill: 'melee' | 'ranged' | 'magic', spellId?: string) => void;
  onCloseActionPanel: () => void;
  humanPlayer: GamePlayer | null;
  abilityToast?: { msg: string; key: number } | null;
}

export default function GameOverlays({
  showInitiative,
  initiativeFading,
  initiativeRolls,
  onInitiativeComplete,
  isGameOver,
  countdown,
  gameMode,
  onBackToMenu,
  onRecenterCamera,
  aiTurnActive,
  isPlayerTurn,
  selectedPlayerId,
  animBusy,
  actionTarget,
  attackOptions,
  onAttack,
  onCloseActionPanel,
  humanPlayer,
  abilityToast,
  actionBarProps,
  bottomPanelProps,
  combatLogProps,
  chatPanelProps,
}: GameOverlaysProps) {
  return (
    <>
      {/* Initiative roll overlay */}
      {showInitiative && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 100,
          background: 'rgba(5,4,3,0.75)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: initiativeFading ? 0 : 1,
          transition: 'opacity 0.5s ease',
          pointerEvents: initiativeFading ? 'none' : 'auto',
        }}>
          <InitiativeRoll rolls={initiativeRolls} onComplete={onInitiativeComplete} />
        </div>
      )}

      {/* Post-game countdown overlay (online only) */}
      {isGameOver && countdown !== null && gameMode === 'online' && (
        <div style={{
          position: 'absolute',
          top: 60,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 25,
          background: 'rgba(0,0,0,0.75)',
          border: `1px solid ${THEME.panelBorder}`,
          borderRadius: 12,
          padding: '12px 28px',
          textAlign: 'center',
          fontFamily: "'Segoe UI', sans-serif",
        }}>
          <div style={{ color: THEME.textSecondary, fontSize: 11, marginBottom: 4 }}>
            Returning to menu in
          </div>
          <div style={{
            color: countdown <= 5 ? THEME.hpRed : THEME.gold,
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: 2,
          }}>
            {countdown}
          </div>
        </div>
      )}

      {/* Abandon button */}
      {!showInitiative && (
        <button
          onClick={() => { playSoundClick(); onBackToMenu(); }}
          title="Abandon battle"
          style={{
            position: 'absolute', top: 12, left: 12, zIndex: 30,
            background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(180,60,60,0.4)',
            borderRadius: 8, color: '#e0b0b0', fontSize: 13, fontWeight: 600,
            cursor: 'pointer', padding: '6px 14px',
            display: 'flex', alignItems: 'center', gap: 6, transition: 'background 0.15s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(180,60,60,0.35)'; e.currentTarget.style.color = '#ffcccc'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(0,0,0,0.5)'; e.currentTarget.style.color = '#e0b0b0'; }}
        >
          ← Abandon
        </button>
      )}

      {/* Camera recenter — placed left of the global chat button (bottom-right) */}
      <button
        onClick={() => { playSoundClick(); onRecenterCamera(); }} title="Recenter camera"
        style={{
          position: 'fixed', bottom: 22, right: 90, zIndex: 30,
          width: 40, height: 40, borderRadius: '50%',
          border: `1px solid ${THEME.panelBorder}`, background: THEME.panelBg,
          color: THEME.gold, fontSize: 20, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.5)', transition: 'background 0.15s, transform 0.15s',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(196,163,90,0.2)'; e.currentTarget.style.transform = 'scale(1.1)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = THEME.panelBg; e.currentTarget.style.transform = 'scale(1)'; }}
      >
        ⌖
      </button>

      {/* Action panel with attack options */}
      {actionTarget && (
        <ActionPanel
          target={actionTarget}
          canAttack={attackOptions.length > 0}
          onAttack={() => { if (attackOptions.length > 0) onAttack(attackOptions[0].skill); }}
          onClose={onCloseActionPanel}
          screenPos={null}
          attackOptions={attackOptions}
          onAttackWithSkill={onAttack}
          humanPlayer={humanPlayer}
        />
      )}

      {/* AI turn overlay */}
      {aiTurnActive && (
        <div style={{
          position: 'absolute', bottom: 60, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(30,20,10,0.85)', border: `1px solid ${THEME.panelBorder}`,
          borderRadius: 8, padding: '8px 20px', color: '#ff8888', fontSize: 13,
          fontWeight: 600, zIndex: 25, letterSpacing: 0.5,
        }}>
          Enemy is thinking...
        </div>
      )}

      {/* Select hint */}
      {isPlayerTurn && !selectedPlayerId && !aiTurnActive && !animBusy && (
        <div style={{
          position: 'absolute', bottom: 80, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(30,20,10,0.85)', border: `1px solid ${THEME.panelBorder}`,
          borderRadius: 8, padding: '8px 20px', color: THEME.gold, fontSize: 13,
          fontWeight: 600, zIndex: 25, letterSpacing: 0.5, animation: 'pulse 2s infinite',
        }}>
          Click your character to select — Move first, then attack
        </div>
      )}
      {/* Ability activation toast */}
      {abilityToast && (
        <div
          key={abilityToast.key}
          style={{
            position: 'absolute',
            top: '15%',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(20,20,40,0.92)',
            border: '2px solid rgba(220,180,40,0.7)',
            borderRadius: 10,
            padding: '10px 28px',
            color: '#ffe88a',
            fontSize: 18,
            fontWeight: 700,
            zIndex: 100,
            pointerEvents: 'none',
            textShadow: '0 0 8px rgba(220,180,40,0.6)',
            animation: 'fadeInUp 0.3s ease-out',
          }}
        >
          {abilityToast.msg}
        </div>
      )}

      {/* ActionBar overlay */}
      {actionBarProps && (
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full flex justify-center z-40">
          {actionBarProps.render()}
        </div>
      )}

      {/* BottomPanel overlay */}
      {bottomPanelProps && (
        <div className="absolute bottom-0 left-0 w-full flex justify-center z-30">
          {bottomPanelProps.render()}
        </div>
      )}

      {/* CombatLog overlay */}
      {combatLogProps && (
        <div className="absolute top-52 right-12 z-20">
          {combatLogProps.render()}
        </div>
      )}

      {/* ChatPanel overlay */}
      {chatPanelProps && (
        <div className="absolute top-52 right-12 z-20">
          {chatPanelProps.render()}
        </div>
      )}
    </>
  );
}
