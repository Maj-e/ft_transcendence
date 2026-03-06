import React, { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { CharacterModel } from "../Game/PlayerMesh";
import type { CharacterClass } from "../Game/types";
import { CLASS_DEFAULT_WEAPON } from "../Game/weaponLoader";
import "./HeroModelViewer.css";
export default function HeroModelViewer({ classType }: { classType: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const resolvedClass = classType as CharacterClass;
  const defaultWeaponId = CLASS_DEFAULT_WEAPON[resolvedClass];
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);
      setSize((s) => (s.width === width && s.height === height ? s : { width, height }));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const ready = size.width > 0 && size.height > 0;
  return (
    <div ref={containerRef} className="hero-model-viewer">
      {ready ? (
        <Suspense fallback={<div style={{ color: '#ddd' }}>Loading model...</div>}>
        <Canvas orthographic camera={{ zoom: 140, position: [0, 1.8, 2] }} style={{ width: '100%', height: '100%' }}>
          <ambientLight intensity={0.9} />
          <directionalLight intensity={0.8} position={[5, 10, 5]} />
          <group position={[0, -0.55, 0]} rotation={[0, 0, 0]} scale={classType === 'barbarian' ? 0.6 : 1}>
            <CharacterModel classType={resolvedClass} isEnemy={false} animState={'idle'} weaponId={defaultWeaponId} />
          </group>
          <OrbitControls
            enablePan={false}
            enableZoom={false}
            enableRotate={true}
            autoRotate
            autoRotateSpeed={0}
            minPolarAngle={Math.PI / 2}
            maxPolarAngle={Math.PI / 2}
          />
        </Canvas>
        </Suspense>
      ) : (
        <div style={{ color: '#ddd' }}>Loading model...</div>
      )}
    </div>
  );
}
