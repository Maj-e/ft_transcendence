/**
 * LeftSidebar.tsx — Left panel during gameplay.
 *
 * Contains: Player Stats, Weapons, Spells (merged), Abilities (merged), Turn Order.
 * Extracted from Game.tsx for modularity.
 */

import type { GamePlayer } from './types';
import { THEME } from './types';
import PanelPlayer from './PanelPlayer';
import WeaponsPanel from './WeaponsPanel';
import AbilitiesPanel from './AbilitiesPanel';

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
  onChangeWeapon: (weaponId: string) => void;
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
  onChangeWeapon,
  allAbilities,
  onAbilityClick,
  areaTalentPending,
}: LeftSidebarProps) {
  const hasAbilities = allAbilities.length > 0;
  const canAct = isPlayerTurn && !aiTurnActive && !animBusy;

  return (
    <>
      {/* Player Stats à gauche */}
      {!isSpectator && humanPlayer && (
        <div className="fixed left-4 bottom-8 z-[101] min-w-[160px] max-w-[240px] max-h-[340px] bg-zinc-900/95 rounded-xl p-3 mb-1 shadow-2xl border border-zinc-700 backdrop-blur-md flex flex-col items-center" style={{ boxShadow: '0 8px 32px 0 rgba(30,30,40,0.45)', border: '1.5px solid #23233a' }}>
          <div className="font-bold text-[15px] text-zinc-400 mb-1">Player Stats</div>
          <PanelPlayer player={humanPlayer} />
        </div>
      )}
      {/* Weapons + Abilities en bas au centre */}
      <div
        onWheel={(e) => e.stopPropagation()}
        className="fixed bottom-8 left-[20vw] z-[100] w-[min(900px,90vw)] min-h-[120px] pointer-events-auto bg-zinc-900/90 shadow-2xl rounded-2xl border border-zinc-700 backdrop-blur-md"
        style={{ boxShadow: '0 8px 32px 0 rgba(30,30,40,0.45)', border: '1.5px solid #23233a' }}
      >
        <div className="flex flex-row gap-3 w-full p-2">
          {!isSpectator && humanPlayer && (
            <>
              <div className="flex-1 min-w-[120px] max-w-[180px] overflow-y-auto max-h-[340px] bg-zinc-900/95 rounded-xl p-2 mb-1">
                <div className="font-bold text-[15px] text-zinc-400 mb-1">Weapons</div>
                <WeaponsPanel
                  player={humanPlayer}
                  isPlayerTurn={isPlayerTurn && !aiTurnActive && !animBusy}
                  onChangeWeapon={onChangeWeapon}
                />
              </div>
              <AbilitiesPanel
                abilities={allAbilities}
                humanPlayer={humanPlayer}
                canAct={canAct}
                areaTalentPending={areaTalentPending}
                onAbilityClick={onAbilityClick}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
}

