import React, { useEffect, useState, Suspense } from "react";
import "./HeroModule.css";
import { CLASS_DEFS } from "../Game/gameData";
import type { ClassDefinition } from "../Game/gameData";
import HeroModelViewer from "./HeroModelViewer";

type DisplayHero = {
  id: string;
  displayName: string;
  classType: string;
  description?: string;
  color?: string;
  defaultWeapon?: string;
  defaultTalent?: string;
};

const HERO_LIST: DisplayHero[] = Object.values(CLASS_DEFS).map((c: ClassDefinition) => ({
  id: c.classType,
  displayName: c.name,
  classType: c.classType,
  description: c.description,
  color: c.color,
  defaultWeapon: c.defaultWeapon,
  defaultTalent: c.defaultTalent,
}));

export default function HeroModule({ onSelect }: { onSelect?: (classType: string) => void }) {
  const [index, setIndex] = useState(0);
  const hero = HERO_LIST[index];

  const next = () => setIndex((i) => (i + 1) % HERO_LIST.length);
  const prev = () => setIndex((i) => (i - 1 + HERO_LIST.length) % HERO_LIST.length);

  // allow keyboard navigation with left/right arrows
  useEffect(() => {
    const handler = (ev: KeyboardEvent) => {
      if (ev.key === "ArrowRight") next();
      if (ev.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // notify parent of selection change
  useEffect(() => {
    if (onSelect) onSelect(hero.id);
  }, [hero.id, onSelect]);

  return (
    <div className="hero-module">
      <div className="hero-controls">
        <button className="hero-nav hero-prev" onClick={prev} aria-label="Previous hero">◀</button>
        <button className="hero-nav hero-next" onClick={next} aria-label="Next hero">▶</button>
      </div>

      <div className="hero-card">
        <div className="hero-viewport" aria-hidden>
          <Suspense fallback={<div className="hero-loading">Loading...</div>}>
            <HeroModelViewer classType={hero.classType} />
          </Suspense>
        </div>
        <div className="hero-info">
          <div className="hero-name">{hero.displayName}</div>
          <div className="hero-role">{hero.classType}</div>
          {hero.description && <div className="hero-tagline">{hero.description}</div>}

          <ul className="hero-abilities">
            {hero.defaultWeapon && <li key={hero.defaultWeapon}>Weapon: {hero.defaultWeapon}</li>}
            {hero.defaultTalent && <li key={hero.defaultTalent}>Talent: {hero.defaultTalent}</li>}
          </ul>
        </div>
      </div>

      
    </div>
  );
}

function ModelPreview({ classType }: { classType: string }) {
  // Build the model URL similar to PlayerMesh.tsx
  // model files live under KayKit_Adventurers_2.0_FREE/Characters/gltf/
  const modelFile = (CLASS_DEFS as any)[classType]?.modelFile;
  const url = modelFile
    ? new URL(`./KayKit_Adventurers_2.0_FREE/Characters/gltf/${modelFile}`, import.meta.url).href
    : null;

  if (!url) return null;

  const { scene } = useGLTF(url) as any;
  // center and scale the model appropriately
  const mesh = scene.clone();
  mesh.scale.set(0.45, 0.45, 0.45);

  return <primitive object={mesh} />;
}

