import React from "react";
import HeroModelViewer from "./HeroModelViewer";
import HeroStatsRadar from "./HeroStatsRadar";
import { useNavigate } from "react-router-dom";

type Hero = {
  id: string;
  name: string;
  class: string;
  stats: Record<string, number>;
  equippedWeapons?: string[];
};

 export default function HeroCard({ hero, onSelect }: { hero: Hero; onSelect?: (id: string) => void }) {
  const navigate = useNavigate();
  if (!hero) return null;
  const equippedWeaponId = hero.equippedWeapons?.[0] ?? null;
  const handleClick = () => {
    if (onSelect) onSelect(hero.id);
    else navigate(`/heroes/${hero.id}`);
  };
  return (
    <div
      className="cursor-pointer w-96 bg-transparent rounded-xl p-6 flex flex-col items-center transition hover:scale-105"
      onClick={handleClick}
    >
      <div className="w-full flex flex-col items-center">
        <HeroModelViewer classType={hero.class} weaponId={equippedWeaponId} />
      </div>
      <div className="w-full flex flex-col items-center bg-gray-800 rounded-xl p-4 mt-2">
        <div className="flex items-center gap-4 mb-4">
          <div className="text-2xl font-bold text-white">{hero.name}</div>
          <div className="text-lg text-yellow-400">{hero.class}</div>
        </div>
            <div
              className="w-full flex justify-center cursor-default"
              onClick={e => { if (!onSelect) e.stopPropagation(); }}
            >
              <HeroStatsRadar stats={hero.stats} />
            </div>
      </div>
    </div>
  );
}