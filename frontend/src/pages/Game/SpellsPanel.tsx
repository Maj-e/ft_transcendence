/**
 * SpellsPanel.tsx — Renders spell buttons in the bottom bar for the Mage class.
 * Mirrors AbilitiesPanel but uses Spell data and shows MP cost.
 */
import React from 'react';
import type { GamePlayer } from './types';
import type { Spell } from './types';

interface SpellSlotProps {
  spell: Spell;
  humanPlayer: GamePlayer;
  canAct: boolean;
  areaSpellPending: string | null;
  onSpellClick: (spellId: string) => void;
}

const SpellSlot: React.FC<SpellSlotProps> = ({ spell, humanPlayer, canAct, areaSpellPending, onSpellClick }) => {
  const isArea = spell.target === 'area';
  const isEnemy = spell.target === 'enemy';
  const isSelf = spell.target === 'self' || spell.target === 'ally';
  const isPending = areaSpellPending === spell.id;
  const mp = humanPlayer.magicPoints ?? 0;
  const notEnoughMp = mp < (spell.mpCost ?? 0);
  const disabled = !canAct || notEnoughMp;
  const reason = !canAct
    ? 'not your turn'
    : notEnoughMp
      ? `need ${spell.mpCost} MP`
      : '';

  const icon = isArea ? '💥' : isEnemy ? '🎯' : isSelf ? '✨' : '🔮';

  return (
    <button
      key={spell.id}
      onClick={() => onSpellClick(spell.id)}
      title={`${spell.description} — ${spell.mpCost} MP${isArea ? `, range ${spell.range}` : ''}${isEnemy ? `, range ${spell.range}` : ''}${reason ? ` — ${reason}` : ''}`}
      className={`min-w-0 w-[90px] h-[38px] px-1 py-0.5 rounded-md border items-center justify-center text-blue-300 text-[10px] transition bg-opacity-20 border-opacity-40 ${isPending ? 'bg-blue-400/45 border-blue-400/80' : 'bg-blue-900/20 border-blue-900/40'} ${disabled ? 'opacity-45 cursor-not-allowed' : 'hover:bg-blue-400/35 cursor-pointer'}`}
      disabled={disabled}
    >
      <span className="truncate overflow-hidden whitespace-nowrap text-ellipsis w-full max-w-full text-center text-[10px]">{icon} {spell.name}</span>
      <span className="block text-[8px] opacity-70 truncate w-full overflow-hidden text-ellipsis mt-1 text-center">
        {notEnoughMp ? `💧${spell.mpCost} MP` : `${spell.mpCost} MP`}
      </span>
    </button>
  );
};

interface SpellsPanelProps {
  spells: Spell[];
  humanPlayer: GamePlayer;
  canAct: boolean;
  areaSpellPending: string | null;
  onSpellClick: (spellId: string) => void;
}

const SpellsPanel: React.FC<SpellsPanelProps> = ({ spells, humanPlayer, canAct, areaSpellPending, onSpellClick }) => {
  if (!spells.length) return null;
  return (
    <div className="flex-1 min-w-[320px] max-w-[900px] max-h-[220px] bg-zinc-900/95 rounded-xl p-3 mb-1 flex flex-col items-start">
      <div className="font-bold text-[15px] text-zinc-400 mb-2">Spells</div>
      {areaSpellPending && (
        <div className="text-[9px] text-blue-300 px-1 text-center opacity-80 mb-2">
          Click a highlighted cell to cast
        </div>
      )}
      <div className="flex flex-wrap gap-3 w-full">
        {spells.map((spell) => (
          <SpellSlot
            key={spell.id}
            spell={spell}
            humanPlayer={humanPlayer}
            canAct={canAct}
            areaSpellPending={areaSpellPending}
            onSpellClick={onSpellClick}
          />
        ))}
      </div>
    </div>
  );
};

export default SpellsPanel;
