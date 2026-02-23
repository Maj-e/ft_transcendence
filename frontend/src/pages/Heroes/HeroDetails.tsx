
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import HeroStatsRadar from "./HeroStatsRadar";
import Navbar from "../../components/Navbar/Navbar";

export default function HeroDetails() {
  const { id } = useParams<{ id: string }>();
  const [hero, setHero] = useState<any>(null);

  useEffect(() => {
    fetch('/src/pages/Heroes/heroes.json')
      .then(res => res.json())
      .then(data => setHero(data.find((h: any) => h.id === id)))
      .catch(() => setHero(null));
  }, [id]);

  if (!hero) return <div style={{ color: '#999', textAlign: 'center', marginTop: 32 }}>Hero not found.</div>;

  return (
    <div>
      <Navbar />
      <div style={{ maxWidth: 400, margin: '32px auto', background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: 24 }}>
        <h2 style={{ fontWeight: 700, fontSize: 28, marginBottom: 8 }}>{hero.name}</h2>
        <div style={{ color: '#c4a35a', fontSize: 16, marginBottom: 16 }}>{hero.class}</div>
        <HeroStatsRadar stats={hero.stats} width={300} height={220} />
        <div style={{ marginTop: 24 }}>
          <h3 style={{ fontWeight: 600, fontSize: 18, marginBottom: 8 }}>Stats</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {Object.entries(hero.stats).map(([stat, value]) => (
              <li key={stat} style={{ marginBottom: 4 }}>
                <span style={{ fontWeight: 500 }}>{stat}:</span> <span>{value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
