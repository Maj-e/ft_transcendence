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
  AttackResult,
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
 * ZoomToMouse — makes the scroll wheel zoom toward the pointer
 * while keeping OrbitControls rotation centered on the board.
 * ────────────────────────────────────────────── */

function ZoomToMouse({ controlsRef }: { controlsRef: React.RefObject<any> }) {
  const { camera, gl } = useThree();
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const mouse = useMemo(() => new THREE.Vector2(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.5), []);

  useEffect(() => {
    const canvas = gl.domElement;
    const handler = (e: WheelEvent) => {
      e.preventDefault();
      const controls = controlsRef.current;
      if (!controls) return;

      /* Convert mouse to NDC */
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);

      /* Intersect ground plane to find where mouse points */
      const intersection = new THREE.Vector3();
      if (!raycaster.ray.intersectPlane(plane, intersection)) return;

      /* Zoom: scale distance-to-target */
      const zoomIn = e.deltaY < 0;
      const zoomFactor = zoomIn ? 0.88 : 1.12;

      const target = controls.target as THREE.Vector3;
      const dir = new THREE.Vector3().subVectors(camera.position, target);
      const dist = dir.length();
      const maxDist = Math.max(40, GRID_SIZE * CELL_SIZE * 2.5);
      const newDist = THREE.MathUtils.clamp(dist * zoomFactor, 3, maxDist);

      /* Shift OrbitControls target toward mouse intersection */
      const shiftFactor = zoomIn ? 0.12 : -0.06;
      target.x += (intersection.x - target.x) * shiftFactor;
      target.z += (intersection.z - target.z) * shiftFactor;

      /* Reposition camera keeping same direction from new target */
      dir.normalize().multiplyScalar(newDist);
      camera.position.copy(target).add(dir);

      controls.update();
    };
    canvas.addEventListener('wheel', handler, { passive: false });
    return () => canvas.removeEventListener('wheel', handler);
  }, [camera, gl, raycaster, mouse, plane, controlsRef]);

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

export default function Game() {
  /* Phase */
  const [phase, setPhase] = useState<GamePhase>('nameEntry');
  const [playerName, setPlayerName] = useState('');

  /* Engine */
  const engineRef = useRef<GameEngine | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);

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

  /* Collapsible panel states (must be before early returns to respect hooks order) */
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);

  /* Camera */
  const [cameraPos, setCameraPos] = useState<[number, number, number]>(computeCameraPos);
  useEffect(() => {
    const h = () => setCameraPos(computeCameraPos());
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, []);

  /* ── Derived ── */

  const humanPlayer = useMemo(() =>
    gameState?.players.find((p) => !p.isAI && p.alive) ?? null,
    [gameState],
  );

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

  /* ── Ranges (only when human selected and it's their turn) ── */
  const moveCells = useMemo(() => {
    if (!engineRef.current || !humanPlayer || !isPlayerTurn || selectedPlayerId !== humanPlayer.id) return [];
    return engineRef.current.getMovementRange(humanPlayer.id);
  }, [gameState, humanPlayer, isPlayerTurn, selectedPlayerId]);

  const attackCells = useMemo(() => {
    if (!engineRef.current || !humanPlayer || !isPlayerTurn || selectedPlayerId !== humanPlayer.id) return [];
    return engineRef.current.getAttackRange(humanPlayer.id);
  }, [gameState, humanPlayer, isPlayerTurn, selectedPlayerId]);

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
   * MOVE with animation
   * ────────────────────────────────────────── */

  const doAnimatedMove = useCallback(async (playerId: number, target: Position) => {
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
  }, [animateWalk]);

  /* ──────────────────────────────────────────
   * ATTACK with animation
   * ────────────────────────────────────────── */

  const doAnimatedAttack = useCallback(async (attackerId: number, targetId: number, skill: 'melee' | 'ranged' | 'magic') => {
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
  }, [animateAttack]);

  /* ──────────────────────────────────────────
   * Start game
   * ────────────────────────────────────────── */

  const startGame = useCallback((classType: CharacterClass) => {
    const engine = new GameEngine(GRID_SIZE);
    engine.onStateChange(onEngineStateChange);
    engine.addPlayer(playerName, classType, false);
    engine.spawnEnemies(NUM_ENEMIES);
    engine.startGame();
    engineRef.current = engine;
    const snap = engine.getSnapshot();
    setGameState(snap);
    initAnims(snap.players);
    setPhase('playing');
  }, [playerName, onEngineStateChange, initAnims]);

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
      while (cur.actionPoints > 0 && cur.alive && engine.state.phase === 'playing') {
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

      engine.endTurn();
      setGameState(engine.getSnapshot());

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
    if (ai.alreadyAttacked || ai.actionPoints < 1 || !ai.weapon) return false;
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
    if (ai.actionPoints < 1) return false;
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

  /* Trigger AI turns when it's an AI's turn */
  useEffect(() => {
    if (!currentPlayer || !gameState || isGameOver || aiTurnActive) return;
    if (currentPlayer.isAI) runAITurns();
  }, [currentPlayer?.id, isGameOver]);

  /* ──────────────────────────────────────────
   * Player actions
   * ────────────────────────────────────────── */

  const handleEndTurn = useCallback(() => {
    if (!engineRef.current || !isPlayerTurn || animBusy) return;
    setActionTarget(null);
    setSelectedPlayerId(null);
    engineRef.current.endTurn();
    setGameState(engineRef.current.getSnapshot());
  }, [isPlayerTurn, animBusy]);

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
    const engine = engineRef.current;
    if (!engine || !humanPlayer || !isPlayerTurn || aiTurnActive || animBusy) return;

    /* If player isn't selected yet, clicking own cell selects */
    if (cell.x === humanPlayer.position.x && cell.y === humanPlayer.position.y) {
      setSelectedPlayerId(humanPlayer.id);
      setActionTarget(null);
      return;
    }

    /* If player not selected, ignore cell clicks */
    if (selectedPlayerId !== humanPlayer.id) return;

    /* Check if clicked on another player → show action panel */
    const clickedPlayer = engine.getPlayerAt(cell);
    if (clickedPlayer && clickedPlayer.id !== humanPlayer.id) {
      setActionTarget(clickedPlayer);
      return;
    }

    /* Empty cell → try to move with animation */
    doAnimatedMove(humanPlayer.id, cell);
    setActionTarget(null);
  }, [humanPlayer, isPlayerTurn, aiTurnActive, animBusy, selectedPlayerId, doAnimatedMove]);

  /* Player mesh click */
  const handlePlayerMeshClick = useCallback((player: GamePlayer) => {
    const engine = engineRef.current;
    if (!engine || !humanPlayer || aiTurnActive || animBusy) return;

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
    if (!engineRef.current || !humanPlayer || !actionTarget || !isPlayerTurn) return;
    setActionTarget(null);
    await doAnimatedAttack(humanPlayer.id, actionTarget.id, skill);
  }, [humanPlayer, actionTarget, isPlayerTurn, doAnimatedAttack]);

  const handleRestart = useCallback(() => {
    engineRef.current = null;
    setGameState(null);
    setSelectedPlayerId(null);
    setActionTarget(null);
    setPlayerAnims({});
    setPhase('classSelect');
  }, []);

  /* Can the human attack the target and with what skills? */
  const attackOptions = useMemo(() => {
    if (!engineRef.current || !humanPlayer || !actionTarget || !isPlayerTurn || selectedPlayerId !== humanPlayer.id) return [];
    const validTargets = engineRef.current.getValidTargets(humanPlayer.id);
    const canHit = validTargets.some((t) => t.id === actionTarget.id);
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
    if (humanPlayer.spells && humanPlayer.spells.length > 0) {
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
  }, [humanPlayer, actionTarget, isPlayerTurn, selectedPlayerId, gameState]);

  /* Available self-cast spells (heal, buff, teleport) */
  const selfSpells = useMemo(() => {
    if (!engineRef.current || !humanPlayer || !isPlayerTurn || selectedPlayerId !== humanPlayer.id) return [];
    const available = engineRef.current.getAvailableSpells(humanPlayer.id);
    return available
      .map((sid) => SPELLS[sid])
      .filter((s) => s && (s.target === 'self'));
  }, [humanPlayer, isPlayerTurn, selectedPlayerId, gameState]);

  const handleSelfSpell = useCallback((spellId: string) => {
    if (!engineRef.current || !humanPlayer) return;
    engineRef.current.castSpell(humanPlayer.id, spellId);
    setGameState(engineRef.current.getSnapshot());
  }, [humanPlayer]);

  /* ──────────────────────────────────────────
   * RENDER
   * ────────────────────────────────────────── */

  if (phase === 'nameEntry') {
    return <PlayerNameForm onSubmit={(name) => { setPlayerName(name); setPhase('classSelect'); }} />;
  }
  if (phase === 'classSelect') {
    return <ClassSelect playerName={playerName} onSelect={startGame} />;
  }

  const players = gameState?.players ?? [];
  const alivePlayers = players.filter((p) => p.alive);
  const selectedCell = selectedPlayerId === humanPlayer?.id ? humanPlayer?.position ?? null : null;

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: 'radial-gradient(ellipse at center, #1f1a12 0%, #0d0a06 60%, #050403 100%)',
        display: 'flex',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: "'Segoe UI', sans-serif",
      }}
      onPointerDown={handlePointerDown}
    >
      {/* Left sidebar — collapsible responsive panels */}
      <div style={{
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
      </div>

      {/* 3D Canvas — medieval themed background */}
      <CanvasErrorBoundary>
        <Canvas
          camera={{ position: cameraPos, fov: FOV }}
          shadows
          style={{ background: '#0d0a06', flex: 1 }}
        >
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[10, 20, 10]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-far={60}
          shadow-camera-left={-15}
          shadow-camera-right={15}
          shadow-camera-top={15}
          shadow-camera-bottom={-15}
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

        {/* Zoom toward mouse, rotation stays around board center */}
        <ZoomToMouse controlsRef={orbitControlsRef} />
        <OrbitControls
          ref={orbitControlsRef}
          target={[0, 0, 0]}
          maxPolarAngle={Math.PI / 2.2}
          minDistance={3}
          maxDistance={Math.max(40, GRID_SIZE * CELL_SIZE * 2.5)}
          enablePan={false}
          enableZoom={false}
        />
      </Canvas>
      </CanvasErrorBoundary>

      {/* Right sidebar — collapsible combat log + chat */}
      <div style={{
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
          <CombatLog entries={gameState?.log ?? []} />
        </Collapsible>

        <Collapsible title="💬 Chat" defaultOpen={false}>
          <ChatPanel playerName={playerName} />
        </Collapsible>
      </div>

      {/* HUD: Turn banner */}
      <TurnBanner
        currentPlayer={currentPlayer}
        turnNumber={gameState?.turnNumber ?? 0}
        isPlayerTurn={isPlayerTurn}
        isGameOver={isGameOver}
        winner={gameState?.winner ?? null}
      />

      {/* HUD: Action bar */}
      <ActionBar
        isPlayerTurn={isPlayerTurn && !aiTurnActive && !animBusy}
        isGameOver={isGameOver}
        onEndTurn={handleEndTurn}
        onRestart={handleRestart}
        selectedPlayerId={selectedPlayerId}
        humanPlayer={humanPlayer}
      />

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
          Click your character to select
        </div>
      )}
    </div>
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
