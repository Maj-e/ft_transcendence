import React from 'react';
import PanelPlayer from './PanelPlayer';
import WeaponsPanel from './WeaponsPanel';
import type { GamePlayer } from './types';
import type { TalentEntry } from './LeftSidebar';

interface BottomPanelProps {
  humanPlayer: GamePlayer | null;
  isPlayerTurn: boolean;
  onChangeWeapon: (weaponId: string) => void;
  allAbilities: TalentEntry[];
  onAbilityClick: (talentId: string) => void;
  onMove: () => void;
  onAction: () => void;
  onEndTurn: () => void;
}

export default function BottomPanel({
  humanPlayer,
  isPlayerTurn,
  onChangeWeapon,
  allAbilities,
  onAbilityClick,
  onMove,
  onAction,
  onEndTurn,
}: BottomPanelProps) {
  return (
    <div style={{
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'stretch',
      justifyContent: 'space-between',
      padding: '12px 18px',
      background: 'linear-gradient(0deg, rgba(26,15,10,0.95) 0%, transparent 100%)',
      zIndex: 30,
      gap: 18,
    }}>
      {/* Player Stats à gauche */}
      <div style={{ minWidth: 160, maxWidth: 220, flex: '0 0 180px' }}>
        <PanelPlayer player={humanPlayer} />
      </div>
      {/* Weapons au centre-gauche */}
      <div style={{ minWidth: 120, maxWidth: 180, flex: '0 0 140px' }}>
        <WeaponsPanel player={humanPlayer} isPlayerTurn={isPlayerTurn} onChangeWeapon={onChangeWeapon} />
      </div>
      {/* Abilities au centre */}
      <div style={{ minWidth: 120, maxWidth: 180, flex: '0 0 140px', display: 'flex', flexDirection: 'column', gap: 4, justifyContent: 'center' }}>
        <div style={{ fontWeight: 600, color: '#e8b854', fontSize: 12, marginBottom: 4 }}>Abilities</div>
        {allAbilities.map((t) => (
          <button
            key={t.id}
            onClick={() => onAbilityClick(t.id)}
            style={{
              padding: '5px 8px',
              background: 'rgba(200,140,40,0.2)',
              border: '1px solid rgba(200,140,40,0.4)',
              borderRadius: 6,
              color: '#e8b854',
              fontSize: 11,
              cursor: 'pointer',
              marginBottom: 2,
            }}
          >
            {t.name}
          </button>
        ))}
      </div>
      {/* Actions à droite */}
      <div style={{ minWidth: 90, maxWidth: 120, flex: '0 0 100px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center', gap: 8 }}>
        <button style={{ padding: '8px 0', width: '100%', borderRadius: 6, background: '#5ac478', color: '#fff', fontWeight: 700, border: 'none', marginBottom: 4 }} onClick={onMove}>Move</button>
        <button style={{ padding: '8px 0', width: '100%', borderRadius: 6, background: '#c45a5a', color: '#fff', fontWeight: 700, border: 'none', marginBottom: 4 }} onClick={onAction}>Action</button>
        <button style={{ padding: '8px 0', width: '100%', borderRadius: 6, background: '#e8b854', color: '#222', fontWeight: 700, border: 'none' }} onClick={onEndTurn}>End Turn</button>
      </div>
    </div>
  );
}
