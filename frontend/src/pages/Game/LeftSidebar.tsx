/**
 * LeftSidebar.tsx — Left panel during gameplay.
 *
 * Contains: Player Stats, Weapons, Spells (merged), Abilities (merged), Turn Order.
 * Extracted from Game.tsx for modularity.
 */

import type { GamePlayer } from './types';
import type { Spell } from './types';
import { THEME } from './types';
import PanelPlayer from './PanelPlayer';
import WeaponsPanel from './WeaponsPanel';
import AbilitiesPanel from './AbilitiesPanel';
import SpellsPanel from './SpellsPanel';
import PotionButton from './PotionButton';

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
  allSpells: Spell[];
  onSpellClick: (spellId: string) => void;
  areaSpellPending: string | null;
  onUsePotion: () => void;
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
  allSpells,
  onSpellClick,
  areaSpellPending,
  onUsePotion,
}: LeftSidebarProps) {
  const hasAbilities = allAbilities.length > 0;
  const canAct = isPlayerTurn && !aiTurnActive && !animBusy;

  return (
    <>
      {/* Player Stats à gauche */}
      {!isSpectator && humanPlayer && (
        <div className="fixed left-6 top-16 z-[101] min-w-[220px] max-w-[320px] max-h-[480px] bg-zinc-900/95 rounded-2xl p-5 mb-1 shadow-2xl border border-zinc-700 backdrop-blur-md flex flex-col items-center" style={{ boxShadow: '0 8px 32px 0 rgba(30,30,40,0.45)', border: '2px solid #23233a' }}>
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
              {/* Potion slot */}
              <div className="flex flex-col items-center justify-center min-w-[90px] bg-zinc-900/95 rounded-xl p-2 mb-1">
                <div className="font-bold text-[11px] text-zinc-400 mb-1">Potion</div>
                <PotionButton
                  humanPlayer={humanPlayer}
                  canAct={canAct}
                  onUsePotion={onUsePotion}
                />
              </div>
              <AbilitiesPanel
                abilities={allAbilities}
                humanPlayer={humanPlayer}
                canAct={canAct}
                areaTalentPending={areaTalentPending}
                onAbilityClick={onAbilityClick}
              />
              <SpellsPanel
                spells={allSpells}
                humanPlayer={humanPlayer}
                canAct={canAct}
                areaSpellPending={areaSpellPending}
                onSpellClick={onSpellClick}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
}

