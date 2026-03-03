/**
 * LeftSidebar.tsx — Left panel during gameplay.
 *
 * Contains: Player Stats, Weapons, Self-cast Spells, Area Spells, Turn Order.
 * Extracted from Game.tsx for modularity.
 */

import { useState, useCallback } from 'react';
import type { GamePlayer } from './types';
import { THEME } from './types';
import PanelPlayer from './PanelPlayer';
import WeaponsPanel from './WeaponsPanel';
import Collapsible from './Collapsible';
import { TurnOrder } from './HUD';

/* ── Spell-like object expected from the spell catalog ── */
export interface SpellEntry {
  id: string;
  name: string;
  description: string;
  mpCost: number;
  range?: number;
  target?: string;
  type?: string;
}

export interface LeftSidebarProps {
  isSpectator: boolean;
  humanPlayer: GamePlayer | null;
  isPlayerTurn: boolean;
  aiTurnActive: boolean;
  animBusy: boolean;
  /** All alive + dead players for TurnOrder display */
  players: GamePlayer[];
  currentPlayerId: string | null;
  /** Callbacks */
  onChangeWeapon: (weaponId: string) => void;
  /** Self-cast spells */
  selfSpells: SpellEntry[];
  onSelfSpell: (spellId: string) => void;
  /** Area spells */
  areaSpells: SpellEntry[];
  areaSpellPending: string | null;
  onAreaSpellSelect: (spellId: string) => void;
}

export default function LeftSidebar({
  isSpectator,
  humanPlayer,
  isPlayerTurn,
  aiTurnActive,
  animBusy,
  players,
  currentPlayerId,
  onChangeWeapon,
  selfSpells,
  onSelfSpell,
  areaSpells,
  areaSpellPending,
  onAreaSpellSelect,
}: LeftSidebarProps) {
  /* Accordion: only one panel open at a time (null = all closed). */
  const [activePanel, setActivePanel] = useState<string | null>('stats');
  const toggle = useCallback((id: string) => {
    setActivePanel((prev) => (prev === id ? null : id));
  }, []);

  return (
    <div
      onWheel={(e) => e.stopPropagation()}
      style={{
      position: 'absolute', top: 52, left: 12, zIndex: 20,
      display: 'flex', flexDirection: 'column', gap: 8,
      width: 'clamp(170px, 16vw, 230px)',
      maxHeight: 'calc(100vh - 120px)', overflowY: 'auto',
      scrollbarWidth: 'thin', scrollbarColor: `${THEME.panelBorder} transparent`,
      pointerEvents: 'auto',
    }}>
      {/* Hide player-specific panels for spectators (no humanPlayer) */}
      {!isSpectator && humanPlayer && (
        <>
          <Collapsible title="Player Stats" open={activePanel === 'stats'} onToggle={() => toggle('stats')} maxHeight={300}>
            <PanelPlayer player={humanPlayer} />
          </Collapsible>

          <Collapsible title="Weapons" open={activePanel === 'weapons'} onToggle={() => toggle('weapons')} maxHeight={220}>
            <WeaponsPanel
              player={humanPlayer}
              isPlayerTurn={isPlayerTurn && !aiTurnActive && !animBusy}
              onChangeWeapon={onChangeWeapon}
            />
          </Collapsible>
        </>
      )}

      {!isSpectator && (
      <>
      <div style={{ display: selfSpells.length > 0 ? 'block' : 'none' }}>
        <Collapsible title="Spells" open={activePanel === 'spells'} onToggle={() => toggle('spells')} maxHeight={160}>
          <div style={{ padding: '6px 10px', display: 'flex', flexDirection: 'column', gap: 3 }}>
            {selfSpells.map((s) => (
              <button
                key={s.id}
                onClick={() => onSelfSpell(s.id)}
                title={`${s.description} (${s.mpCost} MP)`}
                style={{
                  padding: '5px 8px', background: 'rgba(100,70,200,0.2)',
                  border: '1px solid rgba(100,70,200,0.4)', borderRadius: 6,
                  color: '#a888ff', fontSize: 11, cursor: 'pointer', textAlign: 'left',
                  display: 'flex', justifyContent: 'space-between', transition: 'background 0.15s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(100,70,200,0.35)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(100,70,200,0.2)')}
              >
                <span>🔮 {s.name}</span>
                <span style={{ fontSize: 9, opacity: 0.7 }}>{s.mpCost} MP</span>
              </button>
            ))}
          </div>
        </Collapsible>
      </div>

      <div style={{ display: areaSpells.length > 0 ? 'block' : 'none' }}>
        <Collapsible title="Area Spells" open={activePanel === 'area'} onToggle={() => toggle('area')} maxHeight={150}>
          <div style={{ padding: '6px 10px', display: 'flex', flexDirection: 'column', gap: 3 }}>
            {areaSpellPending && (
              <div style={{ fontSize: 9, color: '#d4a0ff', padding: '2px 4px', textAlign: 'center', opacity: 0.8 }}>
                Click a purple cell to cast
              </div>
            )}
            {areaSpells.map((s) => (
              <button
                key={s.id}
                onClick={() => onAreaSpellSelect(s.id)}
                title={`${s.description} (${s.mpCost} MP, range ${s.range})`}
                style={{
                  padding: '5px 8px',
                  background: areaSpellPending === s.id ? 'rgba(153,51,255,0.45)' : 'rgba(153,51,255,0.2)',
                  border: `1px solid ${areaSpellPending === s.id ? 'rgba(153,51,255,0.8)' : 'rgba(153,51,255,0.4)'}`,
                  borderRadius: 6,
                  color: '#d4a0ff', fontSize: 11, cursor: 'pointer', textAlign: 'left',
                  display: 'flex', justifyContent: 'space-between', transition: 'background 0.15s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = areaSpellPending === s.id ? 'rgba(153,51,255,0.55)' : 'rgba(153,51,255,0.35)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = areaSpellPending === s.id ? 'rgba(153,51,255,0.45)' : 'rgba(153,51,255,0.2)')}
              >
                <span>💥 {s.name}</span>
                <span style={{ fontSize: 9, opacity: 0.7 }}>{s.mpCost} MP</span>
              </button>
            ))}
          </div>
        </Collapsible>
      </div>
      </>
      )}

      <Collapsible title="Turn Order" open={activePanel === 'turns'} onToggle={() => toggle('turns')} maxHeight={200}>
        <div style={{ padding: 6 }}>
          <TurnOrder players={players} currentPlayerId={currentPlayerId} />
        </div>
      </Collapsible>
    </div>
  );
}
