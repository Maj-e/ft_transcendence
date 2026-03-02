import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar/Navbar";
import HeroCard from "./HeroCard";
import { useNavigate } from "react-router-dom";


export default function Heroes() {
  const [heroes, setHeroes] = useState<any[]>([]);
  const [visibleCount, setVisibleCount] = useState(6);
  const [showBaseClasses, setShowBaseClasses] = useState(false);
  const [baseClasses, setBaseClasses] = useState<any[]>([]);
  useEffect(() => {
    fetch('/src/pages/Heroes/heroes.json')
      .then(res => res.json())
      .then(setHeroes)
      .catch(() => setHeroes([]));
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
    <div className="min-h-screen bg-black text-white font-mono pt-16">
      <Navbar />
      <div className="max-w-7xl mx-auto mt-16">
        <div className="flex justify-end mb-8">
          <button
            className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white font-bold rounded transition shadow"
            onClick={handleShowBaseClasses}
          >
            {showBaseClasses ? "Hide base classes" : "Add a new Hero"}
          </button>
        </div>
        {showBaseClasses && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-4">Choose a Base Class</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {baseClasses.map(cls => (
                <div key={cls.className} className="bg-gray-800 rounded-lg p-6 shadow-lg flex flex-col items-center">
                  <h3 className="text-xl font-bold mb-2 capitalize">{cls.className}</h3>
                  <ul className="text-sm text-gray-300 mb-2">
                    <li>STR: {cls.str}</li>
                    <li>DEX: {cls.dex}</li>
                    <li>CON: {cls.con}</li>
                    <li>INT: {cls.int}</li>
                    {cls.maxTalentPoints && <li>Max Talent Points: {cls.maxTalentPoints}</li>}
                    {cls.maxMagicPoints && <li>Max Magic Points: {cls.maxMagicPoints}</li>}
                    <li>Melee: {cls.melee}</li>
                    <li>Ranged: {cls.ranged}</li>
                    <li>Magic: {cls.magic}</li>
                  </ul>
                  <span className="text-xs text-gray-400 mb-2">Equipment: {cls.maxEquippedItems} items, {cls.maxEquippedWeapons} weapons, {cls.maxEquippedSpells} spells, {cls.maxEquippedTalents} talents</span>
                  {/* Add more details or actions here if needed */}
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-20 justify-center">
          {heroes.length === 0 && (
            <div className="text-gray-400 col-span-3">No heroes found.</div>
          )}
          {heroes.slice(0, visibleCount).map((hero: any) => (
            <HeroCard key={hero.id} hero={hero} />
          ))}
        </div>
        {visibleCount < heroes.length && (
          <div className="flex justify-center mt-20">
            <button
              className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-black font-bold rounded transition"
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
