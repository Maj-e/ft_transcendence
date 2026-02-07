import { movePlayer } from "./Actions";

import { Player, drawPlayer } from "./Player";
import { handleStart as handleStartExternal } from "./Start";



// (No helper visual components required for square-only mode)

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useState, useMemo, useEffect } from "react";
import { Board, SquareCellId, CellId } from "./Boards";


type PlayerNameFormProps = { onSubmit: (name: string) => void };

function PlayerNameForm({ onSubmit }: PlayerNameFormProps) {
  const [inputValue, setInputValue] = useState("");
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) onSubmit(inputValue.trim());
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
  const [selectedCell, setSelectedCell] = useState<CellId | null>(null);
  const [player, setPlayer] = useState<Player | null>(null);
  const [playerSelected, setPlayerSelected] = useState(false);
  // Centralized grid parameters
  const gridSize = 20;
  const cellSize = 1;

  // Compute camera position so the full board fits in view using FOV and aspect
  const fov = 50; // degrees
  const [cameraPos, setCameraPos] = useState<[number, number, number]>(() => [0, 10, 20]);
  useEffect(() => {
    function computeAndSet() {
      const boardSize = gridSize * cellSize;
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      const fovRad = (fov * Math.PI) / 180;
      // Use only the horizontal fit (side facing the camera) so we don't push the camera
      // too far back. This treats the board width as the relevant dimension.
      const fovHRad = 2 * Math.atan(Math.tan(fovRad / 2) * aspect);
      const dH = (boardSize / 2) / Math.tan(fovHRad / 2);
      // Reduce margin slightly so the camera is closer and the board appears larger
      const dRequired = dH * 0.90; // slightly less than exact fit
      // Place camera a bit above and slightly behind that required distance (closer than before)
      const y = Math.max(3, dRequired * 0.4);
      const z = Math.max(7, dRequired * 0.95);
      setCameraPos([0, y, z]);
    }
    computeAndSet();
    window.addEventListener('resize', computeAndSet);
    return () => window.removeEventListener('resize', computeAndSet);
  }, [gridSize, cellSize]);

  // Permite deseleccionar si se hace click sobre la ya seleccionada
  function isSquareCellId(cell: any): cell is SquareCellId {
    return cell && typeof cell === "object" && "x" in cell && "y" in cell;
  }

  const handleCellClick = (cell: SquareCellId) => {
    // ¿Está seleccionada la casilla del jugador?
    console.log('[handleCellClick] cell:', cell, 'player:', player, 'playerSelected:', playerSelected);
    let isPlayerCell = false;
    if (player) {
      if (player.type === "square" && isSquareCellId(cell) && cell.x === player.cellX && cell.y === player.cellY) {
        isPlayerCell = true;
      }
    }
    if (playerSelected && player && !isPlayerCell) {
      // Mover jugador a la nueva casilla y deseleccionar
      console.log('[handleCellClick] Attempting to move player to', cell);
      setPlayer(movePlayer(player, cell));
      setPlayerSelected(false);
      setSelectedCell(null);
    } else if (isPlayerCell) {
      // Si ya estaba seleccionado, unclick para deseleccionar
      if (playerSelected) {
        console.log('[handleCellClick] Player cell clicked again -> deselect');
        setPlayerSelected(false);
        setSelectedCell(null);
      } else {
        console.log('[handleCellClick] Player cell selected, enabling movement');
        setPlayerSelected(true);
        setSelectedCell(cell);
      }
    } else {
      setPlayerSelected(false);
      setSelectedCell(cell);
    }
  };


  const handleStart = (name: string) => {
    const result = handleStartExternal(name, gridSize);
    setPlayerName(result.playerName);
    setSelectedCell(result.selectedCell);
    setPlayer(result.player);
  };

  return (
    <div style={{ width: "100vw", height: "100vh", backgroundColor: "blue", display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div style={{ width: 800, height: 500, border: "2px solid #222", borderRadius: 10, background: "#eee", boxShadow: "0 0 10px #aaa", display: "flex", justifyContent: "center", alignItems: "center" }}>
        {!playerName ? (
          <PlayerNameForm onSubmit={handleStart} />
        ) : (
          <Canvas camera={{ position: cameraPos, fov }} shadows style={{ background: '#cce6ff' }} onPointerMissed={() => { setPlayerSelected(false); setSelectedCell(null); }}>
            <ambientLight intensity={0.7} />
            <directionalLight position={[10, 20, 10]} intensity={1.2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
            <>
              <Board size={gridSize} cellSize={cellSize} selectedCell={selectedCell as SquareCellId | null} onCellClick={handleCellClick} />
              {player && drawPlayer(player, gridSize, cellSize)}
            </>
            <OrbitControls target={[0, 0, 0]} maxPolarAngle={Math.PI / 2.2} minDistance={2} maxDistance={Math.max(60, gridSize * cellSize * 3)} /*zoomToCursor={true}*/ />
          </Canvas>
        )}
      </div>
    </div>
  );
}

