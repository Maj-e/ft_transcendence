import React from "react";
import HeroModelViewer from "./HeroModelViewer";

type Hero = {
  id: string;
  name: string;
  class: string;
  stats: Record<string, number>;
  image?: string;
};

export default function HeroViewer({ hero }: { hero: Hero }) {
  if (!hero) return null;
  // Use the class property for the 3D model
  return (
    <div style={{ width: '100%', height: 120, display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: 12 }}>
      <div style={{ width: 100, height: 100 }}>
        <HeroModelViewer classType={hero.class} />
      </div>
    </div>
  );
}