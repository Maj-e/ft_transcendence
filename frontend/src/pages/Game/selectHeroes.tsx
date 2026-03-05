import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar/Navbar";
import HeroCard from "../Heroes/HeroCard";
import { apiFetch } from "../../lib/api";
import { getCurrentUser } from "../../lib/auth";


export default function SelectHeroes() {
  const [heroes, setHeroes] = useState<any[]>([]);
  const [visibleCount, setVisibleCount] = useState(6);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const gameId: string | undefined = (location.state as any)?.gameId;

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

  const handleSelectHero = async (characterId: string) => {
    if (!gameId) {
      setError('No game selected. Please go back and choose a game.');
      return;
    }
    setJoining(true);
    setError(null);
    try {
      const u = await getCurrentUser();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (u?.id) headers['x-user-id'] = u.id;
      const res = await apiFetch(`/api/game/${gameId}/joinCharacterId`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ characterId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error((data as any)?.message ?? 'Failed to join game');
      }
      navigate('/game', { state: { gameId } });
    } catch (e: any) {
      setError(e?.message ?? 'An error occurred while joining the game.');
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center text-white font-mono pt-16 bg-[radial-gradient(ellipse_at_center,_#1a1a2e_0%,_#0f0f1a_60%,_#050510_100%)]">
      <Navbar />
      <div className="max-w-7xl mx-auto mt-16">
        {!gameId && (
          <div className="text-yellow-400 text-center mb-6">Warning: no game ID received. Hero selection won't work.</div>
        )}
        {error && (
          <div
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-red-700/90 text-white px-6 py-3 rounded-xl shadow-lg font-semibold text-sm cursor-pointer"
            onClick={() => setError(null)}
          >
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-20 justify-center">
          {heroes.length === 0 && (
            <div className="text-gray-400 col-span-3">No heroes found.</div>
          )}
          {heroes.slice(0, visibleCount).map((hero: any) => (
            <div key={hero.id} className={joining ? 'opacity-50 pointer-events-none' : ''}>
              <HeroCard hero={hero} onSelect={handleSelectHero} />
            </div>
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
      </div>
    </div>
  );
}
