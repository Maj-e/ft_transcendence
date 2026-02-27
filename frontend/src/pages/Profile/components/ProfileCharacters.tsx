// frontend/src/pages/Profile/components/ProfileCharacters.tsx
//
// "Characters" tab — each card shows the 3D model, radar chart, and stats.
// Uses existing HeroModelViewer + HeroStatsRadar from the Heroes page.

import { useState, Suspense, lazy } from "react";
import type { CharacterData } from "../types";

// Lazy-load the heavy 3D/chart components
const HeroModelViewer = lazy(
  () => import("../../Heroes/HeroModelViewer"),
);
const HeroStatsRadar = lazy(
  () => import("../../Heroes/HeroStatsRadar"),
);

const PAGE_SIZE = 6;

interface Props {
  characters: CharacterData[];
}

export default function ProfileCharacters({ characters }: Props) {
  const [visible, setVisible] = useState(PAGE_SIZE);

  if (characters.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-gray-700/50 bg-gray-800/80 py-12 text-center backdrop-blur">
        <span className="text-3xl">⚔️</span>
        <p className="text-sm text-gray-500">No characters created yet</p>
      </div>
    );
  }

  const shown = characters.slice(0, visible);
  const hasMore = visible < characters.length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {shown.map((c) => (
          <CharacterCard key={c.id} character={c} />
        ))}
      </div>

      {hasMore && (
        <button
          onClick={() => setVisible((v) => v + PAGE_SIZE)}
          className="w-full rounded-xl border border-gray-700 bg-gray-800/60 py-3 text-sm transition hover:bg-gray-700/60"
          style={{ color: "var(--accent)" }}
        >
          Load more ({characters.length - visible} remaining)
        </button>
      )}
    </div>
  );
}

// ── Character Card ──────────────────────────────────────────────────────────

function CharacterCard({ character: c }: { character: CharacterData }) {
  // Build stats record for radar chart
  const stats: Record<string, number> = {
    STR: c.str,
    DEX: c.dex,
    INT: c.int,
    CON: c.con,
    Melee: c.melee,
    Ranged: c.ranged,
    Magic: c.magic,
  };

  // Class-based accent color
  const classColor: Record<string, string> = {
    warrior: "from-red-600 to-orange-500",
    mage: "from-blue-600 to-cyan-400",
    rogue: "from-green-600 to-emerald-400",
    ranger: "from-amber-600 to-yellow-400",
  };
  const gradient =
    classColor[c.className.toLowerCase()] ?? "from-gray-600 to-gray-400";

  return (
    <div className="overflow-hidden rounded-xl border border-gray-700/50 bg-gray-800/90 backdrop-blur transition hover:border-gray-600">
      {/* Header with gradient accent */}
      <div
        className={`bg-gradient-to-r ${gradient} flex items-center justify-between px-4 py-3`}
      >
        <div>
          <h4 className="font-bold text-white">{c.name}</h4>
          <span className="text-xs text-white/70">{c.className}</span>
        </div>
        <div className="text-right text-xs text-white/80">
          <div>HP {c.currentHP}/{c.maxHP}</div>
          <div>MP {c.magicPoints}</div>
        </div>
      </div>

      {/* 3D Model + Radar chart side by side */}
      <div className="flex items-center justify-center gap-0">
        {/* 3D Model */}
        <div className="flex-1">
          <Suspense
            fallback={
              <div className="flex h-[180px] items-center justify-center text-xs text-gray-500">
                Loading model…
              </div>
            }
          >
            <HeroModelViewer classType={c.className} />
          </Suspense>
        </div>

        {/* Radar chart */}
        <div className="flex-1">
          <Suspense
            fallback={
              <div className="flex h-[180px] items-center justify-center text-xs text-gray-500">
                Loading stats…
              </div>
            }
          >
            <HeroStatsRadar stats={stats} width={180} height={160} />
          </Suspense>
        </div>
      </div>

      {/* Talents / spells summary */}
      {(c.talents.length > 0 || c.spells.length > 0) && (
        <div className="border-t border-gray-700/50 px-4 py-2">
          {c.talents.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {c.talents.map((t, i) => (
                <span
                  key={i}
                  className="rounded bg-gray-700 px-1.5 py-0.5 text-[10px] text-gray-300"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
          {c.spells.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1">
              {c.spells.map((s, i) => (
                <span
                  key={i}
                  className="rounded px-1.5 py-0.5 text-[10px]"
                  style={{
                    backgroundColor: "color-mix(in srgb, var(--accent) 20%, transparent)",
                    color: "var(--accent-light)",
                  }}
                >
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
