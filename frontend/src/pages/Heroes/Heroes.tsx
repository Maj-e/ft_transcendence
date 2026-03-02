// import "./Heroes.css";
import { useEffect, useState } from "react";
// import heroes from './heroes.json'
import Navbar from "../../components/Navbar/Navbar";
import HeroCard from "./HeroCard";
import { useNavigate } from "react-router-dom";


export default function Heroes() {
  const [heroes, setHeroes] = useState<any[]>([]);
  const [visibleCount, setVisibleCount] = useState(6);
  const navigate = useNavigate();
  useEffect(() => {
    fetch('/src/pages/Heroes/heroes.json')
      .then(res => res.json())
      .then(setHeroes)
      .catch(() => setHeroes([]));
  }, []);

  return (
    <div className="min-h-screen bg-black text-white font-mono pt-16">
      <Navbar />
      <div className="max-w-7xl mx-auto mt-16">
        <div className="flex justify-end mb-8">
          <button
            className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white font-bold rounded transition shadow"
            onClick={() => navigate("/selectBaseClass")}
          >
            Add a new Hero
          </button>
        </div>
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
