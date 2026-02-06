// Línea vertical amarilla en el centro de la escena
function VerticalLine({ yStart = -1, yEnd = 1, x = 0, z = 0, color = "yellow", thickness = 0.05 }) {
  const height = yEnd - yStart;
  return (
    <mesh position={[x, yStart + height / 2, z]}>
      <boxGeometry args={[thickness, height, thickness]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Board, TriangleBoardEquilateral, TriangleCell } from "./Boards";
import { useState } from "react";


type PlayerNameFormProps = {
  onSubmit: (name: string, boardShape: "square" | "triangle") => void;
};

function PlayerNameForm({ onSubmit }: PlayerNameFormProps) {
  const [inputValue, setInputValue] = useState("");
  const [shape, setShape] = useState<"square" | "triangle">("square");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSubmit(inputValue.trim(), shape);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ background: "white", padding: 32, borderRadius: 12, boxShadow: "0 0 16px #ccc", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <h2 style={{ marginBottom: 16 }}>¡Bienvenido al juego!</h2>
      <label htmlFor="playerName" style={{ marginBottom: 8 }}>Introduce tu nombre de jugador:</label>
      <input
        id="playerName"
        type="text"
        value={inputValue}
        onChange={e => setInputValue(e.target.value)}
        style={{ padding: 8, fontSize: 18, borderRadius: 6, border: "1px solid #aaa", marginBottom: 16, width: 220 }}
        autoFocus
      />
      <label style={{ marginBottom: 8 }}>Forma del tablero:</label>
      <select value={shape} onChange={e => setShape(e.target.value as "square" | "triangle")}
        style={{ padding: 8, fontSize: 16, borderRadius: 6, border: "1px solid #aaa", marginBottom: 16, width: 220 }}>
        <option value="square">Cuadrado</option>
        <option value="triangle">Triangular</option>
      </select>
      <button type="submit" style={{ padding: "8px 24px", fontSize: 18, borderRadius: 6, background: "#b00", color: "white", border: "none" }}>
        Entrar
      </button>
    </form>
  );
}

export default function Game() {
  const [playerName, setPlayerName] = useState("");
  const [boardShape, setBoardShape] = useState<"square" | "triangle">("square");
  const [selectedCell, setSelectedCell] = useState(null);

  const handleStart = (name: string, shape: "square" | "triangle") => {
    setPlayerName(name);
    setBoardShape(shape);
    setSelectedCell(null);
  };

  return (
    <div style={{ width: "100vw", height: "100vh", backgroundColor: "blue", display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div style={{ width: 800, height: 500, border: "2px solid #222", borderRadius: 10, background: "#eee", boxShadow: "0 0 10px #aaa", display: "flex", justifyContent: "center", alignItems: "center" }}>
        {/*!playerName ? (
          <PlayerNameForm onSubmit={handleStart} />
        ) : */(
          <Canvas camera={{ position: [0, 10, 20], fov: 50 }} shadows style={{ background: '#cce6ff' }}>
            <ambientLight intensity={0.7} />
            <directionalLight position={[10, 20, 10]} intensity={1.2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
            {/*boardShape === "square" ?
              <Board selectedCell={selectedCell} onCellClick={setSelectedCell} />
              :*/ <>
              <VerticalLine yStart={-0.7} yEnd={0.7} x={0} z={0} color="yellow" thickness={0.06} />
              <VerticalLine yStart={-0.7} yEnd={0.7} x={0} z={0} color="yellow" thickness={0.02} />
              <TriangleBoardEquilateral selectedCell={selectedCell} onCellClick={setSelectedCell} />
            </>}
            <OrbitControls target={[0, 0, 0]} maxPolarAngle={Math.PI / 2.2} minDistance={2} maxDistance={60} />
          </Canvas>
        )}
      </div>
    </div>
  );
}

