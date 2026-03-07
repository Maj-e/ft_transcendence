import { useState } from 'react';
import CombatLog from './CombatLog';
import { TurnOrder } from './HUD';
import type { CombatLogEntry, GamePlayer } from './types';
import { THEME } from './types';

interface GamePanelsProps {
  combatLog: CombatLogEntry[];
  players: GamePlayer[];
  currentPlayerId: string | null;
}

export default function GamePanels({ combatLog, players, currentPlayerId }: GamePanelsProps) {
  const [activePanel, setActivePanel] = useState<'combat' | 'turns'>('combat');

  return (
    <div style={{
      background: 'rgba(26,15,10,0.92)',
      borderRadius: 10,
      border: `1px solid ${THEME.panelBorder}`,
      padding: 8,
      minHeight: 220,
      width: '100%',
      boxSizing: 'border-box',
      fontFamily: "'Segoe UI', sans-serif",
    }}>
      {/* Vignettes */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
        <button
          onClick={() => setActivePanel('combat')}
          style={{
            padding: '6px 18px',
            borderRadius: 6,
            border: activePanel === 'combat' ? `2px solid ${THEME.gold}` : `1px solid ${THEME.panelBorder}`,
            background: activePanel === 'combat' ? 'rgba(196,163,90,0.18)' : 'transparent',
            color: activePanel === 'combat' ? THEME.gold : THEME.textPrimary,
            fontWeight: activePanel === 'combat' ? 700 : 500,
            cursor: 'pointer',
            fontSize: 12,
            transition: 'all 0.15s',
          }}
        >
          Combat Log
        </button>
        <button
          onClick={() => setActivePanel('turns')}
          style={{
            padding: '6px 18px',
            borderRadius: 6,
            border: activePanel === 'turns' ? `2px solid ${THEME.gold}` : `1px solid ${THEME.panelBorder}`,
            background: activePanel === 'turns' ? 'rgba(196,163,90,0.18)' : 'transparent',
            color: activePanel === 'turns' ? THEME.gold : THEME.textPrimary,
            fontWeight: activePanel === 'turns' ? 700 : 500,
            cursor: 'pointer',
            fontSize: 12,
            transition: 'all 0.15s',
          }}
        >
          Turn Order
        </button>
      </div>
      {/* Panels */}
      <div style={{ minHeight: 180 }}>
        {activePanel === 'combat' ? (
          <CombatLog entries={combatLog} />
        ) : (
          <TurnOrder players={players} currentPlayerId={currentPlayerId} />
        )}
      </div>
    </div>
  );
}
