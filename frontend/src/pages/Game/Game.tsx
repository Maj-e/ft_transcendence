import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

function SimpleBox() {
  return (
    <mesh>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial color="red" />
    </mesh>
  );
}

export default function Game() {
  return (
    <div style={{ width: "100vw", height: "100vh", backgroundColor: "white" }}>
      {/* White background to ensure CSS loads */}
      <Canvas>
        {/* Strong lights */}
        <ambientLight intensity={1} />
        <directionalLight position={[2, 5, 2]} intensity={2} />

        <SimpleBox />

        <OrbitControls />
      </Canvas>
    </div>
  );
}
