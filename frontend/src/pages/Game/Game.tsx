import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

/*function SimpleBox() {
  return (
    <mesh position={[0, 0, 0]}>
      <boxGeometry args={[5, 3.5, 3]} />
      <meshStandardMaterial color="red" />
    </mesh>
  );
}*/

import { useState } from "react";

type PlayerNameFormProps = {
  onSubmit: (name: string) => void;
};

function PlayerNameForm({ onSubmit }: PlayerNameFormProps) {
  const [inputValue, setInputValue] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSubmit(inputValue.trim());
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
      <button type="submit" style={{ padding: "8px 24px", fontSize: 18, borderRadius: 6, background: "#b00", color: "white", border: "none" }}>
        Entrar
      </button>
    </form>
  );
}

export default function Game() {
  const [playerName, setPlayerName] = useState("");

  return (
    <div style={{ width: "100vw", height: "100vh", backgroundColor: "blue", display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div style={{ width: 800, height: 500, border: "2px solid #222", borderRadius: 10, background: "#eee", boxShadow: "0 0 10px #aaa", display: "flex", justifyContent: "center", alignItems: "center" }}>
        {!playerName ? (
          <PlayerNameForm onSubmit={setPlayerName} />
        ) : (
          <Canvas>
            <ambientLight intensity={1} />
            <directionalLight position={[2, 5, 2]} intensity={2} />
            <OrbitControls />
          </Canvas>
        )}
      </div>
    </div>
  );
}
