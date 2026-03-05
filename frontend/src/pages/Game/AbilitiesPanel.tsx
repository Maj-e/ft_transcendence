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
    <div className="flex-1 min-w-[120px] max-w-[180px] overflow-y-auto max-h-[340px] bg-zinc-900/95 rounded-xl p-2 mb-1">
      <div className="font-bold text-[15px] text-zinc-400 mb-1">Abilities</div>
      <div className="flex flex-col gap-1">
        {areaTalentPending && (
          <div className="text-[9px] text-yellow-300 px-1 text-center opacity-80">
            Click a highlighted cell to activate
          </div>
        )}
        {abilities.map((t) => {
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
              onClick={() => onAbilityClick(t.id)}
              title={`${t.description}${isArea ? ` (range ${t.range ?? 1})` : ''}${isEnemy ? ` (range ${t.range ?? 1}, target enemy)` : ''} — CD ${t.cooldown ?? 0}${reason ? ` — ${reason}` : ''}`}
              className={`px-2 py-1 rounded-md border flex justify-between text-left text-yellow-300 text-[11px] transition bg-opacity-20 border-opacity-40 ${isPending ? 'bg-yellow-400/45 border-yellow-400/80' : 'bg-yellow-900/20 border-yellow-900/40'} ${disabled ? 'opacity-45 cursor-not-allowed' : 'hover:bg-yellow-400/35 cursor-pointer'}`}
              disabled={disabled}
            >
              <span>{isArea ? '💥' : isEnemy ? '🎯' : '⚡'} {t.name}</span>
              <span className="text-[9px] opacity-70">{cd > 0 ? `⏳${cd}` : `CD ${t.cooldown ?? 0}`}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default AbilitiesPanel;
