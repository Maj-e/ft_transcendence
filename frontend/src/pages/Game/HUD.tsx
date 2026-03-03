/**
 * HUD.tsx — Heads-up display: turn banner, action buttons, player list.
 *
 * Renders at the top (turn banner) and bottom (action bar) of the screen
 * during gameplay. Shows whose turn it is and provides End Turn / mode buttons.
 */

import type { GamePlayer } from './types';
import { THEME } from './types';
import { CLASS_DEFS } from './gameData';

/* ──────────────────────────────────────────────
 * Turn Banner (top of screen)
 * ────────────────────────────────────────────── */

interface TurnBannerProps {
  currentPlayer: GamePlayer | null;
  turnNumber: number;
  isPlayerTurn: boolean;
  isGameOver: boolean;
  winner: GamePlayer | null;
  humanPlayerId?: string | null;
  isSpectator?: boolean;
  /** Winning team name (teams mode) */
  winningTeam?: string | null;
  /** Local player's teamId (teams mode) */
  myTeamId?: string | null;
}

export function TurnBanner({ currentPlayer, turnNumber, isPlayerTurn, isGameOver, winner, humanPlayerId, isSpectator, winningTeam, myTeamId }: TurnBannerProps) {
  let text = '';
  let color: string = THEME.textPrimary;

  if (isGameOver) {
    /* Team victory */
    if (winningTeam) {
      const teamColor = THEME.teamColors[winningTeam] ?? THEME.gold;
      const teamName = `${winningTeam.charAt(0).toUpperCase()}${winningTeam.slice(1)} team`;
      if (isSpectator) {
        text = `🏁 ${teamName} wins!`;
        color = teamColor;
      } else if (myTeamId === winningTeam) {
        text = `🏆 Victory! — ${teamName} wins!`;
        color = teamColor;
      } else {
        text = `💀 Defeat — ${teamName} wins!`;
        color = THEME.hpRed;
      }
    } else if (isSpectator) {
      text = winner ? `🏁 ${winner.name} wins!` : '🏁 Game Over';
      color = THEME.textSecondary;
    } else {
      // In multiplayer, check if the winner is specifically our player
      const isOurVictory = winner && (
        humanPlayerId != null
          ? winner.id === humanPlayerId
          : !winner.isAI
      );
      if (isOurVictory) {
        text = '🏆 Victory!';
        color = THEME.gold;
      } else {
        text = winner ? `💀 Defeat — ${winner.name} wins!` : '💀 Defeat...';
        color = THEME.hpRed;
      }
    }
  } else if (currentPlayer) {
    text = isPlayerTurn
      ? `Turn ${turnNumber} — Your Turn (${currentPlayer.name})`
      : `Turn ${turnNumber} — ${currentPlayer.name}'s Turn`;
    color = isPlayerTurn ? THEME.gold : '#ff8888';
  }

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      textAlign: 'center',
      padding: '10px 0',
      background: 'linear-gradient(180deg, rgba(26,15,10,0.9) 0%, transparent 100%)',
      pointerEvents: 'none',
      zIndex: 20,
    }}>
      <div style={{
        color,
        fontSize: 18,
        fontWeight: 700,
        letterSpacing: 1.5,
        textShadow: '0 2px 8px rgba(0,0,0,0.8)',
        fontFamily: "'Segoe UI', sans-serif",
      }}>
        {text}
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────
 * Action Bar (bottom of screen)
 * ────────────────────────────────────────────── */

interface ActionBarProps {
  isPlayerTurn: boolean;
  isGameOver: boolean;
  onEndTurn: () => void;
  onRestart: () => void;
  onBackToMenu?: () => void;
  selectedPlayerId: string | null;
  humanPlayer: GamePlayer | null;
}

export function ActionBar({
  isPlayerTurn,
  isGameOver,
  onEndTurn,
  onRestart,
  onBackToMenu,
  humanPlayer,
}: ActionBarProps) {
  return (
    <div style={{
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 12,
      padding: '14px 0',
      background: 'linear-gradient(0deg, rgba(26,15,10,0.9) 0%, transparent 100%)',
      zIndex: 20,
    }}>
      {isGameOver ? (
        <>
          <HUDButton label="New Game" onClick={onRestart} color={THEME.gold} />
          {onBackToMenu && (
            <HUDButton label="Back to Menu" onClick={onBackToMenu} color="#888" />
          )}
        </>
      ) : (
        <>
          {/* Turn status display */}
          {humanPlayer && (
            <div style={{
              display: 'flex',
              gap: 6,
              alignItems: 'center',
              marginRight: 8,
              fontFamily: "'Segoe UI', sans-serif",
              color: THEME.textSecondary,
              fontSize: 11,
            }}>
              <span style={{
                padding: '2px 8px',
                borderRadius: 4,
                background: !humanPlayer.hasMoved ? 'rgba(90,196,120,0.2)' : 'rgba(100,100,100,0.2)',
                border: `1px solid ${!humanPlayer.hasMoved ? '#5ac478' : '#555'}`,
                color: !humanPlayer.hasMoved ? '#7ed89a' : '#777',
                fontWeight: 600,
              }}>
                Move {humanPlayer.hasMoved ? '✓' : '○'}
              </span>
              <span style={{
                padding: '2px 8px',
                borderRadius: 4,
                background: !humanPlayer.hasCommitted ? 'rgba(196,90,90,0.2)' : 'rgba(100,100,100,0.2)',
                border: `1px solid ${!humanPlayer.hasCommitted ? '#c45a5a' : '#555'}`,
                color: !humanPlayer.hasCommitted ? '#d88a7e' : '#777',
                fontWeight: 600,
              }}>
                Action {humanPlayer.hasCommitted ? '✓' : '○'}
              </span>
            </div>
          )}

          {/* Hint text */}
          {isPlayerTurn && humanPlayer && !humanPlayer.hasCommitted && (
            <span style={{
              color: THEME.textSecondary,
              fontSize: 11,
              marginRight: 8,
              fontStyle: 'italic',
            }}>
              {humanPlayer.hasMoved
                ? 'Click enemy to attack · Switch weapon (free)'
                : 'Move first (green cells) · Then attack'}
            </span>
          )}
          {isPlayerTurn && humanPlayer && humanPlayer.hasCommitted && (
            <span style={{
              color: THEME.hpYellow,
              fontSize: 11,
              marginRight: 8,
              fontStyle: 'italic',
            }}>
              Turn complete — end your turn
            </span>
          )}

          <HUDButton
            label="End Turn"
            onClick={onEndTurn}
            color={THEME.gold}
            disabled={!isPlayerTurn}
          />
        </>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────
 * Button helper
 * ────────────────────────────────────────────── */

function HUDButton({
  label,
  onClick,
  color = THEME.gold,
  disabled = false,
}: {
  label: string;
  onClick: () => void;
  color?: string;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: '10px 28px',
        background: disabled ? '#444' : `linear-gradient(135deg, ${color}, ${THEME.goldLight})`,
        border: 'none',
        borderRadius: 8,
        color: disabled ? '#888' : THEME.bg,
        fontSize: 14,
        fontWeight: 700,
        cursor: disabled ? 'not-allowed' : 'pointer',
        letterSpacing: 0.8,
        boxShadow: disabled ? 'none' : `0 4px 16px rgba(196,163,90,0.3)`,
        transition: 'all 0.15s ease',
        opacity: disabled ? 0.6 : 1,
      }}
      onMouseEnter={(e) => {
        if (!disabled) e.currentTarget.style.transform = 'scale(1.05)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
      }}
    >
      {label}
    </button>
  );
}

/* ──────────────────────────────────────────────
 * Player list (turn order sidebar, optional)
 * ────────────────────────────────────────────── */

interface TurnOrderProps {
  players: GamePlayer[];
  currentPlayerId: string | null;
}

export function TurnOrder({ players, currentPlayerId }: TurnOrderProps) {
  const alive = players.filter((p) => p.alive);

  /* Always show a flat list in actual turn order.
   * If teams mode, dots use team color instead of class color. */
  return (
    <div style={{
      fontFamily: "'Segoe UI', sans-serif",
    }}>
      {alive.map((p) => (
        <TurnOrderRow key={p.id} player={p} isCurrent={p.id === currentPlayerId} />
      ))}
    </div>
  );
}

function TurnOrderRow({ player: p, isCurrent }: { player: GamePlayer; isCurrent: boolean }) {
  const def = CLASS_DEFS[p.classType];
  const hpPct = p.currentHP / p.maxHP;
  const teamColor = p.teamId ? THEME.teamColors[p.teamId] ?? undefined : undefined;
  /* Dot color: team color in teams mode, class color otherwise */
  const dotColor = teamColor ?? def.color;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '4px 6px',
        borderRadius: 6,
        background: isCurrent ? 'rgba(196,163,90,0.12)' : 'transparent',
        borderTop: isCurrent ? `1px solid ${THEME.gold}44` : '1px solid transparent',
        borderRight: isCurrent ? `1px solid ${THEME.gold}44` : '1px solid transparent',
        borderBottom: isCurrent ? `1px solid ${THEME.gold}44` : '1px solid transparent',
        borderLeft: teamColor ? `3px solid ${teamColor}` : (isCurrent ? `1px solid ${THEME.gold}44` : '1px solid transparent'),
        marginBottom: 2,
      }}
    >
      {/* Team/Class dot */}
      <div style={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        background: dotColor,
        flexShrink: 0,
      }} />

      {/* Name */}
      <span style={{
        flex: 1,
        fontSize: 11,
        color: p.isAI ? '#cc8888' : THEME.textPrimary,
        fontWeight: isCurrent ? 700 : 400,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}>
        {p.name}
      </span>

      {/* Mini HP */}
      <div style={{ width: 30, height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{
          width: `${hpPct * 100}%`,
          height: '100%',
          background: hpPct > 0.5 ? THEME.hpGreen : hpPct > 0.25 ? THEME.hpYellow : THEME.hpRed,
          borderRadius: 2,
        }} />
      </div>
    </div>
  );
}
