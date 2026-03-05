interface AbilitySlotProps {
  ability: TalentEntry;
  humanPlayer: GamePlayer;
  canAct: boolean;
  areaTalentPending: string | null;
  onAbilityClick: (talentId: string) => void;
}

const AbilitySlot: React.FC<AbilitySlotProps> = ({ ability, humanPlayer, canAct, areaTalentPending, onAbilityClick }) => {
  const isArea = ability.target === 'area';
  const isEnemy = ability.target === 'enemy';
  const isPending = areaTalentPending === ability.id;
  const cd = humanPlayer ? (humanPlayer.cooldowns[ability.id] ?? 0) : 0;
  const blocked = cd > 0;
  const disabled = !canAct || blocked;
  const reason = !canAct ? 'not your turn' : cd > 0 ? `cooldown ${cd}` : '';
  return (
    <button
      key={ability.id}
      onClick={() => onAbilityClick(ability.id)}
      title={`${ability.description}${isArea ? ` (range ${ability.range ?? 1})` : ''}${isEnemy ? ` (range ${ability.range ?? 1}, target enemy)` : ''} — CD ${ability.cooldown ?? 0}${reason ? ` — ${reason}` : ''}`}
      className={`min-w-0 w-[90px] h-[38px] px-1 py-0.5 rounded-md border items-center justify-center text-yellow-300 text-[10px] transition bg-opacity-20 border-opacity-40 ${isPending ? 'bg-yellow-400/45 border-yellow-400/80' : 'bg-yellow-900/20 border-yellow-900/40'} ${disabled ? 'opacity-45 cursor-not-allowed' : 'hover:bg-yellow-400/35 cursor-pointer'}`}
      disabled={disabled}
    >
      <span className="truncate overflow-hidden whitespace-nowrap text-ellipsis w-full max-w-full text-center text-[10px]">{isArea ? '💥' : isEnemy ? '🎯' : '⚡'} {ability.name}</span>
      <span className="block text-[8px] opacity-70 truncate w-full overflow-hidden text-ellipsis mt-1 text-center">{cd > 0 ? `⏳${cd}` : `CD ${ability.cooldown ?? 0}`}</span>
    </button>
  );
};
import React from 'react';
import type { TalentEntry, GamePlayer } from './LeftSidebar';

interface AbilitiesPanelProps {
  abilities: TalentEntry[];
  humanPlayer: GamePlayer;
  canAct: boolean;
  areaTalentPending: string | null;
  onAbilityClick: (talentId: string) => void;
}

const AbilitiesPanel: React.FC<AbilitiesPanelProps> = ({ abilities, humanPlayer, canAct, areaTalentPending, onAbilityClick }) => {
  if (!abilities.length) return null;
  return (
    <div className="flex-1 min-w-[320px] max-w-[900px] max-h-[220px] bg-zinc-900/95 rounded-xl p-3 mb-1 flex flex-col items-start">
      <div className="font-bold text-[15px] text-zinc-400 mb-2">Abilities</div>
      {areaTalentPending && (
        <div className="text-[9px] text-yellow-300 px-1 text-center opacity-80 mb-2">
          Click a highlighted cell to activate
        </div>
      )}
      <div className="flex flex-wrap gap-3 w-full">
        {abilities.map((ability) => (
          <AbilitySlot
            key={ability.id}
            ability={ability}
            humanPlayer={humanPlayer}
            canAct={canAct}
            areaTalentPending={areaTalentPending}
            onAbilityClick={onAbilityClick}
          />
        ))}
      </div>
    </div>
  );
};

export default AbilitiesPanel;
