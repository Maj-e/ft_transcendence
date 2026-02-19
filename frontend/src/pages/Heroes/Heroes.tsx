import "./Heroes.css";
import { useEffect, useState } from "react";
// import heroes from './heroes.json'
import Navbar from "../../components/Navbar/Navbar";
import HeroCard from "./HeroCard";


export default function Heroes() {
  const [heroes, setHeroes] = useState<any[]>([]);
  useEffect(() => {
    fetch('/src/pages/Heroes/heroes.json')
      .then(res => res.json())
      .then(setHeroes)
      .catch(() => setHeroes([]));
  }, []);

  return (
    <div className="heroes-container">
      <Navbar />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, marginTop: 32, justifyContent: 'center' }}>
        {heroes.length === 0 && <div style={{ color: '#999' }}>No heroes found.</div>}
        {heroes.map((hero: any) => (
          <HeroCard key={hero.id} hero={hero} />
        ))}
      </div>
    </div>
  );
}
