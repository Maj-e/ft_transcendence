import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { CharacterModel } from "../Game/PlayerMesh";

export default function HeroModelViewer({ classType }: { classType: string }) {
  return (
    <div style={{ width: 140, height: 140 }}>
      <Suspense fallback={<div style={{ color: '#ddd' }}>Loading model...</div>}>
        <Canvas orthographic camera={{ zoom: 60, position: [0, 1.2, 2] }} style={{ borderRadius: 12 }}>
          <ambientLight intensity={0.9} />
          <directionalLight intensity={0.8} position={[5, 10, 5]} />
          {/* Reuse the in-game CharacterModel for a faithful preview */}
          <CharacterModel classType={classType as any} isEnemy={false} animState={'idle'} />
          <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.8} />
        </Canvas>
      </Suspense>
    </div>
  );
}
