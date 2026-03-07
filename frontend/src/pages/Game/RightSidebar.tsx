/**
 * RightSidebar.tsx — Right panel during gameplay.
 *
 * Contains: Turn Order (always visible), Combat Log (scrollable),
 * End Turn button, and (online only) Game Chat.
 * Extracted from Game.tsx for modularity.
 */

import type { CombatLogEntry } from './types';
import { THEME } from './types';
import CombatLog from './CombatLog';
import Collapsible from './Collapsible';
import GameChatPanel from './GameChatPanel';
import type { GameChatMessage } from './useGameChat';
import { TurnOrder } from './HUD';

export interface RightSidebarProps {
  gameMode: 'local' | 'online';
  combatLog: CombatLogEntry[];
  playerName: string;
  chatMessages: GameChatMessage[];
  onSendChatMessage: (text: string) => void;
  players: any[];
  currentPlayerId: string;
  isPlayerTurn: boolean;
  onEndTurn: () => void;
}

export default function RightSidebar({
  gameMode,
  combatLog,
  playerName,
  chatMessages,
  onSendChatMessage,
  players,
  currentPlayerId,
  isPlayerTurn,
  onEndTurn,
}: RightSidebarProps) {
  return (
    <div
      onWheel={(e) => e.stopPropagation()}
      style={{
        position: 'absolute', top: 64, right: 12, zIndex: 20,
        width: 'clamp(260px, 26vw, 370px)',
        display: 'flex', flexDirection: 'column', gap: 8,
        pointerEvents: 'auto',
      }}
    >
      {/* Panel: Turn Order + Combat Log — fixed height matching Player Stats (480px) */}
      <div style={{
        background: THEME.panelBg,
        border: `1px solid ${THEME.panelBorder}`,
        borderRadius: 10,
        boxShadow: THEME.panelShadow,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: 480,
      }}>
        {/* Header */}
        <div style={{
          padding: '6px 10px',
          background: 'rgba(255,255,255,0.03)',
          borderBottom: `1px solid ${THEME.panelBorder}`,
          color: THEME.textSecondary,
          fontSize: 10,
          fontWeight: 700,
          textTransform: 'uppercase' as const,
          letterSpacing: 1.2,
          fontFamily: "'Segoe UI', sans-serif",
        }}>
          Combat Log
        </div>

        {/* TurnOrder: always visible, never scrolls */}
        <div style={{ flexShrink: 0, padding: '6px 8px 2px' }}>
          <TurnOrder players={players} currentPlayerId={currentPlayerId} />
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: THEME.panelBorder, margin: '2px 8px' }} />

        {/* CombatLog: scrollable, fills remaining space */}
        <div style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          scrollbarWidth: 'thin' as any,
          scrollbarColor: `${THEME.panelBorder} transparent`,
        }}>
          <CombatLog entries={combatLog} />
        </div>
      </div>

      {/* End Turn button — below combat log */}
      <button
        onClick={onEndTurn}
        disabled={!isPlayerTurn}
        style={{
          width: '100%',
          padding: '10px 28px',
          background: !isPlayerTurn ? '#444' : `linear-gradient(135deg, ${THEME.gold}, ${THEME.goldLight})`,
          border: 'none',
          borderRadius: 8,
          color: !isPlayerTurn ? '#888' : THEME.bg,
          fontSize: 14,
          fontWeight: 700,
          cursor: !isPlayerTurn ? 'not-allowed' : 'pointer',
          letterSpacing: 0.8,
          boxShadow: !isPlayerTurn ? 'none' : '0 4px 16px rgba(196,163,90,0.3)',
          transition: 'all 0.15s ease',
          opacity: !isPlayerTurn ? 0.6 : 1,
        }}
        onMouseEnter={(e) => {
          if (isPlayerTurn) e.currentTarget.style.transform = 'scale(1.05)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
        }}
      >
        End Turn
      </button>

      {gameMode === 'online' && (
        <Collapsible title="💬 Game Chat" defaultOpen={false}>
          <GameChatPanel
            playerName={playerName}
            messages={chatMessages}
            onSendMessage={onSendChatMessage}
          />
        </Collapsible>
      )}
    </div>
  );
}
