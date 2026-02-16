import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { CharacterModel } from "../Game/PlayerMesh";

export default function HeroModelViewer({ classType }: { classType: string }) {
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Suspense fallback={<div style={{ color: '#ddd' }}>Loading model...</div>}>
        <Canvas orthographic camera={{ zoom: 140, position: [0, 1.8, 2] }} style={{ width: '100%', height: '100%' }}>
          <ambientLight intensity={0.9} />
          <directionalLight intensity={0.8} position={[5, 10, 5]} />
          {/* Reuse the in-game CharacterModel for a faithful preview. Wrapped to center/tilt properly. */}
          {/* Set rotation to 0 so the character faces forward on initial load */}
          <group position={[0, -0.55, 0]} rotation={[0, 0, 0]}>
            <CharacterModel classType={classType as any} isEnemy={false} animState={'idle'} />
          </group>
          <OrbitControls
            enablePan={false}
            enableZoom={false}
            enableRotate={true}
            autoRotate
            autoRotateSpeed={0.6}
            minPolarAngle={Math.PI / 2}
            maxPolarAngle={Math.PI / 2}
          />
        </Canvas>
      </Suspense>
    </div>
  );
}
