/**
 * LeftSidebar.tsx — Left panel during gameplay.
 *
 * Contains: Player Stats, Weapons, Spells (merged), Abilities (merged), Turn Order.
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

/* ── Talent / Ability entry ── */
export interface TalentEntry {
  id: string;
  name: string;
  description: string;
  target?: string;
  range?: number;
  cooldown?: number;
  cost?: number;
}

export interface LeftSidebarProps {
  isSpectator: boolean;
  humanPlayer: GamePlayer | null;
  isPlayerTurn: boolean;
  aiTurnActive: boolean;
  animBusy: boolean;
  players: GamePlayer[];
  currentPlayerId: string | null;
  onChangeWeapon: (weaponId: string) => void;
  /** ALL spells (self + area merged) */
  allSpells: SpellEntry[];
  onSpellClick: (spellId: string) => void;
  areaSpellPending: string | null;
  /** ALL abilities (self + area merged) */
  allAbilities: TalentEntry[];
  onAbilityClick: (talentId: string) => void;
  areaTalentPending: string | null;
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
  allSpells,
  onSpellClick,
  areaSpellPending,
  allAbilities,
  onAbilityClick,
  areaTalentPending,
}: LeftSidebarProps) {
  const [activePanel, setActivePanel] = useState<string | null>('stats');
  const toggle = useCallback((id: string) => {
    setActivePanel((prev) => (prev === id ? null : id));
  }, []);

  const hasSpells = allSpells.length > 0;
  const hasAbilities = allAbilities.length > 0;
  const canAct = isPlayerTurn && !aiTurnActive && !animBusy;

  return (
    <div
      onWheel={(e) => e.stopPropagation()}
      style={{
        position: 'absolute', top: 52, left: 12, zIndex: 20,
        width: 'auto',
        maxWidth: 'calc(100vw - 300px)',
        minHeight: 180,
        pointerEvents: 'auto',
      }}>
      <div style={{ display: 'flex', flexDirection: 'row', gap: 12, width: '100%' }}>
      {/* Player Stats & Weapons — hidden for spectators */}
      {/* Affichage côte à côte des panels */}
      {!isSpectator && humanPlayer && (
        <>
          <div style={{ flex: 1, minWidth: 140, maxWidth: 220, overflowY: 'auto', maxHeight: 340 }}>
            <Collapsible title="Player Stats" open={activePanel === 'stats'} onToggle={() => toggle('stats')} maxHeight={300}>
              <PanelPlayer player={humanPlayer} />
            </Collapsible>
          </div>
          <div style={{ flex: 1, minWidth: 120, maxWidth: 180, overflowY: 'auto', maxHeight: 340 }}>
            <Collapsible title="Weapons" open={activePanel === 'weapons'} onToggle={() => toggle('weapons')} maxHeight={220}>
              <WeaponsPanel
                player={humanPlayer}
                isPlayerTurn={isPlayerTurn && !aiTurnActive && !animBusy}
                onChangeWeapon={onChangeWeapon}
              />
            </Collapsible>
          </div>
          {hasSpells && (
            <div style={{ flex: 1, minWidth: 120, maxWidth: 180, overflowY: 'auto', maxHeight: 340 }}>
              <Collapsible title="Spells" open={activePanel === 'spells'} onToggle={() => toggle('spells')} maxHeight={260}>
                <div style={{ padding: '6px 10px', display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {(areaSpellPending) && (
                    <div style={{ fontSize: 9, color: '#d4a0ff', padding: '2px 4px', textAlign: 'center', opacity: 0.8 }}>
                      Click a purple cell to cast
                    </div>
                  )}
                  {allSpells.map((s) => {
                    const isArea = s.target === 'enemy_area' || s.target === 'area';
                    const isPending = areaSpellPending === s.id;
                    const cd = humanPlayer ? (humanPlayer.cooldowns[s.id] ?? 0) : 0;
                    const noMP = humanPlayer ? humanPlayer.magicPoints < s.mpCost : true;
                    const blocked = cd > 0 || noMP;
                    const disabled = !canAct || blocked;
                    const reason = !canAct ? 'not your turn' : cd > 0 ? `cooldown ${cd}` : noMP ? 'not enough MP' : '';
                    return (
                      <button
                        key={s.id}
                        disabled={disabled}
                        onClick={() => !disabled && onSpellClick(s.id)}
                        title={`${s.description} (${s.mpCost} MP${isArea ? `, range ${s.range ?? '?'}` : ''})${reason ? ` — ${reason}` : ''}`}
                        style={{
                          padding: '5px 8px',
                          background: isPending ? 'rgba(153,51,255,0.45)' : 'rgba(100,70,200,0.2)',
                          border: `1px solid ${isPending ? 'rgba(153,51,255,0.8)' : 'rgba(100,70,200,0.4)'}`,
                          borderRadius: 6,
                          color: '#a888ff', fontSize: 11, cursor: disabled ? 'not-allowed' : 'pointer', textAlign: 'left',
                          display: 'flex', justifyContent: 'space-between', transition: 'background 0.15s',
                          opacity: disabled ? 0.45 : 1,
                        }}
                        onMouseEnter={(e) => !disabled && (e.currentTarget.style.background = isPending ? 'rgba(153,51,255,0.55)' : 'rgba(100,70,200,0.35)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = isPending ? 'rgba(153,51,255,0.45)' : 'rgba(100,70,200,0.2)')}
                      >
                        <span>{isArea ? '💥' : '🔮'} {s.name}</span>
                        <span style={{ fontSize: 9, opacity: 0.7 }}>
                          {cd > 0 ? `⏳${cd}` : `${s.mpCost} MP`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Collapsible>
            </div>
          )}
          {hasAbilities && (
            <div style={{ flex: 1, minWidth: 120, maxWidth: 180, overflowY: 'auto', maxHeight: 340 }}>
              <Collapsible title="Abilities" open={activePanel === 'abilities'} onToggle={() => toggle('abilities')} maxHeight={260}>
                <div style={{ padding: '6px 10px', display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {(areaTalentPending) && (
                    <div style={{ fontSize: 9, color: '#e8b854', padding: '2px 4px', textAlign: 'center', opacity: 0.8 }}>
                      Click a highlighted cell to activate
                    </div>
                  )}
                  {allAbilities.map((t) => {
                    const isArea = t.target === 'area';
                    const isEnemy = t.target === 'enemy';
                    const isPending = areaTalentPending === t.id;
                    const cd = humanPlayer ? (humanPlayer.cooldowns[t.id] ?? 0) : 0;
                    const blocked = cd > 0;
                    const disabled = !canAct || blocked;
                    const reason = !canAct ? 'not your turn' : cd > 0 ? `cooldown ${cd}` : '';
                    return (
                      <button
                        key={t.id}
                        onClick={() => {
                          onAbilityClick(t.id);
                        }}
                        title={`${t.description}${isArea ? ` (range ${t.range ?? 1})` : ''}${isEnemy ? ` (range ${t.range ?? 1}, target enemy)` : ''} — CD ${t.cooldown ?? 0}${reason ? ` — ${reason}` : ''}`}
                        style={{
                          padding: '5px 8px',
                          background: isPending ? 'rgba(220,160,40,0.45)' : 'rgba(200,140,40,0.2)',
                          border: `1px solid ${isPending ? 'rgba(220,160,40,0.8)' : 'rgba(200,140,40,0.4)'}`,
                          borderRadius: 6,
                          color: '#e8b854', fontSize: 11, cursor: disabled ? 'not-allowed' : 'pointer', textAlign: 'left',
                          display: 'flex', justifyContent: 'space-between', transition: 'background 0.15s',
                          opacity: disabled ? 0.45 : 1,
                        }}
                        onMouseEnter={(e) => !disabled && (e.currentTarget.style.background = isPending ? 'rgba(220,160,40,0.55)' : 'rgba(200,140,40,0.35)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = isPending ? 'rgba(220,160,40,0.45)' : 'rgba(200,140,40,0.2)')}
                      >
                        <span>{isArea ? '💥' : isEnemy ? '🎯' : '⚡'} {t.name}</span>
                        <span style={{ fontSize: 9, opacity: 0.7 }}>
                          {cd > 0 ? `⏳${cd}` : `CD ${t.cooldown ?? 0}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Collapsible>
            </div>
          )}
        </>
      )}
      </div>
    </div>
  );
}
