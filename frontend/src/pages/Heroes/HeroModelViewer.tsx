import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { CharacterModel } from "../Game/PlayerMesh";
import "./HeroModelViewer.css";

interface HeroModelViewerProps {
  classType: string;
  weaponId?: string | null;
}

export default function HeroModelViewer({ classType, weaponId = null }: HeroModelViewerProps) {
  return (
    <div className="hero-model-viewer">
      <Suspense fallback={<div style={{ color: '#ddd' }}>Loading model...</div>}>
        <Canvas
          orthographic
          camera={{ zoom: 140, position: [0, 1.8, 2] }}
          dpr={[1, 2]}
          resize={{ debounce: { resize: 0, scroll: 0 } }}
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <ambientLight intensity={0.9} />
          <directionalLight intensity={0.8} position={[5, 10, 5]} />
          <group position={[0, -0.55, 0]} rotation={[0, 0, 0]} scale={classType === 'barbarian' ? 0.6 : 1}>
            <CharacterModel classType={classType as any} isEnemy={false} animState={'idle'} weaponId={weaponId} />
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
    </div>
  );
}