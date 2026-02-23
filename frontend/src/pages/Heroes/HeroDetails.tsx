
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import HeroStatsRadar from "./HeroStatsRadar";
import HeroModelViewer from "./HeroModelViewer";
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
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        gap: 32,
        margin: '32px auto',
        background: 'rgba(255,255,255,0.03)',
        borderRadius: 8,
        padding: 24,
        maxWidth: 700
      }}>
        <div style={{ flex: '0 0 220px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <HeroModelViewer classType={hero.class} />
          <div style={{ marginTop: 16, width: '100%' }}>
            <HeroStatsRadar stats={hero.stats} width={200} height={160} />
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontWeight: 700, fontSize: 28, marginBottom: 8 }}>{hero.name}</h2>
          <div style={{ color: '#c4a35a', fontSize: 16, marginBottom: 16 }}>{hero.class}</div>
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
    </div>
  );
}
