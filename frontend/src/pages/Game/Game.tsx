/**
 * Game.tsx — Main game orchestrator.
 *
 * Phase flow:  nameEntry → classSelect → playing → gameOver
 * Creates a GameEngine instance and connects all UI components.
 *
 * Future: replace GameEngine calls with real socket/API events.
 */

import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useState, useEffect, useRef, useMemo, useCallback } from 'react';

/* Game modules */
import type {
  Position,
  CharacterClass,
  GamePlayer,
  GameState,
  GamePhase,
} from './types';
import { THEME, DEFAULT_GRID_SIZE } from './types';

import { GameEngine } from './GameEngine';
import { Board } from './Boards';
import { PlayerMesh } from './PlayerMesh';
import ClassSelect from './ClassSelect';
import PanelPlayer from './PanelPlayer';
import ActionPanel from './ActionPanel';
import CombatLog from './CombatLog';
import { TurnBanner, ActionBar, TurnOrder } from './HUD';

/* ──────────────────────────────────────────────
 * Constants
 * ────────────────────────────────────────────── */

const GRID_SIZE = DEFAULT_GRID_SIZE;
const CELL_SIZE = 1;
const FOV = 50;
const NUM_ENEMIES = 3;
const AI_DELAY_MS = 400;

/* ──────────────────────────────────────────────
 * Name entry form
 * ────────────────────────────────────────────── */

function PlayerNameForm({ onSubmit }: { onSubmit: (name: string) => void }) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) onSubmit(value.trim());
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      background: THEME.bgGradient,
      fontFamily: "'Segoe UI', sans-serif",
    }}>
      <form
        onSubmit={handleSubmit}
        style={{
          background: THEME.panelBg,
          border: `1px solid ${THEME.panelBorder}`,
          borderRadius: 14,
          padding: '40px 48px',
          boxShadow: THEME.panelShadow,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <h1 style={{ color: THEME.gold, fontSize: 28, fontWeight: 700, margin: 0, letterSpacing: 2 }}>
          ⚔ Arena of Legends
        </h1>
        <p style={{ color: THEME.textSecondary, fontSize: 13, margin: 0 }}>
          Enter your name, hero.
        </p>
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Your name..."
          autoFocus
          style={{
            padding: '10px 16px',
            fontSize: 16,
            borderRadius: 8,
            border: `1px solid ${THEME.panelBorder}`,
            background: 'rgba(0,0,0,0.3)',
            color: THEME.parchment,
            width: 240,
            outline: 'none',
            textAlign: 'center',
          }}
        />
        <button
          type="submit"
          disabled={!value.trim()}
          style={{
            padding: '10px 36px',
            background: value.trim() ? `linear-gradient(135deg, ${THEME.gold}, ${THEME.goldLight})` : '#444',
            border: 'none',
            borderRadius: 8,
            color: THEME.bg,
            fontSize: 15,
            fontWeight: 700,
            cursor: value.trim() ? 'pointer' : 'not-allowed',
            letterSpacing: 1,
          }}
        >
          Continue
        </button>
      </form>
    </div>
  );
}

/* ──────────────────────────────────────────────
 * Camera position computation
 * ────────────────────────────────────────────── */

function computeCameraPos(gridSize: number): [number, number, number] {
  const boardSize = gridSize * CELL_SIZE;
  const aspect = typeof window !== 'undefined' ? window.innerWidth / Math.max(1, window.innerHeight) : 1.6;
  const fovRad = (FOV * Math.PI) / 180;
  const fovHRad = 2 * Math.atan(Math.tan(fovRad / 2) * aspect);
  const dH = (boardSize / 2) / Math.tan(fovHRad / 2);
  const d = dH * 0.85;
  return [0, Math.max(4, d * 0.45), Math.max(8, d * 0.9)];
}

/* ══════════════════════════════════════════════
 * MAIN COMPONENT
 * ══════════════════════════════════════════════ */

export default function Game() {
  /* Phase management */
  const [phase, setPhase] = useState<GamePhase>('nameEntry');
  const [playerName, setPlayerName] = useState('');

  /* Engine instance (persists across renders). */
  const engineRef = useRef<GameEngine | null>(null);

  /* Game state (synced from engine events). */
  const [gameState, setGameState] = useState<GameState | null>(null);

  /* UI state */
  const [selectedPlayerId, setSelectedPlayerId] = useState<number | null>(null);
  const [actionTarget, setActionTarget] = useState<GamePlayer | null>(null);
  const [actionTargetPos, setActionTargetPos] = useState<{ x: number; y: number } | null>(null);
  const [aiTurnActive, setAiTurnActive] = useState(false);

  /* Camera */
  const [cameraPos, setCameraPos] = useState<[number, number, number]>(() => computeCameraPos(GRID_SIZE));

  useEffect(() => {
    const handleResize = () => setCameraPos(computeCameraPos(GRID_SIZE));
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  /* ── Human player reference ── */
  const humanPlayer = useMemo(() => {
    return gameState?.players.find((p) => !p.isAI && p.alive) ?? null;
  }, [gameState]);

  /* ── Current player (whose turn it is) ── */
  const currentPlayer = useMemo(() => {
    if (!gameState) return null;
    const alive = gameState.players.filter((p) => p.alive);
    return alive[gameState.currentTurnIndex % alive.length] ?? null;
  }, [gameState]);

  const isPlayerTurn = Boolean(currentPlayer && humanPlayer && currentPlayer.id === humanPlayer.id);
  const isGameOver = gameState?.phase === 'gameOver';

  /* ── Selected player details ── */
  const selectedPlayer = useMemo(() => {
    return gameState?.players.find((p) => p.id === selectedPlayerId) ?? null;
  }, [gameState, selectedPlayerId]);

  /* ── Auto-select the human player when it's their turn ── */
  useEffect(() => {
    if (isPlayerTurn && humanPlayer && !aiTurnActive) {
      setSelectedPlayerId(humanPlayer.id);
    }
  }, [isPlayerTurn, humanPlayer?.id, aiTurnActive]);

  /* ── Movement & attack ranges (always shown on player turn) ── */
  const moveCells = useMemo(() => {
    if (!engineRef.current || !humanPlayer || !isPlayerTurn) return [];
    return engineRef.current.getMovementRange(humanPlayer.id);
  }, [gameState, humanPlayer, isPlayerTurn]);

  const attackCells = useMemo(() => {
    if (!engineRef.current || !humanPlayer || !isPlayerTurn) return [];
    return engineRef.current.getAttackRange(humanPlayer.id);
  }, [gameState, humanPlayer, isPlayerTurn]);

  /* ── Engine callback ── */
  const onEngineStateChange = useCallback((state: GameState) => {
    setGameState(state);
  }, []);

  /* ── Start game ── */
  const startGame = useCallback((classType: CharacterClass) => {
    const engine = new GameEngine(GRID_SIZE);
    engine.onStateChange(onEngineStateChange);

    /* Add human player. */
    engine.addPlayer(playerName, classType, false);

    /* Add AI enemies. */
    engine.spawnEnemies(NUM_ENEMIES);

    /* Start the game (sorts by initiative). */
    engine.startGame();

    engineRef.current = engine;
    setGameState(engine.getSnapshot());
    setPhase('playing');
  }, [playerName, onEngineStateChange]);

  /* ── AI turn loop ── */
  const runAITurns = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine) return;

    setAiTurnActive(true);
    let guard = 0;

    /* Keep running AI turns until it's the human's turn or game over. */
    while (guard < 20) {
      guard++;
      const cur = engine.getCurrentPlayer();
      if (!cur || !cur.isAI || engine.state.phase === 'gameOver') break;
      await engine.executeAITurn(AI_DELAY_MS);
      setGameState(engine.getSnapshot());
    }

    setAiTurnActive(false);
    setGameState(engine.getSnapshot());
  }, []);

  /* Trigger AI turns whenever it becomes an AI player's turn. */
  useEffect(() => {
    if (!currentPlayer || !gameState || isGameOver || aiTurnActive) return;
    if (currentPlayer.isAI) {
      runAITurns();
    }
  }, [currentPlayer?.id, isGameOver]);

  /* ── Player actions ── */

  const handleEndTurn = useCallback(() => {
    if (!engineRef.current || !isPlayerTurn) return;
    setSelectedPlayerId(null);
    setActionTarget(null);
    engineRef.current.endTurn();
    setGameState(engineRef.current.getSnapshot());
  }, [isPlayerTurn]);

  const handleCellClick = useCallback((cell: Position) => {
    const engine = engineRef.current;
    if (!engine || !humanPlayer || !isPlayerTurn || aiTurnActive) return;

    /* If human's own cell → just confirm selection (already auto-selected). */
    if (cell.x === humanPlayer.position.x && cell.y === humanPlayer.position.y) {
      setSelectedPlayerId(humanPlayer.id);
      setActionTarget(null);
      return;
    }

    /* Check if clicked on another player → show action panel. */
    const clickedPlayer = engine.getPlayerAt(cell);
    if (clickedPlayer && clickedPlayer.id !== humanPlayer.id) {
      setActionTarget(clickedPlayer);
      setActionTargetPos({ x: cell.x, y: cell.y });
      return;
    }

    /* Any empty cell on player turn → try to move there. */
    const moveResult = engine.movePlayer(humanPlayer.id, cell);
    if (moveResult.success) {
      setGameState(engine.getSnapshot());
      setActionTarget(null);
      /* Keep selected so player can still attack after moving. */
    }
  }, [humanPlayer, isPlayerTurn, aiTurnActive]);

  const handlePlayerMeshClick = useCallback((player: GamePlayer) => {
    const engine = engineRef.current;
    if (!engine || !humanPlayer || aiTurnActive) return;

    if (player.id === humanPlayer.id) {
      /* Clicking own model — just confirm selection. */
      setSelectedPlayerId(humanPlayer.id);
      setActionTarget(null);
    } else if (player.alive && isPlayerTurn) {
      /* Clicking enemy — check if can attack directly. */
      const validTargets = engine.getValidTargets(humanPlayer.id);
      const canHit = validTargets.some((t) => t.id === player.id);
      if (canHit) {
        /* Direct attack — skip popup for faster gameplay. */
        engine.attackPlayer(humanPlayer.id, player.id);
        setGameState(engine.getSnapshot());
        setActionTarget(null);
      } else {
        /* Out of range — show info panel. */
        setActionTarget(player);
      }
    } else if (player.alive) {
      /* Not player turn — just show info. */
      setActionTarget(player);
    }
  }, [humanPlayer, aiTurnActive, isPlayerTurn]);

  const handleAttack = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || !humanPlayer || !actionTarget || !isPlayerTurn) return;
    engine.attackPlayer(humanPlayer.id, actionTarget.id);
    setGameState(engine.getSnapshot());
    setActionTarget(null);
  }, [humanPlayer, actionTarget, isPlayerTurn]);

  const handleRestart = useCallback(() => {
    engineRef.current = null;
    setGameState(null);
    setSelectedPlayerId(null);
    setActionTarget(null);
    setPhase('classSelect');
  }, []);

  /* Can the human attack the currently viewed target? */
  const canAttackTarget = useMemo(() => {
    if (!engineRef.current || !humanPlayer || !actionTarget || !isPlayerTurn) return false;
    const validTargets = engineRef.current.getValidTargets(humanPlayer.id);
    return validTargets.some((t) => t.id === actionTarget.id);
  }, [humanPlayer, actionTarget, isPlayerTurn, gameState]);

  /* ──────────────────────────────────────────────
   * RENDER
   * ────────────────────────────────────────────── */

  /* Phase: Name Entry */
  if (phase === 'nameEntry') {
    return (
      <PlayerNameForm
        onSubmit={(name) => {
          setPlayerName(name);
          setPhase('classSelect');
        }}
      />
    );
  }

  /* Phase: Class Selection */
  if (phase === 'classSelect') {
    return <ClassSelect playerName={playerName} onSelect={startGame} />;
  }

  /* Phase: Playing / Game Over */
  const players = gameState?.players.filter((p) => p.alive) ?? [];
  const selectedCell = selectedPlayerId === humanPlayer?.id ? humanPlayer?.position ?? null : null;

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: THEME.bg,
      display: 'flex',
      position: 'relative',
      overflow: 'hidden',
      fontFamily: "'Segoe UI', sans-serif",
    }}>
      {/* ── Left sidebar: Player panel ── */}
      <div style={{
        position: 'absolute',
        top: 52,
        left: 12,
        zIndex: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}>
        <PanelPlayer player={humanPlayer} />
        <TurnOrder
          players={gameState?.players ?? []}
          currentPlayerId={currentPlayer?.id ?? null}
        />
      </div>

      {/* ── 3D Canvas (center) ── */}
      <Canvas
        camera={{ position: cameraPos, fov: FOV }}
        shadows
        style={{ background: '#0d0a06', flex: 1 }}
        onPointerMissed={() => {
          setSelectedPlayerId(null);
          setActionTarget(null);
        }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[10, 20, 10]}
          intensity={1.4}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <hemisphereLight
          args={['#b0a080', '#2d2d1a', 0.4]}
        />

        <Board
          gridSize={GRID_SIZE}
          cellSize={CELL_SIZE}
          selectedCell={selectedCell}
          moveCells={moveCells}
          attackCells={attackCells}
          onCellClick={handleCellClick}
        />

        {/* Render all alive players. */}
        {players.map((p) => (
          <PlayerMesh
            key={p.id}
            player={p}
            gridSize={GRID_SIZE}
            cellSize={CELL_SIZE}
            isSelected={p.id === selectedPlayerId}
            isCurrentTurn={p.id === currentPlayer?.id}
            onClick={() => handlePlayerMeshClick(p)}
          />
        ))}

        <OrbitControls
          target={[0, 0, 0]}
          maxPolarAngle={Math.PI / 2.2}
          minDistance={3}
          maxDistance={Math.max(40, GRID_SIZE * CELL_SIZE * 2.5)}
        />
      </Canvas>

      {/* ── Right sidebar: Combat log ── */}
      <div style={{
        position: 'absolute',
        top: 52,
        right: 12,
        zIndex: 20,
      }}>
        <CombatLog entries={gameState?.log ?? []} />
      </div>

      {/* ── HUD overlays ── */}
      <TurnBanner
        currentPlayer={currentPlayer}
        turnNumber={gameState?.turnNumber ?? 0}
        isPlayerTurn={isPlayerTurn}
        isGameOver={isGameOver}
        winner={gameState?.winner ?? null}
      />

      <ActionBar
        isPlayerTurn={isPlayerTurn && !aiTurnActive}
        isGameOver={isGameOver}
        onEndTurn={handleEndTurn}
        onRestart={handleRestart}
        selectedPlayerId={selectedPlayerId}
        humanPlayer={humanPlayer}
      />

      {/* ── Action panel (click-on-unit popup) ── */}
      <ActionPanel
        target={actionTarget}
        canAttack={canAttackTarget}
        onAttack={handleAttack}
        onClose={() => setActionTarget(null)}
        screenPos={null /* TODO: convert 3D to screen coords */}
      />

      {/* ── AI turn overlay ── */}
      {aiTurnActive && (
        <div style={{
          position: 'absolute',
          bottom: 60,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(30,20,10,0.85)',
          border: `1px solid ${THEME.panelBorder}`,
          borderRadius: 8,
          padding: '8px 20px',
          color: '#ff8888',
          fontSize: 13,
          fontWeight: 600,
          zIndex: 25,
          letterSpacing: 0.5,
        }}>
          Enemy is thinking...
        </div>
      )}
    </div>
  );
}
