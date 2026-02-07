import { computePath } from "./Actions";

import { Player, PlayerMesh } from "./Player";
import PanelPlayer from "./PanelPlayer";
import { createGame, joinGame } from "../../lib/api";
import { getSocket } from "../../lib/socket";



// (No helper visual components required for square-only mode)

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useState, useEffect, useRef } from "react";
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
  const [gridSize, setGridSize] = useState<number>(13);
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
      // iniciar movimiento animado hacia la nueva casilla (optimista) y notificar al backend
      if (!player) return;
      if (!isSquareCellId(cell)) return;
      if ((player.cellX === cell.x && player.cellY === cell.y) || movingRef.current) {
        // ya en la misma casilla o ya moviéndose
        return;
      }
      console.log('[handleCellClick] Starting optimistic move to', cell);
      const start = { x: player.cellX, y: player.cellY } as SquareCellId;
      const path = computePath(start, cell, gridSize);
      if (path.length <= 1) {
        setPlayerSelected(false);
        setSelectedCell(null);
        return;
      }
      // Lock movement immediately to avoid races from rapid clicks
      movingRef.current = true;
      setAnimatedPos(cellToWorld(start));
      updateMovingPath(path);
      setPlayerSelected(false);
      setSelectedCell(null);

      // Emit move request to server (non-blocking)
      try {
        const socket = getSocket();
        // record expected end time so we can avoid premature snaps
        lastMoveRequestAt.current = Date.now();
        const totalDuration = (path.length - 1) * MOVE_STEP_MS;
        expectedMoveEndAt.current = Date.now() + totalDuration + 80; // small slack
        socket.emit("move", { playerId: (player as any).id, target: { x: cell.x, y: cell.y } });
      } catch (err) {
        console.error("Failed to emit move", err);
      }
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

  // Animation state for path movement
  const [movingPath, setMovingPath] = useState<SquareCellId[] | null>(null);
  const [animatedPos, setAnimatedPos] = useState<[number, number] | null>(null);
  const movingPathRef = useRef<SquareCellId[] | null>(null);
  // wrapper to keep ref in sync with state to avoid stale closures in socket handlers
  function updateMovingPath(p: SquareCellId[] | null) {
    movingPathRef.current = p;
    setMovingPath(p);
  }
  const movingRef = useRef<boolean>(false);
  const rafRef = useRef<number | null>(null);
  const lastMoveRequestAt = useRef<number | null>(null);
  const expectedMoveEndAt = useRef<number | null>(null);
  const MOVE_STEP_MS = 180;

  // helper: convert cell indices to world coords [x, z]
  function cellToWorld(cell: SquareCellId): [number, number] {
    const offset = (gridSize * cellSize) / 2 - cellSize / 2;
    return [cell.x * cellSize - offset, cell.y * cellSize - offset];
  }

  // Drive the animation when movingPath is set
  useEffect(() => {
    console.log('[movement effect] entering effect, movingPath=', movingPath, 'player=', player);
    if (!movingPath || movingPath.length <= 1) {
      movingRef.current = false;
      setAnimatedPos(null);
      console.log('[movement effect] nothing to do, exiting');
      return;
    }
    movingRef.current = true;
    const stepMs = MOVE_STEP_MS; // ms per cell
    let baseTime: number | null = null;

    function frame(now: number) {
      if (baseTime === null) baseTime = now;
      if (!movingPath) {
        console.log('[movement frame] movingPath became null, cancelling');
        movingRef.current = false;
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        return;
      }
      const elapsed = now - (baseTime as number);
      const totalSteps = movingPath.length - 1;
      const totalDuration = totalSteps * stepMs;
      // debug
      //console.log('[movement frame] elapsed', elapsed, 'totalDuration', totalDuration);
      if (elapsed >= totalDuration) {
        // finish: set player to final cell
        const last = movingPath[movingPath.length - 1];
        console.log('[movement frame] finishing movement at', last);
        setPlayer((prev) => prev ? { ...prev, cellX: last.x, cellY: last.y } : prev);
        setAnimatedPos(cellToWorld(last));
        updateMovingPath(null);
        movingRef.current = false;
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        return;
      }
      const stepIndex = Math.floor(elapsed / stepMs);
      const t = (elapsed - stepIndex * stepMs) / stepMs;
      if (stepIndex < 0 || stepIndex + 1 >= movingPath.length) {
        console.warn('[movement frame] stepIndex out of range', { stepIndex, movingPathLength: movingPath.length, elapsed, totalDuration, baseTime });
        // Safely finish movement to last cell
        const lastSafe = movingPath[movingPath.length - 1];
        setPlayer((prev) => prev ? { ...prev, cellX: lastSafe.x, cellY: lastSafe.y } : prev);
        setAnimatedPos(cellToWorld(lastSafe));
        updateMovingPath(null);
        movingRef.current = false;
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        return;
      }
      const a = movingPath[stepIndex];
      const b = movingPath[stepIndex + 1];
      if (!a || !b) {
        console.warn('[movement frame] missing a/b', { stepIndex, a, b, movingPath });
        // defensive fallback: cancel animation
        updateMovingPath(null);
        movingRef.current = false;
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        return;
      }
      const wa = cellToWorld(a);
      const wb = cellToWorld(b);
      const ix = wa[0] * (1 - t) + wb[0] * t;
      const iz = wa[1] * (1 - t) + wb[1] * t;
      // debug occasionally
      if (stepIndex % 3 === 0) console.log('[movement frame] step', stepIndex, 't', t.toFixed(2), 'a', a, 'b', b);
      setAnimatedPos([ix, iz]);
      // When crossing the integer boundary, update logical player cell so other logic sees position
      if (t > 0.5) {
        // optimistic update to midway cell
        setPlayer((prev) => prev ? { ...prev, cellX: b.x, cellY: b.y } : prev);
      } else {
        setPlayer((prev) => prev ? { ...prev, cellX: a.x, cellY: a.y } : prev);
      }
      rafRef.current = requestAnimationFrame(frame);
    }

    rafRef.current = requestAnimationFrame(frame);
    return () => {
      console.log('[movement effect] cleanup: cancelling RAF and clearing movingRef');
      movingRef.current = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [movingPath]);


  const playerIdRef = useRef<number | null>(null);

  const handleStart = async (name: string) => {
    // Optimistic UI: set name and local player immediately to avoid slow button
    setPlayerName(name);
    const x = Math.floor(Math.random() * gridSize);
    const y = Math.floor(Math.random() * gridSize);
    const localPlayer: Player = { type: "square", cellX: x, cellY: y };
    setSelectedCell(null);
    setPlayer(localPlayer);
    try {
      // create a game and join it (simple flow). If you have an existing gameId, skip createGame.
      const created = await createGame(gridSize);
      if (created?.map && Array.isArray(created.map)) {
        setGridSize(created.map.length);
      }
      const join = await joinGame(created.gameId, { name, class: "ranger" });
      const joinedPlayer = join.player;
      if (joinedPlayer) {
        setPlayer(joinedPlayer);
        playerIdRef.current = joinedPlayer?.id ?? null;
      }

      // connect socket and listen for updates
      const socket = getSocket();
      const onGameState = (state: any) => {
        if (!state) return;
        const pid = playerIdRef.current;
        if (!pid) return;
        const updated = (state.players || []).find((p: any) => p.id === pid) ?? null;
        if (!updated) return;
        // If we recently requested a move, avoid reacting to premature server state
        try {
          if (expectedMoveEndAt.current && Date.now() < expectedMoveEndAt.current) {
            // still within expected animation window — if server confirms our destination, accept; otherwise ignore for now
            if (movingPathRef.current && movingPathRef.current.length > 0) {
              const dest = movingPathRef.current[movingPathRef.current.length - 1];
              if (dest.x === updated.cellX && dest.y === updated.cellY) {
                setPlayer((prev) => ({ ...prev, ...updated } as any));
              }
              return;
            }
            // no movingPath but server arrived early — ignore until animation window passes
            return;
          }
          // If we are currently animating a path, and the server confirms the same destination,
          // allow the animation to finish instead of snapping immediately.
          if (movingPathRef.current && movingPathRef.current.length > 0) {
            const dest = movingPathRef.current[movingPathRef.current.length - 1];
            if (dest.x === updated.cellX && dest.y === updated.cellY) {
              // server confirms our optimistic move — just update player info but keep animation
              setPlayer((prev) => ({ ...prev, ...updated } as any));
              return;
            }
            // otherwise server disagrees with our animation: cancel and snap
            updateMovingPath(null);
            setAnimatedPos(cellToWorld({ x: updated.cellX, y: updated.cellY }));
          } else {
            // no animation in progress — snap to server state
            setAnimatedPos(cellToWorld({ x: updated.cellX, y: updated.cellY }));
          }
        } catch (e) {
          // fallback: ensure player is updated
        }
        setPlayer(updated);
      };
      // avoid duplicate listeners
      try {
        socket.off("gameState");
      } catch (e) {}
      socket.on("gameState", onGameState);
      socket.on("connect_error", (err: any) => console.error('socket connect error', err));

      // cleanup on unmount
      const cleanup = () => {
        try {
          socket.off("gameState", onGameState);
        } catch (e) {}
      };
      // attach cleanup to window unload (best-effort)
      window.addEventListener("beforeunload", cleanup);
    } catch (err) {
      console.error("Failed to start/join game", err);
      // keep optimistic local player
    }
  };

  return (
    <div style={{ width: "100vw", height: "100vh", backgroundColor: "blue", display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div style={{ position: "relative", width: 800, height: 500, border: "2px solid #222", borderRadius: 10, background: "#eee", boxShadow: "0 0 10px #aaa", display: "flex", justifyContent: "center", alignItems: "center" }}>
        {!playerName ? (
          <PlayerNameForm onSubmit={handleStart} />
        ) : (
              <>
                {player && <PanelPlayer player={player} />}
                <Canvas camera={{ position: cameraPos, fov }} shadows style={{ background: '#cce6ff' }} onPointerMissed={() => { setPlayerSelected(false); setSelectedCell(null); }}>
            <ambientLight intensity={0.7} />
            <directionalLight position={[10, 20, 10]} intensity={1.2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
            <>
              <Board size={gridSize} cellSize={cellSize} selectedCell={selectedCell as SquareCellId | null} onCellClick={handleCellClick} />
              {player && <PlayerMesh player={player} size={gridSize} cellSize={cellSize} animatedPos={animatedPos} />}
            </>
            <OrbitControls target={[0, 0, 0]} maxPolarAngle={Math.PI / 2.2} minDistance={2} maxDistance={Math.max(60, gridSize * cellSize * 3)} /*zoomToCursor={true}*/ />
          </Canvas>
              </>
        )}
      </div>
    </div>
  );
}

