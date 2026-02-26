import React from "react";
import HeroModelViewer from "./HeroModelViewer";
import HeroStatsRadar from "./HeroStatsRadar";
import { useNavigate } from "react-router-dom";

type Hero = {
  id: string;
  name: string;
  class: string;
  stats: Record<string, number>;
};

export default function HeroCard({ hero }: { hero: Hero }) {
  const navigate = useNavigate();
  if (!hero) return null;
  return (
    <div
      className="cursor-pointer bg-gray-800 rounded-xl shadow-lg p-6 flex flex-col items-center transition hover:scale-105"
      onClick={() => navigate(`/heroes/${hero.id}`)}
    >
      <div className="text-2xl font-bold text-white mb-2">{hero.name}</div>
      <div className="text-lg text-yellow-400 mb-4">{hero.class}</div>
      <div className="mb-4 w-32 h-32 flex items-center justify-center">
        <HeroModelViewer classType={hero.class} />
      </div>
      <div className="w-full flex justify-center">
        <HeroStatsRadar stats={hero.stats} />
      </div>
    </div>
  );
}