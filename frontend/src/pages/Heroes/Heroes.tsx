import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar/Navbar";
import HeroCard from "./HeroCard";
import { apiFetch } from "../../lib/api";
import { getCurrentUser } from "../../lib/auth";
import BaseClassSelector from "./BaseClassSelector";


export default function Heroes() {
  const [heroes, setHeroes] = useState<any[]>([]);
  const [visibleCount, setVisibleCount] = useState(6);
  const [showBaseClasses, setShowBaseClasses] = useState(false);
  const [baseClasses, setBaseClasses] = useState<any[]>([]);
  useEffect(() => {
    getCurrentUser().then(u => {
      const headers: Record<string, string> = {};
      if (u?.id) headers["x-user-id"] = u.id;
      apiFetch('/api/player/me/characters', { headers })
        .then(res => res.ok ? res.json() : [])
        .then((data: any[]) => setHeroes(data.map(h => ({
          ...h,
          class: h.className,
          stats: { STR: h.str, DEX: h.dex, CON: h.con, INT: h.int, Melee: h.melee, Ranged: h.ranged, Magic: h.magic },
        }))))
        .catch(() => setHeroes([]));
    });
  }, []);

  const handleShowBaseClasses = () => {
    if (!showBaseClasses && baseClasses.length === 0) {
      fetch('/src/pages/Heroes/characterClasses.json')
        .then(res => res.json())
        .then(setBaseClasses)
        .catch(() => setBaseClasses([]));
    }
    setShowBaseClasses(v => !v);
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center text-white font-mono pt-16 bg-[radial-gradient(ellipse_at_center,_#1a1a2e_0%,_#0f0f1a_60%,_#050510_100%)]">
      <Navbar />
      <div className="max-w-7xl mx-auto mt-16">
        <div className="flex justify-end mb-8">
          <button
              className="px-6 py-2 bg-yellow-400 drop-shadow-[0_0_5px_yellow] hover:bg-yellow-300 text-black font-bold rounded transition shadow-sm shadow-yellow-400/70"
            onClick={handleShowBaseClasses}
          >
            {showBaseClasses ? "Show characters" : "Add a new Hero"}
          </button>
        </div>
        {showBaseClasses ? (
          <BaseClassSelector />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-20 justify-center">
              {heroes.length === 0 && (
                <div className="text-gray-400 col-span-3">No heroes found.</div>
              )}
              {heroes.slice(0, visibleCount).map((hero: any) => (
                <HeroCard key={hero.id} hero={hero} />
              ))}
            </div>
            {visibleCount < heroes.length && (
                <div className="flex justify-center mt-10 mb-16">
                  <button
                  className="px-6 py-2 drop-shadow-[0_0_5px_yellow] bg-yellow-400 hover:bg-yellow-300 text-black font-bold rounded transition shadow-lg shadow-yellow-400/70"
                  onClick={() => setVisibleCount(v => v + 6)}
                >
                  Show more
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
