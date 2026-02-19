import React from "react";
import HeroModelViewer from "./HeroModelViewer";
import HeroStatsRadar from "./HeroStatsRadar";

type Hero = {
  id: string;
  name: string;
  class: string;
  stats: Record<string, number>;
};

export default function HeroCard({ hero }: { hero: Hero }) {
  if (!hero) return null;
  return (
    <div className="hero-card" style={{ background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: 16, margin: 8, minWidth: 220 }}>
      <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 4 }}>{hero.name}</div>
      <div style={{ color: "#c4a35a", fontSize: 14, marginBottom: 8 }}>{hero.class}</div>
      <div style={{ width: '100%', height: 180, marginBottom: 8 }}>
        <HeroModelViewer classType={hero.class} />
      </div>
      <div style={{ marginTop: 8 }}>
        <strong>Stats:</strong>
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {Object.entries(hero.stats).map(([key, value]) => (
            <li key={key} style={{ fontSize: 13 }}>
              <span style={{ textTransform: "capitalize" }}>{key}</span>: {value}
            </li>
          ))}
        </ul>
        <div style={{ marginTop: 8 }}>
          <HeroStatsRadar stats={hero.stats} />
        </div>
      </div>
    </div>
  );
}