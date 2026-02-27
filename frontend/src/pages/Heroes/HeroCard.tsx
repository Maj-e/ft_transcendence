import React, { useRef } from "react";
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
  // Gestion du drag/click
  const isDragging = useRef(false);
  const dragTimeout = useRef<NodeJS.Timeout | null>(null);

  const handleMouseDown = () => {
    isDragging.current = false;
    if (dragTimeout.current) clearTimeout(dragTimeout.current);
    dragTimeout.current = setTimeout(() => {
      isDragging.current = true;
    }, 120); // 120ms = drag intention
  };

  const handleMouseUp = () => {
    if (dragTimeout.current) clearTimeout(dragTimeout.current);
  };

  const handleClick = () => {
    if (!isDragging.current) {
      navigate(`/heroes/${hero.id}`);
    }
    isDragging.current = false;
  };

  return (
    <div
      className="cursor-pointer w-96 bg-transparent rounded-xl shadow-lg p-6 flex flex-col items-center transition hover:scale-105"
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={handleClick}
    >
      <div className="w-full flex flex-col items-center">
        <HeroModelViewer classType={hero.class} />
      </div>
      <div className="w-full flex flex-col items-center bg-gray-800 rounded-xl p-4 mt-2">
        <div className="flex items-center gap-4 mb-4">
          <div className="text-2xl font-bold text-white">{hero.name}</div>
          <div className="text-lg text-yellow-400">{hero.class}</div>
        </div>
        <div
          className="w-full flex justify-center cursor-default"
          onClick={e => e.stopPropagation()}
        >
          <HeroStatsRadar stats={hero.stats} />
        </div>
      </div>
    </div>
  );
}