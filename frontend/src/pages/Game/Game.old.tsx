/**
 * Game.tsx — Main game orchestrator.
 *
 * Phase flow:  nameEntry → classSelect → playing → gameOver
 *
 * Manages:
 *  • GameEngine instance
 *  • Per-player animation states (idle/walk/attack/hit/death)
 *  • Cell-by-cell walk lerp
 *  • Click-vs-drag detection (short click = action, long/drag = orbit camera)
 *  • Manual player selection (click your character to select, NOT auto-select)
 *  • Attack options popup on clicking an enemy
 */

import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from "react-router-dom";

/* ── Error Boundary — catches 3D / runtime rendering errors ── */
class CanvasErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: '' };
  }
  static getDerivedStateFromError(err: Error) {
    return { hasError: true, error: err.message || String(err) };
  }
  componentDidCatch(err: Error, info: React.ErrorInfo) {
    console.error('[CanvasErrorBoundary]', err, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ff6666', flexDirection: 'column', gap: 12, padding: 24, textAlign: 'center' }}>
          <h2 style={{ color: '#c4a35a', margin: 0 }}>⚠ Render Error</h2>
          <p style={{ maxWidth: 500, fontSize: 13, lineHeight: 1.5, opacity: 0.8 }}>{this.state.error}</p>
          <button onClick={() => this.setState({ hasError: false, error: '' })} style={{ padding: '8px 20px', background: '#c4a35a', border: 'none', borderRadius: 6, color: '#1a1a2e', fontWeight: 600, cursor: 'pointer' }}>Retry</button>
        </div>
      );
    }
    return this.props.children;
  }
}

/* Game modules */
import type {
  Position,
  CharacterClass,
  GamePlayer,
  GameState,
  GamePhase,
  GameMode,
  AttackResult,
  CombatLogEntry,
} from './types';
import { THEME, DEFAULT_GRID_SIZE, getMeleeAttack, getRangedAttack, getMagicAttack } from './types';
import { SPELLS } from './gameData';
import type { AnimState } from './PlayerMesh';
import { chebyshev, manhattan, orthogonalPath } from './Actions';

import { GameEngine } from './GameEngine';
import { Board } from './Boards';
import { PlayerMesh } from './PlayerMesh';
import ClassSelect from './ClassSelect';
import PanelPlayer from './PanelPlayer';
import ActionPanel from './ActionPanel';
import CombatLog from './CombatLog';
import { TurnBanner, ActionBar, TurnOrder } from './HUD';
import Collapsible from './Collapsible';
import ChatPanel from './ChatPanel';
import MedievalBg from './MedievalBg';
import WeaponsPanel from './WeaponsPanel';
import LobbyScreen from './LobbyScreen';
import InitiativeRoll from './InitiativeRoll';
import type { InitiativeRollData } from './InitiativeRoll';
import { useMultiplayer } from './useMultiplayer';

/* ──────────────────────────────────────────────
 * Constants
 * ────────────────────────────────────────────── */

const GRID_SIZE = DEFAULT_GRID_SIZE;
const CELL_SIZE = 1;
const FOV = 50;
const NUM_ENEMIES = 3;
const AI_DELAY_MS = 400;
/** Max pointer down duration (ms) to count as a "click" vs "drag". */
const CLICK_THRESHOLD_MS = 200;
/** Max pointer movement (px) to count as a "click" vs "drag". */
const CLICK_THRESHOLD_PX = 6;
/** Time per cell during walk animation (ms). */
const WALK_CELL_MS = 200;

/* ──────────────────────────────────────────────
 * SimpleZoom — scroll wheel zooms toward board center (0,0,0).
 * ────────────────────────────────────────────── */

function SimpleZoom({ controlsRef }: { controlsRef: React.RefObject<any> }) {
  const { camera, gl } = useThree();

  useEffect(() => {
    const canvas = gl.domElement;
    const handler = (e: WheelEvent) => {
      e.preventDefault();
      const controls = controlsRef.current;
      if (!controls) return;

      const zoomIn = e.deltaY < 0;
      const zoomFactor = zoomIn ? 0.88 : 1.12;

      const target = controls.target as THREE.Vector3;
      const dir = new THREE.Vector3().subVectors(camera.position, target);
      const dist = dir.length();
      const maxDist = Math.max(40, GRID_SIZE * CELL_SIZE * 2.5);
      const newDist = THREE.MathUtils.clamp(dist * zoomFactor, 3, maxDist);

      dir.normalize().multiplyScalar(newDist);
      camera.position.copy(target).add(dir);
      controls.update();
    };
    canvas.addEventListener('wheel', handler, { passive: false });
    return () => canvas.removeEventListener('wheel', handler);
  }, [camera, gl, controlsRef]);

  return null;
}

/* ──────────────────────────────────────────────
 * Grid ↔ World conversion
 * ────────────────────────────────────────────── */

function gridToWorld(pos: Position): { x: number; z: number } {
  const offset = (GRID_SIZE * CELL_SIZE) / 2 - CELL_SIZE / 2;
  return { x: pos.x * CELL_SIZE - offset, z: pos.y * CELL_SIZE - offset };
}

function angleBetween(from: Position, to: Position): number {
  return Math.atan2(to.x - from.x, to.y - from.y);
}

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
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: THEME.bgGradient, fontFamily: "'Segoe UI', sans-serif" }}>
      <form onSubmit={handleSubmit} style={{ background: THEME.panelBg, border: `1px solid ${THEME.panelBorder}`, borderRadius: 14, padding: '40px 48px', boxShadow: THEME.panelShadow, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <h1 style={{ color: THEME.gold, fontSize: 28, fontWeight: 700, margin: 0, letterSpacing: 2 }}>⚔ Arena of Legends</h1>
        <p style={{ color: THEME.textSecondary, fontSize: 13, margin: 0 }}>Enter your name, hero.</p>
        <input type="text" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Your name..." autoFocus style={{ padding: '10px 16px', fontSize: 16, borderRadius: 8, border: `1px solid ${THEME.panelBorder}`, background: 'rgba(0,0,0,0.3)', color: THEME.parchment, width: 240, outline: 'none', textAlign: 'center' }} />
        <button type="submit" disabled={!value.trim()} style={{ padding: '10px 36px', background: value.trim() ? `linear-gradient(135deg, ${THEME.gold}, ${THEME.goldLight})` : '#444', border: 'none', borderRadius: 8, color: THEME.bg, fontSize: 15, fontWeight: 700, cursor: value.trim() ? 'pointer' : 'not-allowed', letterSpacing: 1 }}>Continue</button>
      </form>
    </div>
  );
}

/* ──────────────────────────────────────────────
 * Camera
 * ────────────────────────────────────────────── */

function computeCameraPos(): [number, number, number] {
  const boardSize = GRID_SIZE * CELL_SIZE;
  const aspect = typeof window !== 'undefined' ? window.innerWidth / Math.max(1, window.innerHeight) : 1.6;
  const fovRad = (FOV * Math.PI) / 180;
  const fovHRad = 2 * Math.atan(Math.tan(fovRad / 2) * aspect);
  const dH = (boardSize / 2) / Math.tan(fovHRad / 2);
  const d = dH * 0.85;
  return [0, Math.max(4, d * 0.45), Math.max(8, d * 0.9)];
}

/* ──────────────────────────────────────────────
 * Per-player animation tracking
 * ────────────────────────────────────────────── */

interface PlayerAnim {
  animState: AnimState;
  /** Animated world position during walk. */
  worldPos: { x: number; z: number };
  /** Direction the model faces (radians). */
  facingAngle: number;
}

/* ══════════════════════════════════════════════
 * MAIN COMPONENT
 * ══════════════════════════════════════════════ */

// MARK: MAIN

export default function Game() {
  const navigate = useNavigate();
  
  /* Phase */
  const [phase, setPhase] = useState<GamePhase>('nameEntry');
  const [playerName, setPlayerName] = useState('');
  const [gameMode, setGameMode] = useState<GameMode>('local');
  const [selectedClass, setSelectedClass] = useState<CharacterClass>('fighter');

  /* Engine */
  const engineRef = useRef<GameEngine | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);

  /* Multiplayer */
  const [mpState, mpActions] = useMultiplayer();

  /* UI state */
  const [selectedPlayerId, setSelectedPlayerId] = useState<number | null>(null);
  const [actionTarget, setActionTarget] = useState<GamePlayer | null>(null);
  const [aiTurnActive, setAiTurnActive] = useState(false);
  /** True while a walk/attack animation is playing — blocks input. */
  const [animBusy, setAnimBusy] = useState(false);

  /* Per-player animation state map: playerId → PlayerAnim */
  const [playerAnims, setPlayerAnims] = useState<Record<number, PlayerAnim>>({});

  /* Ref to OrbitControls so ZoomToMouse can shift the target */
  const orbitControlsRef = useRef<any>(null);

  /* Click-vs-drag tracking */
  const pointerDown = useRef<{ time: number; x: number; y: number } | null>(null);

  /* Initiative roll data for the animation overlay */
  const [initiativeRolls, setInitiativeRolls] = useState<InitiativeRollData[]>([]);

  /* Multiplayer combat log (separate from engine log) */
  const [mpCombatLog, setMpCombatLog] = useState<CombatLogEntry[]>([]);
  const mpLogId = useRef(0);

  /* Movement sync refs for other players in multiplayer */
  const prevPositionsRef = useRef<Record<number, Position>>({});
  const animatingPlayersRef = useRef<Set<number>>(new Set());
  const prevHPRef = useRef<Record<number, number>>({});
  const prevTurnNumberRef = useRef<number>(0);

  /* Collapsible panel states (must be before early returns to respect hooks order) */
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);

  /* Default camera position for recenter */
  const defaultCameraPos = useMemo(() => computeCameraPos(), []);
  
  /* Camera */
  const [cameraPos, setCameraPos] = useState<[number, number, number]>(computeCameraPos);
  useEffect(() => {
    const h = () => setCameraPos(computeCameraPos());
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, []);

  /* ── Sync server state → local gameState for online mode ── */
  useEffect(() => {
    if (gameMode !== 'online' || phase !== 'playing') return;
    const ss = mpState.serverState;
    if (!ss || !ss.players) return;

    const serverPlayers: GamePlayer[] = ss.players.map((sp: any) => ({
      id: sp.id,
      name: sp.name,
      position: sp.position ?? { x: 0, y: 0 },
      classType: (sp.classType ?? 'fighter') as CharacterClass,
      isAI: false,
      actionPoints: sp.actionPoints ?? 1,
      defaultActionPoints: 1,
      alreadyAttacked: sp.hasCommitted ?? false,
      str: sp.str ?? 5,
      dex: sp.dex ?? 5,
      con: sp.con ?? 5,
      int: sp.int ?? 5,
      melee: sp.melee ?? 0,
      ranged: sp.ranged ?? 0,
      magic: sp.magic ?? 0,
      maxHP: sp.maxHP ?? 20,
      currentHP: sp.currentHP ?? 20,
      movement: sp.movement ?? 6,
      weapon: sp.weapon ?? null,
      inventory: sp.inventory ?? [],
      talents: sp.talents ?? [],
      buffs: sp.buffs ?? [],
      hasMoved: sp.hasMoved ?? false,
      hasCommitted: sp.hasCommitted ?? false,
      moveCount: sp.moveCount ?? 0,
      alive: sp.alive ?? !sp.isDead,
      magicPoints: sp.magicPoints ?? 0,
      maxMagicPoints: sp.maxMagicPoints ?? 0,
      spells: sp.spells ?? [],
      cooldowns: sp.cooldowns ?? {},
    }));

    const alivePlayers = serverPlayers.filter((p) => p.alive);
    const activeId = ss.activePlayerId;
    const currentIdx = alivePlayers.findIndex((p) => p.id === activeId);
    const onlyOneAlive = alivePlayers.length <= 1 && serverPlayers.length > 1;

    const gs: GameState = {
      players: serverPlayers,
      map: ss.map ?? [],
      currentTurnIndex: currentIdx >= 0 ? currentIdx : 0,
      turnNumber: ss.turnNumber ?? 1,
      phase: onlyOneAlive ? 'gameOver' : 'playing',
      winner: onlyOneAlive ? alivePlayers[0] ?? null : null,
      log: mpCombatLog,
      logIdCounter: mpLogId.current,
    };
    setGameState(gs);

    /* Track turn number for reference (initiative only shown at game start, not each round) */
    prevTurnNumberRef.current = ss.turnNumber ?? 1;

    /* Update anim positions — animate movement for other players instead of snapping */
    setPlayerAnims((prev) => {
      const next = { ...prev };
      for (const p of serverPlayers) {
        const w = gridToWorld(p.position);
        if (animatingPlayersRef.current.has(p.id)) continue; // skip — being animated
        if (!next[p.id]) {
          next[p.id] = { animState: p.alive ? 'idle' : 'death', worldPos: w, facingAngle: 0 };
        } else {
          next[p.id] = { ...next[p.id], worldPos: w };
        }
      }
      return next;
    });

    /* Detect position changes for other players and animate walks */
    for (const p of serverPlayers) {
      const prevPos = prevPositionsRef.current[p.id];
      if (prevPos && p.id !== mpState.playerId &&
          (prevPos.x !== p.position.x || prevPos.y !== p.position.y) &&
          !animatingPlayersRef.current.has(p.id)) {
        animateRemoteMove(p.id, prevPos, p.position);
      }
      prevPositionsRef.current[p.id] = { ...p.position };
    }

    /* Detect HP changes for hit/death animations on other players */
    for (const p of serverPlayers) {
      const prevHP = prevHPRef.current[p.id];
      if (prevHP !== undefined && p.currentHP < prevHP && p.id !== mpState.playerId) {
        setPlayerAnims((prev) => ({
          ...prev,
          [p.id]: { ...prev[p.id], animState: p.alive ? 'hit' : 'death' },
        }));
        if (p.alive) {
          setTimeout(() => {
            setPlayerAnims((prev) => ({
              ...prev,
              [p.id]: { ...prev[p.id], animState: 'idle' },
            }));
          }, 500);
        }
      }
      prevHPRef.current[p.id] = p.currentHP;
    }
  }, [mpState.serverState, gameMode, phase, mpCombatLog]);

  /* ── Derived ── */

  const humanPlayer = useMemo(() => {
    if (!gameState) return null;
    if (gameMode === 'online') {
      /* In online mode, find the player matching our server-assigned ID */
      return gameState.players.find(
        (p) => p.id === mpState.playerId && p.alive,
      ) ?? null;
    }
    return gameState.players.find((p) => !p.isAI && p.alive) ?? null;
  }, [gameState, gameMode, mpState.playerId]);

  const currentPlayer = useMemo(() => {
    if (!gameState) return null;
    const alive = gameState.players.filter((p) => p.alive);
    return alive[gameState.currentTurnIndex % alive.length] ?? null;
  }, [gameState]);

  const isPlayerTurn = Boolean(currentPlayer && humanPlayer && currentPlayer.id === humanPlayer.id);
  const isGameOver = gameState?.phase === 'gameOver';

  /* ── Init anim state for a set of players ── */
  const initAnims = useCallback((players: GamePlayer[]) => {
    const map: Record<number, PlayerAnim> = {};
    for (const p of players) {
      const w = gridToWorld(p.position);
      map[p.id] = { animState: 'idle', worldPos: w, facingAngle: 0 };
    }
    setPlayerAnims(map);
  }, []);

  /* ── Add a multiplayer combat log entry ── */
  const addMpLog = useCallback((message: string, type: CombatLogEntry['type'] = 'info') => {
    setMpCombatLog((prev) => [
      ...prev,
      { id: mpLogId.current++, turn: gameState?.turnNumber ?? 0, message, type },
    ]);
  }, [gameState?.turnNumber]);

  /* ── Auto-transition: non-host sees started=true during lobby polling ── */
  useEffect(() => {
    if (gameMode !== 'online' || phase !== 'lobby') return;
    const ss = mpState.serverState;
    if (!ss?.started) return;
    /* Server says game has started — set up game state + init anims, then show initiative */
    const sp = ss.players ?? [];
    const fakePlayers: GamePlayer[] = sp.map((p: any) => ({
      id: p.id, name: p.name,
      position: p.position ?? { x: 0, y: 0 },
      classType: (p.classType ?? 'fighter') as CharacterClass,
      isAI: false,
      actionPoints: 1, defaultActionPoints: 1, alreadyAttacked: false,
      str: 5, dex: 5, con: 5, int: 5, melee: 0, ranged: 0, magic: 0,
      maxHP: 20, currentHP: 20, movement: 6, weapon: null, inventory: [],
      talents: [], buffs: [], hasMoved: false, hasCommitted: false,
      alive: true, magicPoints: 0, maxMagicPoints: 0, spells: [], cooldowns: {},
    }));
    setGameState({ players: fakePlayers, currentTurnIndex: 0, turnNumber: 1, phase: 'playing', log: [], winner: null } as any);
    initAnims(fakePlayers);
    /* If initiative rolls are available, show initiative overlay */
    const rolls = ss.initiativeRolls;
    if (rolls && rolls.length > 0) {
      setInitiativeRolls(rolls.map((r: any, idx: number) => ({
        id: r.id ?? idx,
        name: r.name ?? r.playerName ?? 'Player',
        roll: r.roll ?? r.value ?? 10,
        modifier: r.modifier ?? 0,
        total: r.total ?? r.roll ?? 10,
        classType: r.classType ?? 'fighter',
      })));
      setPhase('initiative');
    } else {
      setPhase('playing');
    }
  }, [mpState.serverState, gameMode, phase, initAnims]);

  /* ── Initiative roll complete callback ── */
  const [initiativeFading, setInitiativeFading] = useState(false);
  const onInitiativeComplete = useCallback(() => {
    /* Start fade-out, then switch to playing after the transition */
    setInitiativeFading(true);
    setTimeout(() => {
      setPhase('playing');
      setInitiativeFading(false);
    }, 500);
  }, []);

  /* ── Ranges (only when human selected and it's their turn) ── */
  const moveCells = useMemo(() => {
    if (!humanPlayer || !isPlayerTurn || selectedPlayerId !== humanPlayer.id) return [];
    if (humanPlayer.hasCommitted) return [];
    const moveCount = (humanPlayer as any).moveCount ?? 0;
    if (moveCount >= 2) return [];

    if (gameMode === 'online' && gameState) {
      /* Compute movement range client-side from server data (Manhattan) */
      const range = humanPlayer.movement ?? 6;
      const cells: Position[] = [];
      const occupied = new Set(gameState.players.filter(p => p.alive).map(p => `${p.position.x},${p.position.y}`));
      for (let x = 0; x < GRID_SIZE; x++) {
        for (let y = 0; y < GRID_SIZE; y++) {
          if (manhattan(humanPlayer.position, { x, y }) <= range && !occupied.has(`${x},${y}`)) {
            cells.push({ x, y });
          }
        }
      }
      return cells;
    }

    if (!engineRef.current) return [];
    return engineRef.current.getMovementRange(humanPlayer.id);
  }, [gameState, humanPlayer, isPlayerTurn, selectedPlayerId, gameMode]);

  const attackCells = useMemo(() => {
    if (!humanPlayer || !isPlayerTurn || selectedPlayerId !== humanPlayer.id) return [];
    if (humanPlayer.hasCommitted || humanPlayer.alreadyAttacked) return [];
    /* If player used both actions for movement, can't attack */
    const moveCount = (humanPlayer as any).moveCount ?? 0;
    if (moveCount >= 2) return [];

    if (gameMode === 'online' && gameState) {
      /* Show cells where enemies are within weapon range */
      const weapon = humanPlayer.weapon;
      const range = weapon?.range ?? 1;
      return gameState.players
        .filter((p: GamePlayer) => p.alive && p.id !== humanPlayer.id)
        .filter((p: GamePlayer) => manhattan(humanPlayer.position, p.position) <= range)
        .map((p: GamePlayer) => p.position);
    }

    if (!engineRef.current) return [];
    /* Only highlight cells with actual enemies, not the entire weapon range */
    return engineRef.current.getValidTargets(humanPlayer.id).map((t) => t.position);
  }, [gameState, humanPlayer, isPlayerTurn, selectedPlayerId, gameMode]);

  /* ── Camera recenter ── */
  const handleRecenterCamera = useCallback(() => {
    const controls = orbitControlsRef.current;
    if (!controls) return;
    const cam = controls.object;
    const pos = computeCameraPos();
    cam.position.set(pos[0], pos[1], pos[2]);
    controls.target.set(0, 0, 0);
    controls.update();
  }, []);

  /* ── Engine callback ── */
  const onEngineStateChange = useCallback((state: GameState) => {
    setGameState(state);
  }, []);

  /* ──────────────────────────────────────────
   * WALK ANIMATION (cell-by-cell lerp)
   * ────────────────────────────────────────── */

  const animateWalk = useCallback((playerId: number, from: Position, to: Position): Promise<void> => {
    return new Promise((resolve) => {
      const startWorld = gridToWorld(from);
      const endWorld = gridToWorld(to);
      const angle = angleBetween(from, to);
      const startTime = performance.now();

      setPlayerAnims((prev) => ({
        ...prev,
        [playerId]: { animState: 'walk', worldPos: startWorld, facingAngle: angle },
      }));

      function step() {
        const elapsed = performance.now() - startTime;
        const t = Math.min(1, elapsed / WALK_CELL_MS);
        const wx = startWorld.x + (endWorld.x - startWorld.x) * t;
        const wz = startWorld.z + (endWorld.z - startWorld.z) * t;

        setPlayerAnims((prev) => ({
          ...prev,
          [playerId]: { ...prev[playerId], worldPos: { x: wx, z: wz } },
        }));

        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          setPlayerAnims((prev) => ({
            ...prev,
            [playerId]: { ...prev[playerId], animState: 'idle', worldPos: endWorld },
          }));
          resolve();
        }
      }
      requestAnimationFrame(step);
    });
  }, []);

  /* ──────────────────────────────────────────
   * ATTACK ANIMATION
   * ────────────────────────────────────────── */

  const animateAttack = useCallback((attackerId: number, targetId: number, attackerPos: Position, targetPos: Position, isRanged: boolean): Promise<void> => {
    return new Promise((resolve) => {
      const angle = angleBetween(attackerPos, targetPos);
      const animType: AnimState = isRanged ? 'attack_ranged' : 'attack_melee';

      setPlayerAnims((prev) => ({
        ...prev,
        [attackerId]: { ...prev[attackerId], animState: animType, facingAngle: angle },
      }));

      /* After a delay, play hit animation on target */
      setTimeout(() => {
        setPlayerAnims((prev) => ({
          ...prev,
          [targetId]: { ...prev[targetId], animState: 'hit' },
        }));
      }, 300);

      /* Resolve after animations play out */
      setTimeout(() => {
        setPlayerAnims((prev) => ({
          ...prev,
          [attackerId]: { ...prev[attackerId], animState: 'idle' },
          [targetId]: { ...prev[targetId], animState: 'idle' },
        }));
        resolve();
      }, 800);
    });
  }, []);

  /* ──────────────────────────────────────────
   * REMOTE MOVE ANIMATION (fire-and-forget)
   * Plays walk cell-by-cell for another player
   * ────────────────────────────────────────── */
  const animateRemoteMove = useCallback(async (playerId: number, from: Position, to: Position) => {
    animatingPlayersRef.current.add(playerId);
    const path = orthogonalPath(from, to);
    for (let i = 1; i < path.length; i++) {
      await animateWalk(playerId, path[i - 1], path[i]);
    }
    setPlayerAnims((prev) => ({
      ...prev,
      [playerId]: { ...prev[playerId], animState: 'idle', worldPos: gridToWorld(to) },
    }));
    animatingPlayersRef.current.delete(playerId);
  }, [animateWalk]);

  /* ──────────────────────────────────────────
   * MOVE with animation
   * ────────────────────────────────────────── */

  const doAnimatedMove = useCallback(async (playerId: number, target: Position) => {
    if (gameMode === 'online') {
      /* Online: send move action to server, animation handled by state sync */
      setAnimBusy(true);
      const player = gameState?.players.find((p) => p.id === playerId);
      if (player) {
        const from = { ...player.position };
        animatingPlayersRef.current.add(playerId);
        const path = orthogonalPath(from, target);
        for (let i = 1; i < path.length; i++) {
          await animateWalk(playerId, path[i - 1], path[i]);
        }
        animatingPlayersRef.current.delete(playerId);
        addMpLog(`${player.name} moves to (${target.x}, ${target.y})`, 'move');
      }
      await mpActions.sendAction({ type: 'move', x: target.x, y: target.y });
      setAnimBusy(false);
      return;
    }

    const engine = engineRef.current;
    if (!engine) return;
    const player = engine.state.players.find((p) => p.id === playerId);
    if (!player) return;

    const from = { ...player.position };
    const result = engine.movePlayer(playerId, target);
    if (!result.success) return;

    setAnimBusy(true);

    /* Walk cell-by-cell along an orthogonal (L-shaped) path — no diagonals */
    const path = orthogonalPath(from, target);
    for (let i = 1; i < path.length; i++) {
      await animateWalk(playerId, path[i - 1], path[i]);
    }

    setGameState(engine.getSnapshot());
    setAnimBusy(false);
  }, [animateWalk, gameMode, gameState, mpActions, addMpLog]);

  /* ──────────────────────────────────────────
   * ATTACK with animation
   * ────────────────────────────────────────── */

  const doAnimatedAttack = useCallback(async (attackerId: number, targetId: number, skill: 'melee' | 'ranged' | 'magic') => {
    if (gameMode === 'online') {
      /* Online: play local animation then send attack to server */
      const attacker = gameState?.players.find((p) => p.id === attackerId);
      const target = gameState?.players.find((p) => p.id === targetId);
      if (!attacker || !target) return;

      setAnimBusy(true);
      const isRanged = skill === 'ranged' || skill === 'magic';
      await animateAttack(attackerId, targetId, attacker.position, target.position, isRanged);
      const result = await mpActions.sendAction({ type: 'attack', targetId });
      /* Generate combat log from server response */
      if (result?.combat) {
        const c = result.combat;
        const hitMiss = c.hit ? 'HIT' : 'MISS';
        addMpLog(`${attacker.name} attacks ${target.name} (${skill}) — ${hitMiss}${c.hit ? `, ${c.damage} dmg` : ''}`, c.hit ? 'hit' : 'miss');
        if (c.targetDead) addMpLog(`${target.name} has been defeated!`, 'kill');
      } else {
        addMpLog(`${attacker.name} attacks ${target.name} (${skill})`, 'info');
      }
      setAnimBusy(false);
      return;
    }

    const engine = engineRef.current;
    if (!engine) return;
    const attacker = engine.state.players.find((p) => p.id === attackerId);
    const target = engine.state.players.find((p) => p.id === targetId);
    if (!attacker || !target) return;

    setAnimBusy(true);

    const isRanged = skill === 'ranged' || skill === 'magic';
    await animateAttack(attackerId, targetId, attacker.position, target.position, isRanged);

    /* Execute the actual attack in the engine */
    engine.attackPlayer(attackerId, targetId);
    setGameState(engine.getSnapshot());

    /* If target died, play death animation */
    const updatedTarget = engine.state.players.find((p) => p.id === targetId);
    if (updatedTarget && !updatedTarget.alive) {
      setPlayerAnims((prev) => ({
        ...prev,
        [targetId]: { ...prev[targetId], animState: 'death' },
      }));
    }

    setAnimBusy(false);
  }, [animateAttack, gameMode, gameState, mpActions, addMpLog]);

  /* ──────────────────────────────────────────
   * Start game
   * ────────────────────────────────────────── */

  const startGame = useCallback((classType: CharacterClass) => {
    setSelectedClass(classType);
    if (gameMode === 'online') {
      /* In online mode, transition to lobby instead of starting locally */
      setPhase('lobby');
      return;
    }
    const engine = new GameEngine(GRID_SIZE);
    engine.onStateChange(onEngineStateChange);
    engine.addPlayer(playerName, classType, false);
    engine.spawnEnemies(NUM_ENEMIES);
    const rollData = engine.startGame();
    engineRef.current = engine;
    // TODO: Initiative roll animation — commented out until visual bugs are fixed
    // const rolls = engine.startGame(); // was used instead of the line above
    // setInitiativeRolls(rolls as InitiativeRollData[]);
    // setPhase('initiative');
    /* Go directly to playing */
    const snap = engine.getSnapshot();
    setGameState(snap);
    initAnims(snap.players);
    /* Show initiative roll overlay (game scene visible behind it) */
    if (rollData && rollData.length > 0) {
      setInitiativeRolls(rollData.map((r: any, idx: number) => ({
        id: r.id ?? idx,
        name: r.name ?? r.playerName ?? 'Player',
        roll: r.roll ?? 10,
        modifier: r.modifier ?? 0,
        total: r.total ?? r.roll ?? 10,
        classType: r.classType ?? 'fighter',
      })));
      setPhase('initiative');
    } else {
      setPhase('playing');
    }
  }, [playerName, gameMode, onEngineStateChange, initAnims]);

  /* ── Weapon change handler (free action) ── */
  const handleChangeWeapon = useCallback((weaponId: string) => {
    if (!humanPlayer || !isPlayerTurn) return;

    if (gameMode === 'online') {
      mpActions.sendAction({ type: 'changeWeapon', weaponId });
      return;
    }

    if (!engineRef.current) return;
    engineRef.current.changeWeapon(humanPlayer.id, weaponId);
    setGameState(engineRef.current.getSnapshot());
  }, [humanPlayer, isPlayerTurn, gameMode, mpActions]);

  /* ──────────────────────────────────────────
   * AI turn loop (with walk animation)
   * ────────────────────────────────────────── */

  const runAITurns = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine) return;

    setAiTurnActive(true);
    setAnimBusy(true);
    let guard = 0;

    while (guard < 20) {
      guard++;
      const cur = engine.getCurrentPlayer();
      if (!cur || !cur.isAI || engine.state.phase === 'gameOver') break;

      /* AI takes actions step-by-step with animations */
      while (!cur.hasCommitted && cur.alive && engine.state.phase === 'playing') {
        const prevPos = { ...cur.position };
        const acted = aiTryAttackWithAnim(engine, cur) || aiTryMoveWithAnim(engine, cur);
        if (!acted) break;

        /* Animate the action — orthogonal walk path */
        if (cur.position.x !== prevPos.x || cur.position.y !== prevPos.y) {
          const path = orthogonalPath(prevPos, cur.position);
          for (let i = 1; i < path.length; i++) {
            await animateWalk(cur.id, path[i - 1], path[i]);
          }
        }

        setGameState(engine.getSnapshot());
        await sleep(AI_DELAY_MS);
      }

      const prevTurn = engine.state.turnNumber;
      engine.endTurn();
      setGameState(engine.getSnapshot());

      /* If a new round started, show initiative overlay and break out */
      if (engine.state.turnNumber > prevTurn && engine._lastInitiativeRolls.length > 0) {
        setInitiativeRolls(engine._lastInitiativeRolls.map((r, idx) => ({
          id: r.id ?? idx,
          name: r.name ?? 'Player',
          roll: r.roll ?? 10,
          modifier: r.modifier ?? 0,
          total: r.total ?? r.roll ?? 10,
          classType: r.classType ?? 'fighter',
        })));
        setPhase('initiative');
        setAiTurnActive(false);
        setAnimBusy(false);
        return; // exit — AI trigger effect will restart after initiative completes
      }

      /* Init anim for new player's turn */
      const nextPlayer = engine.getCurrentPlayer();
      if (nextPlayer) {
        setPlayerAnims((prev) => {
          const w = gridToWorld(nextPlayer.position);
          return { ...prev, [nextPlayer.id]: { ...prev[nextPlayer.id], worldPos: w, animState: 'idle' } };
        });
      }
    }

    setAiTurnActive(false);
    setAnimBusy(false);
    setGameState(engine.getSnapshot());
  }, [animateWalk]);

  /* AI helpers without engine's built-in AI (so we can animate moves) */
  function aiTryAttackWithAnim(engine: GameEngine, ai: GamePlayer): boolean {
    if (ai.alreadyAttacked || ai.hasCommitted || !ai.weapon) return false;
    const targets = engine.getValidTargets(ai.id);
    if (targets.length === 0) return false;
    targets.sort((a, b) => a.currentHP - b.currentHP);
    const target = targets[0];

    const isRanged = ai.weapon.type === 'ranged' || ai.weapon.attack_skill === 'magic';
    const angle = angleBetween(ai.position, target.position);

    /* Set attack anim (will play during the delay) */
    setPlayerAnims((prev) => ({
      ...prev,
      [ai.id]: { ...prev[ai.id], animState: isRanged ? 'attack_ranged' : 'attack_melee', facingAngle: angle },
    }));

    engine.attackPlayer(ai.id, target.id);

    /* Check for death */
    const updatedTarget = engine.state.players.find((p) => p.id === target.id);
    if (updatedTarget && !updatedTarget.alive) {
      setPlayerAnims((prev) => ({ ...prev, [target.id]: { ...prev[target.id], animState: 'death' } }));
    } else {
      setPlayerAnims((prev) => ({ ...prev, [target.id]: { ...prev[target.id], animState: 'hit' } }));
    }

    return true;
  }

  function aiTryMoveWithAnim(engine: GameEngine, ai: GamePlayer): boolean {
    if (ai.hasMoved || ai.hasCommitted) return false;
    const enemies = engine.state.players.filter((p) => p.alive && !p.isAI);
    if (enemies.length === 0) return false;
    enemies.sort((a, b) => manhattan(ai.position, a.position) - manhattan(ai.position, b.position));
    const nearestEnemy = enemies[0];
    if (ai.weapon && chebyshev(ai.position, nearestEnemy.position) <= ai.weapon.range) return false;

    const moveRange = engine.getMovementRange(ai.id);
    if (moveRange.length === 0) return false;

    /* Find best step toward nearest enemy */
    let bestPos: Position | null = null;
    let bestDist = Infinity;
    for (const cell of moveRange) {
      const d = manhattan(cell, nearestEnemy.position);
      if (d < bestDist) { bestDist = d; bestPos = cell; }
    }
    if (!bestPos) return false;

    engine.movePlayer(ai.id, bestPos);
    return true;
  }

  /* Trigger AI turns when it's an AI's turn (local mode only) */
  useEffect(() => {
    if (gameMode === 'online') return;
    if (phase !== 'playing') return; // don't move during initiative overlay
    if (!currentPlayer || !gameState || isGameOver || aiTurnActive) return;
    if (currentPlayer.isAI) runAITurns();
  }, [currentPlayer?.id, isGameOver, gameMode, phase]);

  /* ──────────────────────────────────────────
   * Player actions
   * ────────────────────────────────────────── */

  /** Run local endTurn and show initiative overlay if a new round started */
  const doLocalEndTurn = useCallback(() => {
    if (!engineRef.current) return;
    const prevTurn = engineRef.current.state.turnNumber;
    engineRef.current.endTurn();
    const snap = engineRef.current.getSnapshot();
    setGameState(snap);
    /* Check if a new round started (turnNumber increased) → show initiative */
    if (engineRef.current.state.turnNumber > prevTurn && engineRef.current._lastInitiativeRolls.length > 0) {
      setInitiativeRolls(engineRef.current._lastInitiativeRolls.map((r, idx) => ({
        id: r.id ?? idx,
        name: r.name ?? 'Player',
        roll: r.roll ?? 10,
        modifier: r.modifier ?? 0,
        total: r.total ?? r.roll ?? 10,
        classType: r.classType ?? 'fighter',
      })));
      setPhase('initiative');
    }
  }, []);

  const handleEndTurn = useCallback(() => {
    if (!isPlayerTurn || animBusy) return;
    setActionTarget(null);
    setSelectedPlayerId(null);

    if (gameMode === 'online') {
      addMpLog(`${humanPlayer?.name ?? 'Player'} ends their turn`, 'info');
      mpActions.sendAction({ type: 'endTurn' });
      return;
    }

    doLocalEndTurn();
  }, [isPlayerTurn, animBusy, gameMode, mpActions, humanPlayer, addMpLog, doLocalEndTurn]);

  /* ── Auto end turn when no actions available ── */
  useEffect(() => {
    if (!isPlayerTurn || animBusy || !humanPlayer || isGameOver) return;
    if (phase !== 'playing') return;
    const moveCount = (humanPlayer as any).moveCount ?? 0;
    const hasCommitted = humanPlayer.hasCommitted;
    /* If moved twice or committed (attacked/missed) → no more actions */
    if (moveCount >= 2 || hasCommitted) {
      const timer = setTimeout(() => {
        if (gameMode === 'online') {
          addMpLog(`${humanPlayer.name} — turn auto-ended (no actions left)`, 'info');
          mpActions.sendAction({ type: 'endTurn' });
        } else {
          doLocalEndTurn();
        }
        setActionTarget(null);
        setSelectedPlayerId(null);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [humanPlayer?.hasCommitted, (humanPlayer as any)?.moveCount, isPlayerTurn, animBusy, gameMode, phase, isGameOver, humanPlayer, mpActions, addMpLog, doLocalEndTurn]);

  /* ──────────────────────────────────────────
   * Click-vs-drag detection on the canvas
   * ────────────────────────────────────────── */

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    pointerDown.current = { time: Date.now(), x: e.clientX, y: e.clientY };
  }, []);

  /** Returns true if the last pointer down→up was a "click" (short + no drag). */
  const wasClick = useCallback((e: React.PointerEvent): boolean => {
    if (!pointerDown.current) return false;
    const dt = Date.now() - pointerDown.current.time;
    const dx = Math.abs(e.clientX - pointerDown.current.x);
    const dy = Math.abs(e.clientY - pointerDown.current.y);
    pointerDown.current = null;
    return dt < CLICK_THRESHOLD_MS && dx < CLICK_THRESHOLD_PX && dy < CLICK_THRESHOLD_PX;
  }, []);

  /* Cell click (from Board) — only if it was a short click */
  const handleCellClick = useCallback((cell: Position) => {
    if (!humanPlayer || !isPlayerTurn || aiTurnActive || animBusy) return;

    /* If player isn't selected yet, clicking own cell selects */
    if (cell.x === humanPlayer.position.x && cell.y === humanPlayer.position.y) {
      setSelectedPlayerId(humanPlayer.id);
      setActionTarget(null);
      return;
    }

    /* If player not selected, ignore cell clicks */
    if (selectedPlayerId !== humanPlayer.id) return;

    if (gameMode === 'online' && gameState) {
      /* Online: check if clicked on another player → show action panel */
      const clickedPlayer = gameState.players.find(
        (p) => p.alive && p.position.x === cell.x && p.position.y === cell.y,
      );
      if (clickedPlayer && clickedPlayer.id !== humanPlayer.id) {
        setActionTarget(clickedPlayer);
        return;
      }
      /* Empty cell → try to move */
      doAnimatedMove(humanPlayer.id, cell);
      setActionTarget(null);
      return;
    }

    const engine = engineRef.current;
    if (!engine) return;

    /* Check if clicked on another player → show action panel */
    const clickedPlayer = engine.getPlayerAt(cell);
    if (clickedPlayer && clickedPlayer.id !== humanPlayer.id) {
      setActionTarget(clickedPlayer);
      return;
    }

    /* Empty cell → try to move with animation */
    doAnimatedMove(humanPlayer.id, cell);
    setActionTarget(null);
  }, [humanPlayer, isPlayerTurn, aiTurnActive, animBusy, selectedPlayerId, doAnimatedMove, gameMode, gameState]);

  /* Player mesh click */
  const handlePlayerMeshClick = useCallback((player: GamePlayer) => {
    if (!humanPlayer || aiTurnActive || animBusy) return;

    if (player.id === humanPlayer.id) {
      /* Click own character → select / deselect */
      setSelectedPlayerId((prev) => prev === humanPlayer.id ? null : humanPlayer.id);
      setActionTarget(null);
    } else if (player.alive && isPlayerTurn && selectedPlayerId === humanPlayer.id) {
      /* Click enemy while selected → show attack options */
      setActionTarget(player);
    } else if (player.alive) {
      /* Not player turn → just show info */
      setActionTarget(player);
    }
  }, [humanPlayer, aiTurnActive, animBusy, isPlayerTurn, selectedPlayerId]);

  /* Handle attack from action panel */
  const handleAttack = useCallback(async (skill: 'melee' | 'ranged' | 'magic') => {
    if (!humanPlayer || !actionTarget || !isPlayerTurn) return;
    if (gameMode !== 'online' && !engineRef.current) return;
    setActionTarget(null);
    await doAnimatedAttack(humanPlayer.id, actionTarget.id, skill);
  }, [humanPlayer, actionTarget, isPlayerTurn, doAnimatedAttack, gameMode]);

  const handleRestart = useCallback(() => {
    if (gameMode === 'online') mpActions.disconnect();
    engineRef.current = null;
    setGameState(null);
    setSelectedPlayerId(null);
    setActionTarget(null);
    setPlayerAnims({});
    setPhase('classSelect');
  }, [gameMode, mpActions]);

  /* Can the human attack the target and with what skills? */
  const attackOptions = useMemo(() => {
    if (!humanPlayer || !actionTarget || !isPlayerTurn || selectedPlayerId !== humanPlayer.id) return [];

    /* Check if target is in weapon range */
    let canHit = false;
    if (gameMode === 'online') {
      const weapon = humanPlayer.weapon;
      const range = weapon?.range ?? 1;
      canHit = chebyshev(humanPlayer.position, actionTarget.position) <= range;
    } else if (engineRef.current) {
      const validTargets = engineRef.current.getValidTargets(humanPlayer.id);
      canHit = validTargets.some((t) => t.id === actionTarget.id);
    }
    if (!canHit) return [];

    const weapon = humanPlayer.weapon;
    const options: { label: string; skill: 'melee' | 'ranged' | 'magic'; bonus: number; description: string }[] = [];

    if (weapon) {
      if (weapon.attack_skill === 'melee') {
        options.push({
          label: `${weapon.name} Strike`,
          skill: 'melee',
          bonus: getMeleeAttack(humanPlayer),
          description: `Melee attack (d20+${getMeleeAttack(humanPlayer)} vs AC, d6+STR mod damage)`,
        });
      }
      if (weapon.attack_skill === 'ranged') {
        options.push({
          label: `${weapon.name} Shot`,
          skill: 'ranged',
          bonus: getRangedAttack(humanPlayer),
          description: `Ranged attack (d20+${getRangedAttack(humanPlayer)} vs AC, d6+DEX mod damage)`,
        });
      }
      if (weapon.attack_skill === 'magic') {
        options.push({
          label: `${weapon.name} Blast`,
          skill: 'magic',
          bonus: getMagicAttack(humanPlayer),
          description: `Magic attack (d20+${getMagicAttack(humanPlayer)} vs AC, d6+INT mod damage)`,
        });
      }
    }

    /* Add available spells as attack options for mages */
    if (humanPlayer.spells && humanPlayer.spells.length > 0 && engineRef.current) {
      const available = engineRef.current.getAvailableSpells(humanPlayer.id);
      for (const spellId of available) {
        const spell = SPELLS[spellId];
        if (!spell) continue;
        if (spell.target === 'enemy' && spell.type === 'damage') {
          options.push({
            label: `🔮 ${spell.name}`,
            skill: 'magic',
            bonus: getMagicAttack(humanPlayer),
            description: `${spell.description} (${spell.mpCost} MP, ${spell.damage ?? '?'} dmg, range ${spell.range})`,
          });
        }
      }
    }

    return options;
  }, [humanPlayer, actionTarget, isPlayerTurn, selectedPlayerId, gameState, gameMode]);

  /* Available self-cast spells (heal, buff, teleport) — local mode only for now */
  const selfSpells = useMemo(() => {
    if (gameMode === 'online') return [];
    if (!engineRef.current || !humanPlayer || !isPlayerTurn || selectedPlayerId !== humanPlayer.id) return [];
    const available = engineRef.current.getAvailableSpells(humanPlayer.id);
    return available
      .map((sid) => SPELLS[sid])
      .filter((s) => s && (s.target === 'self'));
  }, [humanPlayer, isPlayerTurn, selectedPlayerId, gameState, gameMode]);

  const handleSelfSpell = useCallback((spellId: string) => {
    if (!engineRef.current || !humanPlayer) return;
    engineRef.current.castSpell(humanPlayer.id, spellId);
    setGameState(engineRef.current.getSnapshot());
  }, [humanPlayer]);

  /* ──────────────────────────────────────────
   * RENDER
   * ────────────────────────────────────────── */

  if (phase === 'nameEntry') {
    return <PlayerNameForm onSubmit={(name) => { setPlayerName(name); setPhase('modeSelect'); }} />;
  }

  if (phase === 'modeSelect') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: THEME.bgGradient, fontFamily: "'Segoe UI', sans-serif", gap: 24, position: 'relative' }}>
        {/* Back button */}
        <button
          onClick={() => setPhase('nameEntry')}
          style={{
            position: 'absolute',
            top: 24,
            left: 24,
            background: 'rgba(0,0,0,0.4)',
            border: '1px solid rgba(196,163,90,0.3)',
            borderRadius: 8,
            color: '#d4c5a0',
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            transition: 'background 0.15s',
            zIndex: 10,
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(196,163,90,0.25)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,0,0,0.4)'}
        >
          ← Back
        </button>
        <div style={{ background: THEME.panelBg, border: `1px solid ${THEME.panelBorder}`, borderRadius: 14, padding: '40px 48px', boxShadow: THEME.panelShadow, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <h1 style={{ color: THEME.gold, fontSize: 26, fontWeight: 700, margin: 0, letterSpacing: 2 }}>⚔ Choose Mode</h1>
          <p style={{ color: THEME.textSecondary, fontSize: 13, margin: 0 }}>Welcome, <span style={{ color: THEME.parchment }}>{playerName}</span></p>
          <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
            <button
              onClick={() => { setGameMode('local'); setPhase('classSelect'); }}
              style={{ padding: '16px 32px', background: 'linear-gradient(135deg, #4a7c59, #2d5a3f)', border: `1px solid #5a9a6a`, borderRadius: 10, color: '#e8f5e9', fontSize: 15, fontWeight: 700, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, transition: 'transform 0.15s', minWidth: 140 }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              <span style={{ fontSize: 28 }}>🏰</span>
              <span>Play Local</span>
              <span style={{ fontSize: 10, opacity: 0.7, fontWeight: 400 }}>vs AI opponents</span>
            </button>
            <button
              onClick={() => { setGameMode('online'); setPhase('classSelect'); }}
              style={{ padding: '16px 32px', background: 'linear-gradient(135deg, #5a4a7c, #3f2d5a)', border: `1px solid #7a5a9a`, borderRadius: 10, color: '#e8e0f5', fontSize: 15, fontWeight: 700, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, transition: 'transform 0.15s', minWidth: 140 }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              <span style={{ fontSize: 28 }}>⚔️</span>
              <span>Play Online</span>
              <span style={{ fontSize: 10, opacity: 0.7, fontWeight: 400 }}>multiplayer battle</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'classSelect') {
    return <ClassSelect playerName={playerName} onSelect={startGame} onBack={() => setPhase('modeSelect')} />;
  }

  if (phase === 'lobby') {
    return (
      <LobbyScreen
        playerName={playerName}
        selectedClass={selectedClass}
        lobbyPlayers={mpState.lobbyPlayers}
        gameId={mpState.gameId}
        status={mpState.status}
        error={mpState.error}
        isHost={mpState.serverState?.hostPlayerId === mpState.playerId}
        onCreateRoom={(_mode) => mpActions.createGame(playerName, selectedClass)}
        onJoinRoom={() => mpActions.joinGame('default', playerName, selectedClass)}
        onStartGame={async (_mode, _teams) => {
          /* Start the game via the hook (single call, uses buildUrl) */
          const success = await mpActions.startGame();
          if (!success) return;
          const data = mpState.serverState;
          if (!data) return;
          const sp = data.players ?? [];
          const fakePlayers: GamePlayer[] = sp.map((p: any) => ({
            id: p.id, name: p.name,
            position: p.position ?? { x: 0, y: 0 },
            classType: (p.classType ?? 'fighter') as CharacterClass,
            isAI: false,
            actionPoints: 1, defaultActionPoints: 1, alreadyAttacked: false,
            str: 5, dex: 5, con: 5, int: 5, melee: 0, ranged: 0, magic: 0,
            maxHP: 20, currentHP: 20, movement: 6, weapon: null, inventory: [],
            talents: [], buffs: [], hasMoved: false, hasCommitted: false,
            alive: true, magicPoints: 0, maxMagicPoints: 0, spells: [], cooldowns: {},
          }));
          setGameState({ players: fakePlayers, currentTurnIndex: 0, turnNumber: 1, phase: 'playing', log: [], winner: null } as any);
          initAnims(fakePlayers);
          /* Show initiative roll overlay (same as non-host players see) */
          const rolls = data.initiativeRolls ?? [];
          if (rolls.length > 0) {
            setInitiativeRolls(rolls.map((r: any, idx: number) => ({
              id: r.id ?? idx,
              name: r.name ?? r.playerName ?? 'Player',
              roll: r.roll ?? r.value ?? 10,
              modifier: r.modifier ?? 0,
              total: r.total ?? r.roll ?? 10,
              classType: r.classType ?? 'fighter',
            })));
            setPhase('initiative');
          } else {
            setPhase('playing');
          }
        }}
        onSpectate={() => {
          /* Enter spectator mode — start polling to see game state */
          mpActions.startPolling();
          setPhase('playing');
          setGameMode('online');
        }}
        onBack={() => {
          mpActions.disconnect();
          setPhase('classSelect');
        }}
      />
    );
  }

  // TODO: Initiative roll animation — commented out until visual bugs are fixed
  // if (phase === 'initiative') {
  //   return (
  //     <div style={{
  //       width: '100vw',
  //       height: '100vh',
  //       background: 'radial-gradient(ellipse at center, #1f1a12 0%, #0d0a06 60%, #050403 100%)',
  //       display: 'flex',
  //       alignItems: 'center',
  //       justifyContent: 'center',
  //       position: 'relative',
  //     }}>
  //       <InitiativeRoll rolls={initiativeRolls} onComplete={onInitiativeComplete} />
  //     </div>
  //   );
  // }

  const players = gameState?.players ?? [];
  const alivePlayers = players.filter((p) => p.alive);
  const selectedCell = selectedPlayerId === humanPlayer?.id ? humanPlayer?.position ?? null : null;
  const showInitiative = phase === 'initiative' || initiativeFading;

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: 'radial-gradient(ellipse at center, #1f1a12 0%, #0d0a06 60%, #050403 100%)',
        display: 'flex',
        position: 'fixed',
        top: 0,
        left: 0,
        overflow: 'hidden',
        fontFamily: "'Segoe UI', sans-serif",
      }}
      onPointerDown={handlePointerDown}
    >
      {/* Initiative roll overlay — game scene visible behind */}
      {showInitiative && (
        <div style={{
          position: 'absolute',
          inset: 0,
          zIndex: 100,
          background: 'rgba(5,4,3,0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: initiativeFading ? 0 : 1,
          transition: 'opacity 0.5s ease',
          pointerEvents: initiativeFading ? 'none' : 'auto',
        }}>
          <InitiativeRoll rolls={initiativeRolls} onComplete={onInitiativeComplete} />
        </div>
      )}

      {/* Left sidebar — collapsible responsive panels */}
      {!showInitiative && <div style={{
        position: 'absolute',
        top: 52,
        left: 12,
        zIndex: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        width: 'clamp(170px, 16vw, 230px)',
        maxHeight: 'calc(100vh - 120px)',
        overflowY: 'auto',
        scrollbarWidth: 'thin',
        scrollbarColor: `${THEME.panelBorder} transparent`,
      }}>
        <Collapsible title="Player Stats" defaultOpen={true}>
          <PanelPlayer player={humanPlayer} />
        </Collapsible>

        {/* Weapon inventory & switching */}
        {humanPlayer && (
          <Collapsible title="Weapons" defaultOpen={true}>
            <WeaponsPanel
              player={humanPlayer}
              isPlayerTurn={isPlayerTurn && !aiTurnActive && !animBusy}
              onChangeWeapon={handleChangeWeapon}
            />
          </Collapsible>
        )}

        {/* Self-spells quick-cast */}
        {selfSpells.length > 0 && (
          <Collapsible title="Spells" defaultOpen={true}>
            <div style={{ padding: '6px 10px', display: 'flex', flexDirection: 'column', gap: 3 }}>
              {selfSpells.map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleSelfSpell(s.id)}
                  title={`${s.description} (${s.mpCost} MP)`}
                  style={{
                    padding: '5px 8px',
                    background: 'rgba(100,70,200,0.2)',
                    border: `1px solid rgba(100,70,200,0.4)`,
                    borderRadius: 6,
                    color: '#a888ff',
                    fontSize: 11,
                    cursor: 'pointer',
                    textAlign: 'left',
                    display: 'flex',
                    justifyContent: 'space-between',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(100,70,200,0.35)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(100,70,200,0.2)')}
                >
                  <span>🔮 {s.name}</span>
                  <span style={{ fontSize: 9, opacity: 0.7 }}>{s.mpCost} MP</span>
                </button>
              ))}
            </div>
          </Collapsible>
        )}

        <Collapsible title="Turn Order" defaultOpen={true}>
          <div style={{ padding: 6 }}>
            <TurnOrder players={players} currentPlayerId={currentPlayer?.id ?? null} />
          </div>
        </Collapsible>
      </div>}

      {/* 3D Canvas — medieval themed background */}
      <CanvasErrorBoundary>
        <Canvas
          camera={{ position: cameraPos, fov: FOV }}
          shadows
          style={{ background: '#0d0a06', flex: 1 }}
        >
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[10, 25, 10]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-far={80}
          shadow-camera-left={-22}
          shadow-camera-right={22}
          shadow-camera-top={22}
          shadow-camera-bottom={-22}
        />
        <hemisphereLight args={['#c0a060', '#2d2d1a', 0.5]} />

        {/* Medieval arena background */}
        <MedievalBg boardSize={GRID_SIZE * CELL_SIZE} />

        <Board
          gridSize={GRID_SIZE}
          cellSize={CELL_SIZE}
          selectedCell={selectedCell}
          moveCells={moveCells}
          attackCells={attackCells}
          onCellClick={handleCellClick}
        />

        {alivePlayers.map((p) => {
          const anim = playerAnims[p.id];
          return (
            <PlayerMesh
              key={p.id}
              player={p}
              gridSize={GRID_SIZE}
              cellSize={CELL_SIZE}
              isSelected={p.id === selectedPlayerId}
              isCurrentTurn={p.id === currentPlayer?.id}
              animatedPos={anim?.worldPos}
              facingAngle={anim?.facingAngle ?? 0}
              animState={anim?.animState ?? 'idle'}
              onClick={() => handlePlayerMeshClick(p)}
            />
          );
        })}

        {/* Zoom centered on board */}
        <SimpleZoom controlsRef={orbitControlsRef} />
        <OrbitControls
          ref={orbitControlsRef}
          target={[0, 0, 0]}
          maxPolarAngle={Math.PI / 2.2}
          minDistance={3}
          maxDistance={Math.max(40, GRID_SIZE * CELL_SIZE * 2.5)}
          enablePan={true}
          enableZoom={false}
          mouseButtons={{
            LEFT: THREE.MOUSE.PAN,
            MIDDLE: THREE.MOUSE.DOLLY,
            RIGHT: THREE.MOUSE.ROTATE,
          }}
          panSpeed={1.2}
        />
      </Canvas>
      </CanvasErrorBoundary>

      {/* Right sidebar — collapsible combat log + chat */}
      {!showInitiative && <div style={{
        position: 'absolute',
        top: 52,
        right: 12,
        zIndex: 20,
        width: 'clamp(170px, 16vw, 230px)',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        maxHeight: 'calc(100vh - 120px)',
        overflowY: 'auto',
        scrollbarWidth: 'thin',
        scrollbarColor: `${THEME.panelBorder} transparent`,
      }}>
        <Collapsible title="Combat Log" defaultOpen={true}>
          <CombatLog entries={gameMode === 'online' ? mpCombatLog : (gameState?.log ?? [])} />
        </Collapsible>

        <Collapsible title="💬 Chat" defaultOpen={false}>
          <ChatPanel
            playerName={playerName}
            gameMode={gameMode}
            externalMessages={mpState.serverState?.chatMessages ?? []}
            onSendMessage={(text: string) => {
              fetch('/api/game/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sender: playerName, text }),
              });
            }}
          />
        </Collapsible>
      </div>}

      {/* HUD: Turn banner */}
      {!showInitiative && (
        <button
          onClick={() => {
            if (gameMode === 'online') mpActions.disconnect();
            engineRef.current = null;
            setGameState(null);
            setSelectedPlayerId(null);
            setActionTarget(null);
            setPlayerAnims({});
            setPhase('modeSelect');
          }}
          title="Abandon battle"
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            zIndex: 30,
            background: 'rgba(0,0,0,0.5)',
            border: '1px solid rgba(180,60,60,0.4)',
            borderRadius: 8,
            color: '#e0b0b0',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            padding: '6px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            transition: 'background 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(180,60,60,0.35)'; e.currentTarget.style.color = '#ffcccc'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,0,0,0.5)'; e.currentTarget.style.color = '#e0b0b0'; }}
        >
          ← Abandon
        </button>
      )}
      <TurnBanner
        currentPlayer={currentPlayer}
        turnNumber={gameState?.turnNumber ?? 0}
        isPlayerTurn={isPlayerTurn}
        isGameOver={isGameOver}
        winner={gameState?.winner ?? null}
        humanPlayerId={gameMode === 'online' ? mpState.playerId : null}
      />

      {/* HUD: Action bar */}
      <ActionBar
        isPlayerTurn={isPlayerTurn && !aiTurnActive && !animBusy}
        isGameOver={isGameOver}
        onEndTurn={handleEndTurn}
        onRestart={handleRestart}
        onBackToMenu={() => {
          if (gameMode === 'online') mpActions.disconnect();
          engineRef.current = null;
          setGameState(null);
          setSelectedPlayerId(null);
          setActionTarget(null);
          setPlayerAnims({});
          setPhase('modeSelect');
        }}
        selectedPlayerId={selectedPlayerId}
        humanPlayer={humanPlayer}
      />

      {/* Camera recenter button */}
      <button
        onClick={handleRecenterCamera}
        title="Recenter camera"
        style={{
          position: 'absolute',
          bottom: 14,
          right: 14,
          zIndex: 30,
          width: 40,
          height: 40,
          borderRadius: '50%',
          border: `1px solid ${THEME.panelBorder}`,
          background: THEME.panelBg,
          color: THEME.gold,
          fontSize: 20,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.5)',
          transition: 'background 0.15s, transform 0.15s',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(196,163,90,0.2)'; e.currentTarget.style.transform = 'scale(1.1)'; }}
        onMouseLeave={e => { e.currentTarget.style.background = THEME.panelBg; e.currentTarget.style.transform = 'scale(1)'; }}
      >
        ⌖
      </button>

      {/* Action panel with attack options */}
      {actionTarget && (
        <ActionPanel
          target={actionTarget}
          canAttack={attackOptions.length > 0}
          onAttack={() => {
            if (attackOptions.length > 0) handleAttack(attackOptions[0].skill);
          }}
          onClose={() => setActionTarget(null)}
          screenPos={null}
          attackOptions={attackOptions}
          onAttackWithSkill={handleAttack}
        />
      )}

      {/* AI turn overlay */}
      {aiTurnActive && (
        <div style={{ position: 'absolute', bottom: 60, left: '50%', transform: 'translateX(-50%)', background: 'rgba(30,20,10,0.85)', border: `1px solid ${THEME.panelBorder}`, borderRadius: 8, padding: '8px 20px', color: '#ff8888', fontSize: 13, fontWeight: 600, zIndex: 25, letterSpacing: 0.5 }}>
          Enemy is thinking...
        </div>
      )}

      {/* Select hint when not selected */}
      {isPlayerTurn && !selectedPlayerId && !aiTurnActive && !animBusy && (
        <div style={{ position: 'absolute', bottom: 80, left: '50%', transform: 'translateX(-50%)', background: 'rgba(30,20,10,0.85)', border: `1px solid ${THEME.panelBorder}`, borderRadius: 8, padding: '8px 20px', color: THEME.gold, fontSize: 13, fontWeight: 600, zIndex: 25, letterSpacing: 0.5, animation: 'pulse 2s infinite' }}>
          Click your character to select — Move first, then attack
        </div>
      )}
    </div>
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
