/**
 * RightSidebar.tsx — Right panel during gameplay.
 *
 * Contains: Combat Log and (online only) Game Chat.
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
}

export default function RightSidebar({
  gameMode,
  combatLog,
  playerName,
  chatMessages,
  onSendChatMessage,
  players,
  currentPlayerId,
}: RightSidebarProps) {
  return (
    <div
      onWheel={(e) => e.stopPropagation()}
      style={{
      position: 'absolute', top: 52, right: 12, zIndex: 20,
      width: 'clamp(170px, 16vw, 230px)',
      display: 'flex', flexDirection: 'column', gap: 8,
      maxHeight: 'calc(100vh - 120px)', overflowY: 'auto',
      scrollbarWidth: 'thin', scrollbarColor: `${THEME.panelBorder} transparent`,
      pointerEvents: 'auto',
    }}>

      <Collapsible title="Combat Log" defaultOpen>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, height: 260, maxHeight: 320 }}>
          {/* TurnOrder: fixe en haut */}
          <div style={{ flexShrink: 0 }}>
            <TurnOrder players={players} currentPlayerId={currentPlayerId} />
          </div>
          {/* CombatLog: scrollable, occupe tout l'espace restant */}
          <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
            <CombatLog entries={combatLog} />
          </div>
        </div>
      </Collapsible>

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
