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
    <div
      onWheel={(e) => e.stopPropagation()}
      className="absolute top-[52px] left-3 z-20 w-auto max-w-[calc(100vw-300px)] min-h-[180px] pointer-events-auto"
    >
      <div className="flex flex-row gap-3 w-full">
        {/* Player Stats, Weapons, Abilities côte à côte, sans Collapsible */}
        {!isSpectator && humanPlayer && (
          <>
            <div className="flex-1 min-w-[140px] max-w-[220px] overflow-y-auto max-h-[340px] bg-zinc-900/95 rounded-xl p-2 mb-1">
              <div className="font-bold text-[15px] text-zinc-400 mb-1">Player Stats</div>
              <PanelPlayer player={humanPlayer} />
            </div>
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
  );
}

