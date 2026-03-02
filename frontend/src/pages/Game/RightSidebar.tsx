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

export interface RightSidebarProps {
  gameMode: 'local' | 'online';
  combatLog: CombatLogEntry[];
  playerName: string;
  chatMessages: GameChatMessage[];
  onSendChatMessage: (text: string) => void;
}

export default function RightSidebar({
  gameMode,
  combatLog,
  playerName,
  chatMessages,
  onSendChatMessage,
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
        <CombatLog entries={combatLog} />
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
