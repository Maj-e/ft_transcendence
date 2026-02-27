import React from "react";
import HeroModelViewer from "./HeroModelViewer";
import HeroStatsRadar from "./HeroStatsRadar";
import "./HeroCard.css";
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
      className="hero-card"
      style={{ cursor: "pointer" }}
      onClick={() => navigate(`/heroes/${hero.id}`)}
    >
      <div className="hero-card-title">{hero.name}</div>
      <div className="hero-card-class">{hero.class}</div>
      <div className="hero-card-model">
        <HeroModelViewer classType={hero.class} />
      </div>
      <div className="hero-card-radar-container">
        <HeroStatsRadar stats={hero.stats} />
      </div>
    </div>
  );
}