/**
 * Game.tsx — Main game orchestrator.
 *
 * Phase flow:  modeSelect → [online: joinType →] classSelect → lobby → initiative → playing → gameOver
 *
 * This file wires together all sub-modules:
 *   • gameHelpers      – constants, grid↔world, camera math
 *   • useAnimations    – walk / attack / remote-move animation hooks
 *   • useGameActions   – move, attack, end-turn, weapon-change handlers
 *   • useAI            – AI turn loop (local mode only)
 *   • PhaseScreens     – name entry, mode-select, join-type UI
 *   • SimpleZoom       – scroll-wheel zoom component
 *   • CanvasErrorBoundary – 3-D crash recovery
 *   • LeftSidebar      – player stats, weapons, spells, turn order
 *   • RightSidebar     – combat log, game chat
 *   • GameScene        – Three.js Canvas (board, lights, player meshes, controls)
 *   • GameOverlays     – initiative, countdown, abandon, action panel, hints
 *
 * The render section delegates to extracted sub-components so each concern
 * lives in its own file, making diffs and merges cleaner.
 */

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

/* ── Type imports ── */
import type {
  Position, CharacterClass, GamePlayer, GameState, GamePhase, GameMode,
  CombatLogEntry,
} from './types';
import { THEME, getMeleeAttack, getRangedAttack, getMagicAttack } from './types';
import { SPELLS, TALENTS } from './gameData';
import type { AnimState } from './PlayerMesh';
import { manhattan, chebyshev } from './Actions';

/* ── Sub-modules ── */
import { GameEngine } from './GameEngine';
import ClassSelect from './ClassSelect';
import { ActionBar, TurnBanner } from './HUD';
import LobbyScreen from './LobbyScreen';
import type { InitiativeRollData } from './InitiativeRoll';
import { useMultiplayer } from './useMultiplayer';
import { useGameChat } from './useGameChat';
import {
  playSoundSpell, playSoundHeal, playSoundDeath, playSoundTurnStart,
  playSoundSelect, playSoundInitiative, playSoundArea,
  playSoundBuff, playSoundDebuff, playSoundMeleeHit, playSoundRangedHit,
  playSoundMiss, playSoundClick, playSoundWalk,
} from './useSound';

/* ── Extracted helpers & hooks ── */
import {
  GRID_SIZE, CELL_SIZE, FOV, NUM_ENEMIES,
  gridToWorld, computeCameraPos,
} from './gameHelpers';
import { useAnimations, type PlayerAnim } from './useAnimations';
import { useGameActions } from './useGameActions';
import { useAI } from './useAI';
import { ModeSelectScreen, JoinTypeScreen } from './PhaseScreens';
import { getCurrentUser } from '../../lib/auth';
import type { OnlineJoinType } from './PhaseScreens';
import { buildUrl } from '../../lib/api';

/* ── Extracted render sub-components ── */
import CanvasErrorBoundary from './CanvasErrorBoundary';
import LeftSidebar from './LeftSidebar';
import RightSidebar from './RightSidebar';
import GameScene from './GameScene';
import GameOverlays from './GameOverlays';

/* ──────────────────────────────────────────────
 * Server ↔ Frontend spell catalog normalisation
 * ────────────────────────────────────────────── */

/** Infer a frontend-style spell type from the backend `effects` object. */
function inferSpellType(spell: any): 'damage' | 'heal' | 'buff' | 'debuff' | 'utility' {
  const fx = spell.effects ?? {};
  if (fx.teleport) return 'utility';
  if (fx.damage || fx.aoeDamage || fx.chainDamage) return 'damage';
  if (fx.heal != null) return 'heal';
  if (fx.buff) return 'buff';
  if (fx.debuff) return 'debuff';
  // Fallback by target
  if (spell.target === 'enemy') return 'damage';
  if (spell.target === 'area') return 'damage';
  if (spell.target === 'ally') return 'heal';
  if (spell.target === 'self') return 'buff';
  return 'utility';
}

/**
 * Transform the server-side spell catalog so every entry matches the
 * frontend `Spell` shape used by all memos in Game.tsx.
 *
 * Key differences handled:
 *   • id   — server uses "sp01"; we replace with the catalog key ("magic_missile")
 *   • type — server always sends "active"; we infer damage/heal/buff/debuff/utility
 *   • mpCost vs costMP — server uses costMP; we normalise to mpCost
 *   • damage / healing / aoeRadius extracted from nested effects
 *   • target 'ally' heals are also available as self-casts
 */
function normalizeServerCatalog(raw: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [key, spell] of Object.entries(raw)) {
    if (!spell) continue;
    const fx = spell.effects ?? {};
    out[key] = {
      ...spell,
      id: key, // use catalog key, not "sp01"
      mpCost: spell.mpCost ?? spell.costMP ?? 0,
      type: spell.type === 'active' ? inferSpellType(spell) : spell.type,
      damage: fx.damage?.amount ?? fx.aoeDamage?.amount ?? fx.chainDamage?.amount ?? spell.damage,
      healing: typeof fx.heal === 'number' ? fx.heal : spell.healing,
      aoeRadius: fx.aoeDamage?.radius ?? fx.chainDamage?.targets ?? spell.aoeRadius,
    };
  }
  return out;
}

/* ══════════════════════════════════════════════
 * MAIN COMPONENT
 * ══════════════════════════════════════════════ */

export default function Game() {
  /* ── Core phase state ── */
  const [phase, setPhase]               = useState<GamePhase>('modeSelect');
  const [playerName, setPlayerName]     = useState('');
  const [authUserId, setAuthUserId]     = useState<string | undefined>(undefined);
  const navigate = useNavigate();

  /* ── Auto-fetch player name from authenticated user on mount ── */
  useEffect(() => {
    getCurrentUser().then((u) => {
      if (u?.id) setAuthUserId(u.id);
      if (u?.login) setPlayerName(u.login);
      else if (u?.username) setPlayerName(u.username);
      else if (u?.displayName) setPlayerName(u.displayName);
      else if (u?.name) setPlayerName(u.name);
      else navigate('/home');
    }).catch(() => navigate('/home'));
  }, [navigate]);
  const [gameMode, setGameMode]         = useState<GameMode>('local');
  const [selectedClass, setSelectedClass] = useState<CharacterClass>('fighter');
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | undefined>(undefined);
  const [onlineJoinType, setOnlineJoinType] = useState<OnlineJoinType | null>(null);

  /* ── Game engine (local mode) ── */
  const engineRef = useRef<GameEngine | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);

  /* ── Multiplayer hook ── */
  const [mpState, mpActions] = useMultiplayer(authUserId);

  /* ── Normalised spell catalog (server→frontend shape) ── */
  const spellCatalog = useMemo<Record<string, any>>(() => {
    if (gameMode !== 'online') return SPELLS;
    const raw = mpState.serverState?.spellCatalog;
    if (!raw || Object.keys(raw).length === 0) return SPELLS;
    return normalizeServerCatalog(raw);
  }, [gameMode, mpState.serverState?.spellCatalog]);

  /* ── Game Chat hook — active during lobby + playing phases in online mode ── */
  const chatActive = gameMode === 'online' && (phase === 'lobby' || phase === 'playing' || phase === 'initiative');
  const chat = useGameChat(chatActive, playerName, mpState.gameId);

  /* ── Derived: is this client a spectator? ── */
  const isSpectator = mpState.spectatorId != null && mpState.playerId == null;

  /* ── UI interaction state ── */
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [actionTarget, setActionTarget]         = useState<GamePlayer | null>(null);
  const [aiTurnActive, setAiTurnActive]         = useState(false);
  const [animBusy, setAnimBusy]                 = useState(false);

  /* ── Area spell targeting mode (spellId when active, null otherwise) ── */
  const [areaSpellPending, setAreaSpellPending] = useState<string | null>(null);

  /* ── Area talent targeting mode (talentId when active, null otherwise) ── */
  const [areaTalentPending, setAreaTalentPending] = useState<string | null>(null);

  /* ── Ability activation feedback toast ── */
  const [abilityToast, setAbilityToast] = useState<{ msg: string; key: number } | null>(null);
  const abilityToastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ── Hovered cell for AoE impact preview ── */
  const [hoveredCell, setHoveredCell] = useState<Position | null>(null);

  /* ── Per-player animation map ── */
  const [playerAnims, setPlayerAnims] = useState<Record<string, PlayerAnim>>({});

  /* ── Recently-dead players: kept visible for death animation ── */
  const [dyingIds, setDyingIds] = useState<Set<string>>(new Set());
  const prevAliveRef = useRef<Set<string>>(new Set());
  /** Tracks players who already had leftGame=true so we only animate the transition once */
  const prevLeftGameRef = useRef<Set<string>>(new Set());

  /* ── Refs ── */
  const orbitControlsRef     = useRef<any>(null);
  const pointerDown          = useRef<{ time: number; x: number; y: number } | null>(null);
  const animatingPlayersRef  = useRef<Set<string>>(new Set());
  const prevPositionsRef     = useRef<Record<string, Position>>({});
  const prevTurnNumberRef    = useRef<number>(0);
  const areaSpellCastRef     = useRef<((pos: Position) => void) | null>(null);
  const areaTalentCastRef    = useRef<((pos: Position) => void) | null>(null);

  /* ── Initiative overlay ── */
  const [initiativeRolls, setInitiativeRolls]     = useState<InitiativeRollData[]>([]);
  const [initiativeFading, setInitiativeFading]   = useState(false);

  /* ── Multiplayer combat log ── */
  const [mpCombatLog, setMpCombatLog] = useState<CombatLogEntry[]>([]);
  const mpLogId = useRef(0);
  /** Tracks the last actionLog id for which we played attacker animations */

  /* ── Post-game countdown (online) ── */
  const [countdown, setCountdown] = useState<number | null>(null);

  /* ── Camera ── */
  const [cameraPos, setCameraPos] = useState<[number, number, number]>(computeCameraPos);
  useEffect(() => {
    const h = () => setCameraPos(computeCameraPos());
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, []);

  /** Show a brief floating toast when an ability activates. */
  const showAbilityToast = useCallback((msg: string) => {
    if (abilityToastTimer.current) clearTimeout(abilityToastTimer.current);
    setAbilityToast({ msg, key: Date.now() });
    abilityToastTimer.current = setTimeout(() => setAbilityToast(null), 2200);
  }, []);

  /* ──────────────────────────────────────────
   * Hooks from sub-modules
   * ────────────────────────────────────────── */

  const { animateWalk, animateAttack, animateRemoteMove } = useAnimations(
    setPlayerAnims, animatingPlayersRef,
  );

  /* ── Derived values ── */
  const humanPlayer = useMemo(() => {
    if (!gameState) return null;
    if (gameMode === 'online') {
      return gameState.players.find((p) => p.id === mpState.playerId && p.alive) ?? null;
    }
    return gameState.players.find((p) => !p.isAI && p.alive) ?? null;
  }, [gameState, gameMode, mpState.playerId]);

  /* Stable player ID that persists after death (for Victory/Defeat detection) */
  const stableHumanPlayerId = useMemo(() => {
    if (gameMode === 'online') return mpState.playerId ?? null;
    const p = gameState?.players.find((pl) => !pl.isAI);
    return p?.id ?? null;
  }, [gameState, gameMode, mpState.playerId]);

  /* Team info for Victory/Defeat banner */
  const myTeamId = useMemo(() => {
    if (!stableHumanPlayerId || !gameState) return null;
    const p = gameState.players.find((pl) => pl.id === stableHumanPlayerId);
    return p?.teamId ?? null;
  }, [gameState, stableHumanPlayerId]);

  const winningTeam = useMemo(() => {
    const w = (gameState as any)?.winner as any;
    return w?.teamId ?? null;
  }, [gameState]);

  const currentPlayer = useMemo(() => {
    if (!gameState) return null;
    const alive = gameState.players.filter((p) => p.alive);
    return alive[gameState.currentTurnIndex % alive.length] ?? null;
  }, [gameState]);

  const isPlayerTurn = Boolean(currentPlayer && humanPlayer && currentPlayer.id === humanPlayer.id);
  const isGameOver   = gameState?.phase === 'gameOver';
  const hostPlayerId = mpState.serverState?.hostId ?? mpState.serverState?.hostPlayerId ?? null;
  const localPlayerId = mpState.playerId;
  const localLobbyPlayer = mpState.lobbyPlayers.find((p) => p.name === playerName);
  const isHost = hostPlayerId != null && (
    (localPlayerId != null && String(hostPlayerId) === String(localPlayerId)) ||
    (localLobbyPlayer != null && String(hostPlayerId) === String(localLobbyPlayer.id))
  );
  const resolveGameId = useCallback(async (forSpectate: boolean): Promise<string | null> => {
    try {
      const res = await fetch(buildUrl('/api/game'));
      if (!res.ok) return null;
      const games = await res.json();
      if (!Array.isArray(games) || games.length === 0) return null;

      const waiting = games.find((g: any) => !g?.started && g?.status !== 'finished');
      const inProgress = games.find((g: any) => g?.started || g?.status === 'in-game');

      if (forSpectate) {
        return inProgress?.gameId ?? waiting?.gameId ?? null;
      }
      return waiting?.gameId ?? null;
    } catch {
      return null;
    }
  }, []);

  const { doAnimatedMove, doAnimatedAttack, doLocalEndTurn, handleEndTurn, handleChangeWeapon } =
    useGameActions({
      engineRef, gameState, gameMode, humanPlayer, isPlayerTurn, animBusy,
      mpActions,
      setGameState, setAnimBusy,
      animateWalk, animateAttack, animatingPlayersRef, setPlayerAnims,
    });

  const { runAITurns } = useAI({
    engineRef, setGameState, setPlayerAnims,
    setAiTurnActive, setAnimBusy,
    animateWalk,
  });

  /* ──────────────────────────────────────────
   * Helper: initialise anim state for a set of players
   * ────────────────────────────────────────── */

  const initAnims = useCallback((players: GamePlayer[]) => {
    const map: Record<string, PlayerAnim> = {};
    for (const p of players) {
      const w = gridToWorld(p.position);
      /* If player is already dead (spectator joining mid-game), start in death pose */
      map[p.id] = { animState: p.alive ? 'idle' : 'death', worldPos: w, facingAngle: 0 };
      /* Seed prevPositionsRef so the first sync doesn't animate phantom moves */
      prevPositionsRef.current[p.id] = { ...p.position };
    }
    setPlayerAnims(map);
    /* Seed alive tracking */
    prevAliveRef.current = new Set(players.filter((p) => p.alive).map((p) => p.id));
    /* Seed leftGame tracking */
    prevLeftGameRef.current = new Set(players.filter((p) => (p as any).leftGame).map((p) => p.id));
  }, []);

  /* ── Detect newly-dead players → trigger death animation, corpse stays visible ── */
  useEffect(() => {
    if (!gameState) return;
    const currentAlive = new Set(gameState.players.filter((p) => p.alive).map((p) => p.id));
    const newlyDead: string[] = [];
    for (const id of prevAliveRef.current) {
      if (!currentAlive.has(id)) {
        newlyDead.push(id);
      }
    }
    prevAliveRef.current = currentAlive;

    /* Detect players who just left the game (leftGame went false → true) */
    const currentLeftGame = new Set(gameState.players.filter((p) => (p as any).leftGame).map((p) => p.id));
    const newlyLeft: string[] = [];
    for (const id of currentLeftGame) {
      if (!prevLeftGameRef.current.has(id)) {
        newlyLeft.push(id);
        if (!newlyDead.includes(id)) {
          newlyDead.push(id);
        }
      }
    }
    prevLeftGameRef.current = currentLeftGame;

    if (newlyDead.length === 0) return;

    /* Play death sound for players who just left the game */
    if (newlyLeft.length > 0) playSoundDeath();

    /* Add players who LEFT to dying set (they'll disappear after animation).
     * Players who died in combat stay visible as corpses — no dyingIds needed. */
    if (newlyLeft.length > 0) {
      setDyingIds((prev) => {
        const next = new Set(prev);
        for (const id of newlyLeft) next.add(id);
        return next;
      });
    }

    /* Set death animation for all newly dead */
    setPlayerAnims((prev) => {
      const next = { ...prev };
      for (const id of newlyDead) {
        next[id] = { ...next[id], animState: 'death' };
      }
      return next;
    });

    /* Only remove from dying set (and thus hide) players who LEFT the game */
    const leftTimers = newlyLeft.map((id) =>
      setTimeout(() => {
        setDyingIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }, 2000),
    );
    return () => leftTimers.forEach(clearTimeout);
  }, [gameState]);

  /* ──────────────────────────────────────────
   * EFFECTS — server state sync, auto-transitions
   * ────────────────────────────────────────── */

  /** Sync server state → local gameState during online play.
   *  Also runs during 'initiative' so early abandons are detected. */
  useEffect(() => {
    if (gameMode !== 'online' || (phase !== 'playing' && phase !== 'initiative')) return;
    const ss = mpState.serverState;
    if (!ss || !ss.players || !Array.isArray(ss.players) || ss.players.length === 0) return;

    /* If the game hasn't started yet (spectator joined pre-start), show empty board */
    if (!ss.started) {
      setGameState({ players: [], map: ss.map ?? [], currentTurnIndex: 0, turnNumber: 0, phase: 'playing', log: [], winner: null } as any);
      return;
    }

    const serverPlayers: GamePlayer[] = ss.players.map((sp: any) => ({
      id: sp.id,
      name: sp.name,
      position: sp.position ?? { x: 0, y: 0 },
      classType: (sp.classType ?? 'fighter') as CharacterClass,
      isAI: false,
      actionPoints: sp.actionPoints ?? 1,
      defaultActionPoints: 1,
      alreadyAttacked: sp.hasCommitted ?? false,
      str: sp.str ?? 5, dex: sp.dex ?? 5, con: sp.con ?? 5, int: sp.int ?? 5,
      melee: sp.melee ?? 0, ranged: sp.ranged ?? 0, magic: sp.magic ?? 0,
      bonuses: sp.bonuses ?? {},
      maxHP: sp.maxHP ?? 20, currentHP: sp.currentHP ?? 20,
      movement: sp.movement ?? 6, weapon: sp.weapon ?? null,
      inventory: sp.inventory ?? [], talents: sp.talents ?? [],
      buffs: sp.buffs ?? [], hasMoved: sp.hasMoved ?? false,
      hasCommitted: sp.hasCommitted ?? false, moveCount: sp.moveCount ?? 0,
      alive: sp.alive ?? !sp.isDead,
      teamId: sp.teamId ?? null,
      magicPoints: sp.magicPoints ?? 0, maxMagicPoints: sp.maxMagicPoints ?? 0,
      spells: sp.spells ?? [], cooldowns: sp.cooldowns ?? {},
      leftGame: sp.leftGame ?? false,
      equippedPotion: sp.equippedPotion ?? null,
    }));

    const alivePlayers = serverPlayers.filter((p) => p.alive);
    const activeId     = ss.activePlayerId;
    const currentIdx   = alivePlayers.findIndex((p) => p.id === activeId);
    const onlyOneAlive = alivePlayers.length <= 1 && serverPlayers.length > 1;
    const serverGameOver = ss.gameOver === true;
    const isOver = onlyOneAlive || serverGameOver;

    /* Sync server actionLog → mpCombatLog (shared across all clients) */
    const serverLog: any[] = ss.actionLog ?? [];
    /* Collect remote-attack targets whose HP should be deferred (shown after animation) */
    const deferredHP = new Map<string, { hp: number; alive: boolean }>();

    if (serverLog.length > 0) {
      const lastSeenId = mpLogId.current;
      const newEntries = serverLog.filter((e: any) => e.id > lastSeenId);
      if (newEntries.length > 0) {
        const mapped: CombatLogEntry[] = newEntries.map((e: any) => ({
          id: e.id,
          turn: ss.turnNumber ?? 1,
          message: e.text,
          type: e.type as CombatLogEntry['type'],
        }));
        setMpCombatLog((prev) => [...prev, ...mapped]);
        mpLogId.current = serverLog[serverLog.length - 1].id;

        /* ── Trigger animations & sounds from structured actionLog entries ── */
        for (const entry of newEntries) {
          const aId = (entry as any).attackerId ?? (entry as any).casterId;
          const tId = (entry as any).targetId;

          /* ── Attack / miss entries ── */
          if ((entry.type === 'attack' || entry.type === 'miss') && aId != null && tId != null) {
            /* Local attacker already animated via doAnimatedAttack — skip */
            if (aId === mpState.playerId) continue;

            const attacker = serverPlayers.find((p) => p.id === aId);
            const target   = serverPlayers.find((p) => p.id === tId);
            if (!attacker || !target) continue;

            const isRanged = attacker.weapon?.attack_skill === 'ranged' || attacker.weapon?.attack_skill === 'magic';
            const angle = Math.atan2(target.position.x - attacker.position.x, target.position.y - attacker.position.y);

            /* Defer the target's HP update until the hit animation plays (400ms).
             * This prevents the HP bar from dropping before the attacker swings. */
            const prevTarget = gameState?.players.find((p) => p.id === tId);
            if (prevTarget && entry.type === 'attack') {
              deferredHP.set(tId, { hp: target.currentHP, alive: target.alive });
            }

            /* Sound for remote attack/miss */
            if (entry.type === 'attack') {
              if (isRanged) playSoundRangedHit(); else playSoundMeleeHit();
            } else {
              playSoundMiss();
            }

            /* Attacker swing / shot */
            setPlayerAnims((prev) => ({
              ...prev,
              [aId]: { ...prev[aId], animState: (isRanged ? 'attack_ranged' : 'attack_melee') as AnimState, facingAngle: angle },
            }));

            /* Target hit / death after 400 ms — also apply real HP at this point */
            const capturedTarget = target;
            setTimeout(() => {
              setPlayerAnims((prev) => ({
                ...prev,
                [tId]: { ...prev[tId], animState: (capturedTarget.alive ? 'hit' : 'death') as AnimState },
              }));
              if (!capturedTarget.alive) playSoundDeath();
              /* Apply the real HP now that the hit animation is playing */
              setGameState((prev) => {
                if (!prev) return prev;
                return {
                  ...prev,
                  players: prev.players.map((p) =>
                    p.id === tId ? { ...p, currentHP: capturedTarget.currentHP, alive: capturedTarget.alive } : p
                  ),
                };
              });
            }, 400);

            /* Reset to idle after 800 ms */
            setTimeout(() => {
              setPlayerAnims((prev) => {
                const next = { ...prev };
                next[aId] = { ...prev[aId], animState: 'idle' as AnimState };
                if (capturedTarget.alive) {
                  next[tId] = { ...prev[tId], animState: 'idle' as AnimState };
                }
                return next;
              });
            }, 800);
          }

          /* ── Spell entries from remote players ── */
          if (entry.type === 'spell' && aId != null && aId !== mpState.playerId) {
            /* Animate caster */
            setPlayerAnims((prev) => ({
              ...prev,
              [aId]: { ...prev[aId], animState: 'attack_ranged' as AnimState },
            }));
            setTimeout(() => {
              setPlayerAnims((prev) => ({
                ...prev,
                [aId]: { ...prev[aId], animState: 'idle' as AnimState },
              }));
            }, 700);
            const text = (entry.text ?? '').toLowerCase();
            if (text.includes('heal')) playSoundHeal();
            else if (text.includes('buff')) playSoundBuff();
            else if (text.includes('debuff')) playSoundDebuff();
            else if (text.includes('damage') || text.includes('aoe') || text.includes('chain')) playSoundSpell();
            else playSoundSpell();
          }

          /* ── Kill entries (remote) ── */
          if (entry.type === 'kill' && aId !== mpState.playerId) {
            playSoundDeath();
          }
        }
      }
    }

    /* For remote attack targets, use the PREVIOUS HP initially so the HP bar
     * doesn't drop until the hit animation plays (deferred via setTimeout above). */
    const finalPlayers = deferredHP.size > 0
      ? serverPlayers.map((p) => {
          const prev = gameState?.players.find((gp) => gp.id === p.id);
          if (deferredHP.has(p.id) && prev) {
            return { ...p, currentHP: prev.currentHP, alive: prev.alive };
          }
          return p;
        })
      : serverPlayers;

    const gs: GameState = {
      players: finalPlayers,
      map: ss.map ?? [],
      currentTurnIndex: currentIdx >= 0 ? currentIdx : 0,
      turnNumber: ss.turnNumber ?? 1,
      phase: isOver ? 'gameOver' : 'playing',
      winner: isOver ? alivePlayers[0] ?? null : null,
      log: mpCombatLog,
      logIdCounter: mpLogId.current,
    };
    setGameState(gs);

    /* If the game ended during initiative (early abandon), jump to playing so UI renders */
    if (isOver && phase === 'initiative') {
      setPhase('playing');
    }

    prevTurnNumberRef.current = ss.turnNumber ?? 1;

    /* Update anim positions (skip animated players) */
    setPlayerAnims((prev) => {
      const next = { ...prev };
      for (const p of serverPlayers) {
        const w = gridToWorld(p.position);
        if (animatingPlayersRef.current.has(p.id)) continue;
        if (!next[p.id]) {
          next[p.id] = { animState: p.alive ? 'idle' : 'death', worldPos: w, facingAngle: 0 };
        } else {
          next[p.id] = { ...next[p.id], worldPos: w };
        }
      }
      return next;
    });

    /* Detect & animate remote player movement */
    for (const p of serverPlayers) {
      const prevPos = prevPositionsRef.current[p.id];
      if (
        prevPos && p.id !== mpState.playerId &&
        (prevPos.x !== p.position.x || prevPos.y !== p.position.y) &&
        !animatingPlayersRef.current.has(p.id)
      ) {
        playSoundWalk();
        animateRemoteMove(p.id, prevPos, p.position);
      }
      prevPositionsRef.current[p.id] = { ...p.position };
    }


  }, [mpState.serverState, gameMode, phase, animateRemoteMove, mpState.playerId]);

  /** Auto-transition: non-host player detects started=true during lobby polling. */
  useEffect(() => {
    if (gameMode !== 'online' || phase !== 'lobby') return;
    const ss = mpState.serverState;
    if (!ss?.started) return;

    /* If the game is already over (spectator re-joining a finished game),
     * skip initiative rolls and go straight to playing — the state-sync
     * effect will set phase to gameOver from the server state. */
    const serverGameOver = ss.gameOver === true;

    const sp = ss.players ?? [];
    const fakePlayers: GamePlayer[] = sp.map((p: any) => ({
      id: p.id, name: p.name,
      position: p.position ?? { x: 0, y: 0 },
      classType: (p.classType ?? 'fighter') as CharacterClass,
      isAI: false,
      actionPoints: 1, defaultActionPoints: 1, alreadyAttacked: false,
      str: p.str ?? 5, dex: p.dex ?? 5, con: p.con ?? 5, int: p.int ?? 5,
      melee: p.melee ?? 0, ranged: p.ranged ?? 0, magic: p.magic ?? 0,
      maxHP: p.maxHP ?? 20, currentHP: p.currentHP ?? 20,
      movement: p.movement ?? 6, weapon: p.weapon ?? null, inventory: p.inventory ?? [],
      talents: p.talents ?? [], buffs: p.buffs ?? [],
      hasMoved: p.hasMoved ?? false, hasCommitted: p.hasCommitted ?? false,
      alive: p.alive ?? (p.isDead === true ? false : true),
      teamId: p.teamId ?? null,
      magicPoints: p.magicPoints ?? 0, maxMagicPoints: p.maxMagicPoints ?? 0,
      spells: p.spells ?? [], cooldowns: p.cooldowns ?? {},
      leftGame: p.leftGame ?? false,
    }));

    const alivePlayers = fakePlayers.filter((p) => p.alive);
    const isOver = serverGameOver || (alivePlayers.length <= 1 && fakePlayers.length > 1);

    setGameState({
      players: fakePlayers, currentTurnIndex: 0, turnNumber: ss.turnNumber ?? 1,
      phase: isOver ? 'gameOver' : 'playing',
      winner: isOver ? alivePlayers[0] ?? null : null,
      log: [], logIdCounter: 0,
    } as any);
    initAnims(fakePlayers);

    /* Skip initiative rolls if game is already over or we're a spectator */
    const rolls = ss.initiativeRolls;
    if (!isSpectator && !serverGameOver && rolls && rolls.length > 0) {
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
  }, [mpState.serverState, gameMode, phase, initAnims, isSpectator]);

  /** Trigger AI turns when it's an AI's turn (local mode only). */
  useEffect(() => {
    if (gameMode === 'online') return;
    if (phase !== 'playing') return;
    if (!currentPlayer || !gameState || isGameOver || aiTurnActive) return;
    if (currentPlayer.isAI) runAITurns();
  }, [currentPlayer?.id, isGameOver, gameMode, phase, aiTurnActive, runAITurns, currentPlayer, gameState]);

  /** Auto-end-turn when no actions remain. */
  useEffect(() => {
    if (!isPlayerTurn || animBusy || !humanPlayer || isGameOver) return;
    if (phase !== 'playing') return;
    const moveCount    = (humanPlayer as any).moveCount ?? 0;
    const hasCommitted = humanPlayer.hasCommitted;
    if (moveCount >= 2 || hasCommitted) {
      const timer = setTimeout(() => {
        if (gameMode === 'online') {
          mpActions.sendAction({ type: 'endTurn' });
        } else {
          doLocalEndTurn();
        }
        setActionTarget(null);
        setSelectedPlayerId(null);
        setAreaSpellPending(null);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [humanPlayer?.hasCommitted, (humanPlayer as any)?.moveCount, isPlayerTurn, animBusy, gameMode, phase, isGameOver, humanPlayer, mpActions, doLocalEndTurn]);

  /** Play turn-start chime when it becomes the human player's turn. */
  useEffect(() => {
    if (phase !== 'playing' || !isPlayerTurn || isGameOver) return;
    playSoundTurnStart();
  }, [isPlayerTurn, phase, isGameOver]);

  /* ──────────────────────────────────────────
   * Callbacks
   * ────────────────────────────────────────── */

  /** Initiative roll overlay finished — fade out, then switch to playing. */
  const onInitiativeComplete = useCallback(() => {
    setInitiativeFading(true);
    setTimeout(() => {
      setPhase('playing');
      setInitiativeFading(false);
    }, 500);
  }, []);

  /** Recenter the camera to the default position. */
  const handleRecenterCamera = useCallback(() => {
    const controls = orbitControlsRef.current;
    if (!controls) return;
    const cam = controls.object;
    const pos = computeCameraPos();
    cam.position.set(pos[0], pos[1], pos[2]);
    controls.target.set(0, 0, 0);
    controls.update();
  }, []);

  /** Start a new game (called from ClassSelect). */
  const startGame = useCallback(async (classType: CharacterClass, charData?: import('./ClassSelect').CharacterData, characterId?: string) => {
    setSelectedClass(classType);
    setSelectedCharacterId(characterId);
    if (gameMode === 'online') {
      if (onlineJoinType === 'create') {
        /* Room was already created in joinType phase with a placeholder class.
          Now update to the real class the player picked. */
        await mpActions.updatePlayerClass(classType, characterId);
        setPhase('lobby');
      } else if (onlineJoinType === 'join') {
        /* Use stored gameId from room browser selection, or fall back to resolving */
        const pendingId = (window as any).__pendingGameId as string | undefined;
        delete (window as any).__pendingGameId;
        const gameId = pendingId ?? await resolveGameId(false);
        if (!gameId) {
          setPhase('joinType');
          return;
        }
        /* Join BEFORE transitioning to lobby so serverState has gameMode */
        const success = await mpActions.joinGame(gameId, playerName, classType, characterId);
        if (success) {
          setPhase('lobby');
        } else {
          setPhase('joinType');
        }
      } else if (onlineJoinType === 'spectate') {
        /* Use stored gameId from room browser selection, or fall back to resolving */
        const pendingId = (window as any).__pendingGameId as string | undefined;
        delete (window as any).__pendingGameId;
        const gameId = pendingId ?? await resolveGameId(true);
        if (!gameId) {
          setPhase('joinType');
          return;
        }
        /* Spectate BEFORE transitioning to lobby */
        const success = await mpActions.joinSpectator(gameId, playerName, classType);
        if (success) {
          setPhase('lobby');
        } else {
          setPhase('joinType');
        }
      }
      return;
    }
    /* Local mode: create engine, spawn AI, roll initiative */
    const engine = new GameEngine(GRID_SIZE);
    engine.onStateChange((state: GameState) => setGameState(state));
    engine.addPlayer(playerName, classType, false, charData);
    engine.spawnEnemies(NUM_ENEMIES);
    const rollData = engine.startGame();
    engineRef.current = engine;

    const snap = engine.getSnapshot();
    setGameState(snap);
    initAnims(snap.players);

    if (rollData && rollData.length > 0) {
      setInitiativeRolls(rollData.map((r: any, idx: number) => ({
        id: r.id ?? idx,
        name: r.name ?? r.playerName ?? 'Player',
        roll: r.roll ?? 10, modifier: r.modifier ?? 0,
        total: r.total ?? r.roll ?? 10, classType: r.classType ?? 'fighter',
      })));
      setPhase('initiative');
    } else {
      setPhase('playing');
    }
  }, [playerName, gameMode, initAnims, onlineJoinType, mpActions, resolveGameId]);

  /* ──────────────────────────────────────────
   * Click-vs-drag detection
   * ────────────────────────────────────────── */

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    pointerDown.current = { time: Date.now(), x: e.clientX, y: e.clientY };
  }, []);

  /* ──────────────────────────────────────────
   * Board / player-mesh click handlers
   * ────────────────────────────────────────── */

  /** Click on a board cell — select character, move, cast area spell/talent, or show enemy actions. */
  const handleCellClick = useCallback((cell: Position) => {
    if (!humanPlayer || !isPlayerTurn || aiTurnActive || animBusy) return;

    /* Area spell targeting mode — cast at clicked cell */
    if (areaSpellPending) {
      const spell = spellCatalog[areaSpellPending];
      if (spell && manhattan(humanPlayer.position, cell) <= (spell.range ?? 6)) {
        /* Delegate to handleAreaSpellCast (defined below) via ref-stable call */
        areaSpellCastRef.current?.(cell);
      }
      return;
    }

    /* Area talent targeting mode — activate at clicked cell */
    if (areaTalentPending) {
      const talent = TALENTS[areaTalentPending];
      if (talent && manhattan(humanPlayer.position, cell) <= (talent.range ?? 1)) {
        areaTalentCastRef.current?.(cell);
      }
      return;
    }

    /* Click own cell → select/deselect */
    if (cell.x === humanPlayer.position.x && cell.y === humanPlayer.position.y) {
      setSelectedPlayerId(humanPlayer.id);
      setActionTarget(null);
      return;
    }
    if (selectedPlayerId !== humanPlayer.id) return;

    if (gameMode === 'online' && gameState) {
      const clicked = gameState.players.find(
        (p) => p.alive && p.position.x === cell.x && p.position.y === cell.y,
      );
      if (clicked && clicked.id !== humanPlayer.id) {
        /* In teams mode, clicking an ally opens target panel (for heals/buffs)
           Clicking an enemy opens attack panel — both handled by ActionPanel */
        setActionTarget(clicked);
        return;
      }
      doAnimatedMove(humanPlayer.id, cell);
      setActionTarget(null);
      return;
    }

    const engine = engineRef.current;
    if (!engine) return;
    const clicked = engine.getPlayerAt(cell);
    if (clicked && clicked.id !== humanPlayer.id) { setActionTarget(clicked); return; }
    doAnimatedMove(humanPlayer.id, cell);
    setActionTarget(null);
  }, [humanPlayer, isPlayerTurn, aiTurnActive, animBusy, selectedPlayerId, doAnimatedMove, gameMode, gameState, areaSpellPending, areaTalentPending, spellCatalog]);

  /** Click on a player mesh — select own character or pick enemy target. */
  const handlePlayerMeshClick = useCallback((player: GamePlayer) => {
    if (!humanPlayer || aiTurnActive || animBusy) return;
    playSoundSelect();
    if (player.id === humanPlayer.id) {
      setSelectedPlayerId((prev) => (prev === humanPlayer.id ? null : humanPlayer.id));
      setActionTarget(null);
    } else if (player.alive && isPlayerTurn && selectedPlayerId === humanPlayer.id) {
      setActionTarget(player);
    } else if (player.alive) {
      setActionTarget(player);
    }
  }, [humanPlayer, aiTurnActive, animBusy, isPlayerTurn, selectedPlayerId]);

  /** Execute an attack from the action panel. */
  const handleAttack = useCallback(async (skill: 'melee' | 'ranged' | 'magic', spellId?: string) => {
    if (!humanPlayer || !actionTarget || !isPlayerTurn) return;

    /* Active talent activation — spellId starts with "talent:" */
    if (spellId && spellId.startsWith('talent:')) {
      const talentId = spellId.slice(7);
      const capturedTarget = actionTarget;
      setActionTarget(null);
      playSoundSpell();

      if (gameMode === 'online') {
        setAnimBusy(true);
        const angle = Math.atan2(
          capturedTarget.position.x - humanPlayer.position.x,
          capturedTarget.position.y - humanPlayer.position.y,
        );
        setPlayerAnims((prev) => ({
          ...prev,
          [humanPlayer.id]: { ...prev[humanPlayer.id], animState: 'attack_sword_1h' as AnimState, facingAngle: angle },
        }));
        await mpActions.sendAction({ type: 'activateTalent', talentId, targetId: capturedTarget.id });
        await new Promise((r) => setTimeout(r, 600));
        setPlayerAnims((prev) => ({
          ...prev,
          [humanPlayer.id]: { ...prev[humanPlayer.id], animState: 'idle' as AnimState },
        }));
        setAnimBusy(false);
      } else if (engineRef.current) {
        setAnimBusy(true);
        const angle = Math.atan2(
          capturedTarget.position.x - humanPlayer.position.x,
          capturedTarget.position.y - humanPlayer.position.y,
        );
        setPlayerAnims((prev) => ({
          ...prev,
          [humanPlayer.id]: { ...prev[humanPlayer.id], animState: 'attack_sword_1h' as AnimState, facingAngle: angle },
        }));
        engineRef.current.activateTalent(humanPlayer.id, talentId, capturedTarget.id);
        setGameState(engineRef.current.getSnapshot());
        await new Promise((r) => setTimeout(r, 300));
        const updTarget = engineRef.current.state.players.find((p) => p.id === capturedTarget.id);
        if (updTarget && !updTarget.alive) {
          playSoundDeath();
          setPlayerAnims((prev) => ({ ...prev, [capturedTarget.id]: { ...prev[capturedTarget.id], animState: 'death' as AnimState } }));
        } else if (updTarget) {
          setPlayerAnims((prev) => ({ ...prev, [capturedTarget.id]: { ...prev[capturedTarget.id], animState: 'hit' as AnimState } }));
        }
        await new Promise((r) => setTimeout(r, 600));
        setPlayerAnims((prev) => ({
          ...prev,
          [humanPlayer.id]: { ...prev[humanPlayer.id], animState: 'idle' as AnimState },
        }));
        if (updTarget && updTarget.alive) {
          setPlayerAnims((prev) => ({ ...prev, [capturedTarget.id]: { ...prev[capturedTarget.id], animState: 'idle' as AnimState } }));
        }
        setGameState(engineRef.current.getSnapshot());
        setAnimBusy(false);
      }
      return;
    }

    /* Spell cast — send as castSpell action instead of attack */
    if (spellId) {
      const capturedTarget = actionTarget;
      setActionTarget(null);
      /* Pick sound based on spell type */
      const spellInfo = spellCatalog[spellId];
      if (spellInfo?.type === 'debuff') playSoundDebuff();
      else playSoundSpell();

      if (gameMode === 'online') {
        /* Animate cast then send to server */
        setAnimBusy(true);
        const angle = Math.atan2(
          capturedTarget.position.x - humanPlayer.position.x,
          capturedTarget.position.y - humanPlayer.position.y,
        );
        setPlayerAnims((prev) => ({
          ...prev,
          [humanPlayer.id]: { ...prev[humanPlayer.id], animState: 'attack_ranged' as AnimState, facingAngle: angle },
        }));
        await mpActions.sendAction({ type: 'castSpell', spellId, targetId: capturedTarget.id });
        /* Reset to idle after 600ms */
        await new Promise((r) => setTimeout(r, 600));
        setPlayerAnims((prev) => ({
          ...prev,
          [humanPlayer.id]: { ...prev[humanPlayer.id], animState: 'idle' as AnimState },
        }));
        setAnimBusy(false);
      } else if (engineRef.current) {
        /* Animate cast locally */
        setAnimBusy(true);
        const angle = Math.atan2(
          capturedTarget.position.x - humanPlayer.position.x,
          capturedTarget.position.y - humanPlayer.position.y,
        );
        setPlayerAnims((prev) => ({
          ...prev,
          [humanPlayer.id]: { ...prev[humanPlayer.id], animState: 'attack_ranged' as AnimState, facingAngle: angle },
        }));
        engineRef.current.castSpell(humanPlayer.id, spellId, capturedTarget.id);
        setGameState(engineRef.current.getSnapshot());
        /* Show hit/death on target after 300ms */
        await new Promise((r) => setTimeout(r, 300));
        const updTarget = engineRef.current.state.players.find((p) => p.id === capturedTarget.id);
        if (updTarget && !updTarget.alive) {
          playSoundDeath();
          setPlayerAnims((prev) => ({ ...prev, [capturedTarget.id]: { ...prev[capturedTarget.id], animState: 'death' as AnimState } }));
        } else if (updTarget) {
          setPlayerAnims((prev) => ({ ...prev, [capturedTarget.id]: { ...prev[capturedTarget.id], animState: 'hit' as AnimState } }));
        }
        await new Promise((r) => setTimeout(r, 600));
        setPlayerAnims((prev) => ({
          ...prev,
          [humanPlayer.id]: { ...prev[humanPlayer.id], animState: 'idle' as AnimState },
        }));
        if (updTarget && updTarget.alive) {
          setPlayerAnims((prev) => ({ ...prev, [capturedTarget.id]: { ...prev[capturedTarget.id], animState: 'idle' as AnimState } }));
        }
        setGameState(engineRef.current.getSnapshot());
        setAnimBusy(false);
      }
      return;
    }

    if (gameMode !== 'online' && !engineRef.current) return;
    setActionTarget(null);
    await doAnimatedAttack(humanPlayer.id, actionTarget.id, skill);
  }, [humanPlayer, actionTarget, isPlayerTurn, doAnimatedAttack, gameMode, mpActions, setPlayerAnims, setAnimBusy, spellCatalog]);

  /** Reset the game and return to class select. */
  const handleRestart = useCallback(() => {
    playSoundClick();
    if (gameMode === 'online') mpActions.disconnect();
    engineRef.current = null;
    setGameState(null);
    setSelectedPlayerId(null);
    setActionTarget(null);
    setAreaSpellPending(null);
    setAreaTalentPending(null);
    setPlayerAnims({});
    setMpCombatLog([]);
    mpLogId.current = 0;
    setAiTurnActive(false);
    setAnimBusy(false);
    setDyingIds(new Set());
    prevAliveRef.current = new Set();
    /* Online → go back to create/join/spectate; Local → class select */
    setPhase(gameMode === 'online' ? 'joinType' : 'classSelect');
  }, [gameMode, mpActions]);

  /** Return to mode select and clean up. */
  const handleBackToMenu = useCallback(() => {
    playSoundClick();
    if (gameMode === 'online') mpActions.disconnect();
    engineRef.current = null;
    setGameState(null);
    setSelectedPlayerId(null);
    setActionTarget(null);
    setAreaSpellPending(null);
    setAreaTalentPending(null);
    setPlayerAnims({});
    setMpCombatLog([]);
    mpLogId.current = 0;
    setCountdown(null);
    localGameOverRef.current = null;
    setAiTurnActive(false);
    setAnimBusy(false);
    setDyingIds(new Set());
    prevAliveRef.current = new Set();
    setOnlineJoinType(null);
    setPhase('modeSelect');
  }, [gameMode, mpActions]);

  /* ── Post-game countdown synced with server (online only) ── */
  const localGameOverRef = useRef<number | null>(null);
  useEffect(() => {
    if (!isGameOver || gameMode !== 'online') {
      setCountdown(null);
      /* Do NOT clear localGameOverRef here – a brief isGameOver=false flicker
       * (e.g. winner disconnects and server list shrinks for one poll cycle)
       * must not reset the base timestamp. Reset only happens in handleBackToMenu. */
      return;
    }
    const ss = mpState.serverState;
    const serverOverAt = ss?.gameOverAt;
    /* Always prefer the server timestamp (it is immutable once set by the server).
     * This covers spectators / winners who rejoin: their ref is null but the server
     * already has the real gameOverAt, so we must use it even if we already stored a
     * local Date.now() fallback in a previous cycle before the poll arrived.
     * We only fall back to Date.now() when the server has truly not sent a timestamp yet. */
    if (serverOverAt) {
      localGameOverRef.current = serverOverAt;
    } else if (!localGameOverRef.current) {
      localGameOverRef.current = Date.now();
    }
    const baseTime = localGameOverRef.current!;

    const calcRemaining = () => {
      const elapsed = Math.floor((Date.now() - baseTime) / 1000);
      return Math.max(0, 20 - elapsed);
    };
    setCountdown(calcRemaining());
    const iv = setInterval(() => {
      const r = calcRemaining();
      setCountdown(r);
      if (r <= 0) clearInterval(iv);
    }, 1000);
    return () => clearInterval(iv);
  }, [isGameOver, gameMode, mpState.serverState?.gameOverAt]);

  /* When countdown reaches 0, go back to menu */
  useEffect(() => {
    if (countdown === 0) handleBackToMenu();
  }, [countdown, handleBackToMenu]);

  /* ── Spectator / room-reset detection ──
   * When the room resets after game over (players empty, not started),
   * spectators and lingering clients should be returned to menu. */
  useEffect(() => {
    if (gameMode !== 'online' || phase !== 'playing') return;
    const ss = mpState.serverState;
    if (!ss) return;
    /* Room was reset: no players, game not started, no gameOverAt */
    const players = ss.players ?? [];
    if (!ss.started && players.length === 0 && !ss.gameOverAt) {
      handleBackToMenu();
    }
  }, [mpState.serverState, gameMode, phase, handleBackToMenu]);

  /* ── Game deleted / 404 detection ──
   * When polling gets a 404, useMultiplayer sets status='disconnected' and
   * stops polling. Without this effect the client stays in the 3-D scene
   * forever (leaking WebGL context) and tries to call /leave on a dead game.
   * Detect it here and return to menu immediately. */
  useEffect(() => {
    if (gameMode !== 'online') return;
    if (mpState.status === 'disconnected' && (phase === 'playing' || phase === 'lobby')) {
      handleBackToMenu();
    }
  }, [mpState.status, gameMode, phase, handleBackToMenu]);

  /* ──────────────────────────────────────────
   * Computed: movement / attack cell ranges
   * ────────────────────────────────────────── */

  const moveCells = useMemo(() => {
    if (!humanPlayer || !isPlayerTurn || selectedPlayerId !== humanPlayer.id) return [];
    if (humanPlayer.hasCommitted) return [];
    const moveCount = (humanPlayer as any).moveCount ?? 0;
    if (moveCount >= 2) return [];

    if (gameMode === 'online' && gameState) {
      const range = humanPlayer.movement ?? 6;
      const cells: Position[] = [];
      const occupied = new Set(gameState.players.filter((p) => p.alive).map((p) => `${p.position.x},${p.position.y}`));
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
    const moveCount = (humanPlayer as any).moveCount ?? 0;
    if (moveCount >= 2) return [];

    if (gameMode === 'online' && gameState) {
      const weapon = humanPlayer.weapon;
      const range  = weapon?.range ?? 1;
      const isMelee = weapon?.attack_skill === 'melee';
      const distFn = isMelee ? chebyshev : manhattan;
      return gameState.players
        .filter((p) => p.alive && p.id !== humanPlayer.id)
        .filter((p) => distFn(humanPlayer.position, p.position) <= range)
        .map((p) => p.position);
    }
    if (!engineRef.current) return [];
    return engineRef.current.getValidTargets(humanPlayer.id).map((t) => t.position);
  }, [gameState, humanPlayer, isPlayerTurn, selectedPlayerId, gameMode]);

  /** Available attack options against the current target. */
  const attackOptions = useMemo(() => {
    if (!humanPlayer || !actionTarget || !isPlayerTurn || animBusy || selectedPlayerId !== humanPlayer.id) return [];

    /* Determine if target is ally or enemy (team mode) */
    const isAlly = humanPlayer.teamId != null && actionTarget.teamId === humanPlayer.teamId;
    const isEnemy = !isAlly;

    let canHit = false;
    if (gameMode === 'online') {
      const range = humanPlayer.weapon?.range ?? 1;
      const isMelee = humanPlayer.weapon?.attack_skill === 'melee';
      const distFn = isMelee ? chebyshev : manhattan;
      canHit = distFn(humanPlayer.position, actionTarget.position) <= range;
    } else if (engineRef.current) {
      canHit = engineRef.current.getValidTargets(humanPlayer.id).some((t) => t.id === actionTarget.id);
    }

    const weapon = humanPlayer.weapon;
    const options: { label: string; skill: 'melee' | 'ranged' | 'magic'; bonus: number; description: string; spellId?: string }[] = [];

    /* Weapon attacks — only against enemies */
    if (canHit && isEnemy) {
      if (weapon) {
        const wb = (skill: string) => weapon.bonus?.[skill] ?? 0;
        if (weapon.attack_skill === 'melee') {
          const mod = getMeleeAttack(humanPlayer) + wb('melee');
          options.push({ label: `${weapon.name} Strike`, skill: 'melee', bonus: mod, description: `Melee attack (d20+${mod} vs AC, d6+STR mod damage)` });
        }
        if (weapon.attack_skill === 'ranged') {
          const mod = getRangedAttack(humanPlayer) + wb('ranged');
          options.push({ label: `${weapon.name} Shot`, skill: 'ranged', bonus: mod, description: `Ranged attack (d20+${mod} vs AC, d6+DEX mod damage)` });
        }
        if (weapon.attack_skill === 'magic') {
          const mod = getMagicAttack(humanPlayer) + wb('magic');
          options.push({ label: `${weapon.name} Blast`, skill: 'magic', bonus: mod, description: `Magic attack (d20+${mod} vs AC, d6+INT mod damage)` });
        }
      }
    }

    /* Spell options — enemy spells vs enemies, ally spells vs allies */
    if (humanPlayer.spells && humanPlayer.spells.length > 0) {
      const cooldowns = (humanPlayer as any).cooldowns ?? {};
      const mp = humanPlayer.magicPoints ?? 0;
      const availableSpellIds = gameMode === 'online'
        ? humanPlayer.spells.filter((sid: string) => {
            const spell = spellCatalog[sid];
            if (!spell) return false;
            if ((cooldowns[sid] ?? 0) > 0) return false;
            if (mp < (spell.mpCost ?? 0)) return false;
            return true;
          })
        : engineRef.current
          ? engineRef.current.getAvailableSpells(humanPlayer.id)
          : [];
      for (const spellId of availableSpellIds) {
        const spell = spellCatalog[spellId];
        if (!spell) continue;
        /* Enemy targeted spells (damage, debuff) — only against enemies */
        if (isEnemy && spell.target === 'enemy' && (spell.type === 'damage' || spell.type === 'debuff')) {
          const inRange = manhattan(humanPlayer.position, actionTarget.position) <= (spell.range ?? 1);
          if (!inRange) continue;
          const desc = spell.type === 'debuff'
            ? `${spell.description} (${spell.mpCost} MP, range ${spell.range})`
            : `${spell.description} (${spell.mpCost} MP, ${spell.damage ?? '?'} dmg, range ${spell.range})`;
          options.push({
            label: `🔮 ${spell.name}`, skill: 'magic', bonus: getMagicAttack(humanPlayer),
            description: desc,
            spellId,
          });
        }
        /* Ally targeted spells (heal, buff) — only against allies */
        if (isAlly && spell.target === 'ally' && (spell.type === 'heal' || spell.type === 'buff')) {
          const inRange = manhattan(humanPlayer.position, actionTarget.position) <= (spell.range ?? 1);
          if (!inRange) continue;
          const desc = spell.type === 'heal'
            ? `${spell.description} (${spell.mpCost} MP, heals ${spell.healing ?? '?'}, range ${spell.range})`
            : `${spell.description} (${spell.mpCost} MP, range ${spell.range})`;
          options.push({
            label: `✨ ${spell.name}`, skill: 'magic', bonus: getMagicAttack(humanPlayer),
            description: desc,
            spellId,
          });
        }
      }
    }

    /* Active talent options — enemy-targeted talents (damage, debuff) */
    if (isEnemy && humanPlayer.talents && humanPlayer.talents.length > 0) {
      const cooldowns = (humanPlayer as any).cooldowns ?? {};
      const availableTalentIds = gameMode === 'online'
        ? humanPlayer.talents.filter((tid: string) => {
            const t = TALENTS[tid];
            if (!t || t.type !== 'active' || t.target !== 'enemy') return false;
            if ((cooldowns[tid] ?? 0) > 0) return false;
            return true;
          })
        : engineRef.current
          ? engineRef.current.getAvailableTalents(humanPlayer.id).filter((tid: string) => {
            const t = TALENTS[tid];
            return t && t.target === 'enemy';
          })
          : [];
      for (const talentId of availableTalentIds) {
        const talent = TALENTS[talentId];
        if (!talent) continue;
        const inRange = manhattan(humanPlayer.position, actionTarget.position) <= (talent.range ?? 1);
        if (!inRange) continue;
        options.push({
          label: `⚡ ${talent.name}`,
          skill: 'melee',
          bonus: getMeleeAttack(humanPlayer),
          description: `${talent.description} (CD ${talent.cooldown ?? 0}, range ${talent.range ?? 1})`,
          spellId: `talent:${talentId}`,
        });
      }
    }

    return options;
  }, [humanPlayer, actionTarget, isPlayerTurn, animBusy, selectedPlayerId, gameState, gameMode, spellCatalog]);

  /** Cells within range of the pending area spell (shown as targeting overlay). */
  const areaTargetCells = useMemo(() => {
    if (!areaSpellPending || !humanPlayer) return [];
    const spell = spellCatalog[areaSpellPending];
    if (!spell) return [];
    const range = spell.range ?? 6;
    /* For teleport, exclude occupied cells */
    const isTeleport = areaSpellPending === 'teleport' || areaSpellPending === 'mage_teleport';
    const occupied = isTeleport && gameState
      ? new Set(gameState.players.filter((p) => p.alive).map((p) => `${p.position.x},${p.position.y}`))
      : null;
    const cells: Position[] = [];
    for (let x = 0; x < GRID_SIZE; x++) {
      for (let y = 0; y < GRID_SIZE; y++) {
        if (manhattan(humanPlayer.position, { x, y }) <= range) {
          if (occupied && occupied.has(`${x},${y}`)) continue;
          cells.push({ x, y });
        }
      }
    }
    return cells;
  }, [areaSpellPending, humanPlayer, gameMode, spellCatalog, gameState]);

  /** Cells within the AoE radius of the hovered cell (orange impact preview). */
  const aoePreviewCells = useMemo(() => {
    if (!areaSpellPending || !hoveredCell || !humanPlayer) return [];
    const spell = spellCatalog[areaSpellPending];
    if (!spell || !spell.aoeRadius) return [];
    // Only show preview if hovered cell is within casting range
    if (manhattan(humanPlayer.position, hoveredCell) > (spell.range ?? 6)) return [];
    const radius = spell.aoeRadius;
    const cells: Position[] = [];
    for (let x = Math.max(0, hoveredCell.x - radius); x <= Math.min(GRID_SIZE - 1, hoveredCell.x + radius); x++) {
      for (let y = Math.max(0, hoveredCell.y - radius); y <= Math.min(GRID_SIZE - 1, hoveredCell.y + radius); y++) {
        if (manhattan(hoveredCell, { x, y }) <= radius) {
          cells.push({ x, y });
        }
      }
    }
    return cells;
  }, [areaSpellPending, hoveredCell, humanPlayer, spellCatalog]);

  /** Handle cell hover for AoE preview. */
  const handleCellHover = useCallback((cell: Position | null) => {
    setHoveredCell(cell);
  }, []);

  /** Cast the pending area spell at a target position. */
  const handleAreaSpellCast = useCallback(async (targetPos: Position) => {
    if (!humanPlayer || !areaSpellPending) return;
    const spellId = areaSpellPending;
    setAreaSpellPending(null);
    playSoundArea();

    if (gameMode === 'online') {
      setAnimBusy(true);
      setPlayerAnims((prev) => ({
        ...prev,
        [humanPlayer.id]: { ...prev[humanPlayer.id], animState: 'attack_ranged' as AnimState },
      }));
      const result = await mpActions.sendAction({ type: 'castSpell', spellId, areaCenter: targetPos });
      /* If the spell failed (no valid targets / out of range), log a warning */
      if (result && result.success === false) {
        setMpCombatLog((prev) => [...prev, {
          id: Date.now(), turn: 0, type: 'info' as any,
          message: `⚠️ ${result.message ?? 'Spell had no effect'}`,
        }]);
      }
      await new Promise((r) => setTimeout(r, 600));
      setPlayerAnims((prev) => ({
        ...prev,
        [humanPlayer.id]: { ...prev[humanPlayer.id], animState: 'idle' as AnimState },
      }));
      setAnimBusy(false);
    } else if (engineRef.current) {
      setAnimBusy(true);
      setPlayerAnims((prev) => ({
        ...prev,
        [humanPlayer.id]: { ...prev[humanPlayer.id], animState: 'attack_ranged' as AnimState },
      }));
      engineRef.current.castSpell(humanPlayer.id, spellId, undefined, targetPos);
      setGameState(engineRef.current.getSnapshot());
      await new Promise((r) => setTimeout(r, 600));
      setPlayerAnims((prev) => ({
        ...prev,
        [humanPlayer.id]: { ...prev[humanPlayer.id], animState: 'idle' as AnimState },
      }));
      setGameState(engineRef.current.getSnapshot());
      setAnimBusy(false);
    }
  }, [humanPlayer, areaSpellPending, gameMode, mpActions, setPlayerAnims, setAnimBusy]);

  /* Keep the ref in sync so handleCellClick can call it without a forward reference */
  areaSpellCastRef.current = handleAreaSpellCast;

  /* ──────────────────────────────────────────
   * ACTIVE TALENT SYSTEM — memos & handlers
   * (mirrors the spell system above)
   * ────────────────────────────────────────── */

  /** Self-targeted active talents (heal, buff, stealth, teleport-like). Always visible. */
  const selfTalents = useMemo(() => {
    if (!humanPlayer) return [];
    return humanPlayer.talents
      .map((tid: string) => TALENTS[tid])
      .filter((t): t is NonNullable<typeof t> => {
        if (!t || t.type !== 'active') return false;
        return t.target === 'self' || t.target === 'aoe_ally';
      });
  }, [humanPlayer, gameState, gameMode]);

  /** Handle self-targeted talent activation. */
  const handleSelfTalent = useCallback((talentId: string) => {
    if (!humanPlayer) return;
    const talent = TALENTS[talentId];
    if (!talent) return;

    /* Teleport-like talents (shadow_step) need area targeting */
    if (typeof talent.effects.teleport === 'number') {
      setAreaTalentPending((prev) => (prev === talentId ? null : talentId));
      return;
    }

    /* Sound */
    if (typeof talent.effects.heal === 'number') playSoundHeal();
    else playSoundBuff();

    if (gameMode === 'online') {
      mpActions.sendAction({ type: 'activateTalent', talentId });
      showAbilityToast(`⚡ ${talent.name} sent!`);
      return;
    }
    if (!engineRef.current) return;
    try {
      const result = engineRef.current.activateTalent(humanPlayer.id, talentId);
      if (result) {
        showAbilityToast(`⚡ ${talent.name} activated!`);
      } else {
        showAbilityToast(`❌ ${talent.name} failed`);
      }
      setGameState(engineRef.current.getSnapshot());
    } catch (e) {
      console.error('[TALENT] activateTalent error:', e);
      showAbilityToast(`❌ Error: ${(e as Error).message}`);
    }
  }, [humanPlayer, gameMode, mpActions, showAbilityToast]);

  /** Area / enemy-targeted active talents. Always visible (disabled when not your turn). */
  const areaTalents = useMemo(() => {
    if (!humanPlayer) return [];
    return humanPlayer.talents
      .map((tid: string) => TALENTS[tid])
      .filter((t): t is NonNullable<typeof t> => {
        if (!t || t.type !== 'active') return false;
        return t.target === 'area' || t.target === 'enemy';
      });
  }, [humanPlayer, gameState, gameMode]);

  /** Handle clicking an area talent button — activate targeting mode. */
  const handleAreaTalentSelect = useCallback((talentId: string) => {
    setAreaTalentPending((prev) => (prev === talentId ? null : talentId));
    setAreaSpellPending(null); // cancel any pending spell
    setActionTarget(null);
  }, []);

  /** Cells within range of the pending area talent (re-use areaTargetCells-style logic). */
  const areaTalentTargetCells = useMemo(() => {
    if (!areaTalentPending || !humanPlayer) return [];
    const talent = TALENTS[areaTalentPending];
    if (!talent) return [];
    const range = talent.range ?? 1;
    /* For teleport-like talents, exclude occupied cells */
    const isTeleport = typeof talent.effects.teleport === 'number';
    const isEnemy = talent.target === 'enemy';
    const occupied = (isTeleport || isEnemy) && gameState
      ? new Map(gameState.players.filter((p) => p.alive).map((p) => [`${p.position.x},${p.position.y}`, p]))
      : null;
    const cells: Position[] = [];
    for (let x = 0; x < GRID_SIZE; x++) {
      for (let y = 0; y < GRID_SIZE; y++) {
        if (manhattan(humanPlayer.position, { x, y }) <= range) {
          const key = `${x},${y}`;
          if (isTeleport && occupied?.has(key)) continue;
          /* Enemy-targeted: only show cells with an enemy */
          if (isEnemy) {
            const p = occupied?.get(key);
            if (!p || p.id === humanPlayer.id || p.isAI === (humanPlayer.isAI ?? false)) continue;
            cells.push({ x, y });
            continue;
          }
          cells.push({ x, y });
        }
      }
    }
    return cells;
  }, [areaTalentPending, humanPlayer, gameState]);

  /** AoE preview for area/enemy talents (when hovering). */
  const areaTalentPreviewCells = useMemo(() => {
    if (!areaTalentPending || !hoveredCell || !humanPlayer) return [];
    const talent = TALENTS[areaTalentPending];
    if (!talent) return [];
    const range = talent.range ?? 1;
    if (manhattan(humanPlayer.position, hoveredCell) > range) return [];
    /* Enemy-targeted: just highlight the single cell */
    if (talent.target === 'enemy') return [hoveredCell];
    /* For melee-range area talents (whirlwind, earth_shatter), the impact IS the range */
    const radius = range;
    const cells: Position[] = [];
    for (let x = Math.max(0, hoveredCell.x - radius); x <= Math.min(GRID_SIZE - 1, hoveredCell.x + radius); x++) {
      for (let y = Math.max(0, hoveredCell.y - radius); y <= Math.min(GRID_SIZE - 1, hoveredCell.y + radius); y++) {
        if (manhattan(hoveredCell, { x, y }) <= radius) {
          cells.push({ x, y });
        }
      }
    }
    return cells;
  }, [areaTalentPending, hoveredCell, humanPlayer]);

  /** Cast the pending area/enemy talent at a target position. */
  const handleAreaTalentCast = useCallback(async (targetPos: Position) => {
    if (!humanPlayer || !areaTalentPending) return;
    const talentId = areaTalentPending;
    const talent = TALENTS[talentId];
    setAreaTalentPending(null);
    playSoundArea();

    /* For enemy-targeted talents, resolve the targetId from position */
    let targetId: string | undefined;
    if (talent?.target === 'enemy' && gameState) {
      const targetPlayer = gameState.players.find(
        (p) => p.alive && p.position.x === targetPos.x && p.position.y === targetPos.y && p.id !== humanPlayer.id,
      );
      if (!targetPlayer) return; // no valid target at position
      targetId = targetPlayer.id;
    }

    if (gameMode === 'online') {
      setAnimBusy(true);
      setPlayerAnims((prev) => ({
        ...prev,
        [humanPlayer.id]: { ...prev[humanPlayer.id], animState: 'attack_sword_2h' as AnimState },
      }));
      await mpActions.sendAction({ type: 'activateTalent', talentId, targetId, areaCenter: targetPos });
      showAbilityToast(`⚡ ${talent?.name ?? talentId} sent!`);
      await new Promise((r) => setTimeout(r, 600));
      setPlayerAnims((prev) => ({
        ...prev,
        [humanPlayer.id]: { ...prev[humanPlayer.id], animState: 'idle' as AnimState },
      }));
      setAnimBusy(false);
    } else if (engineRef.current) {
      setAnimBusy(true);
      setPlayerAnims((prev) => ({
        ...prev,
        [humanPlayer.id]: { ...prev[humanPlayer.id], animState: 'attack_sword_2h' as AnimState },
      }));
      try {
        const result = engineRef.current.activateTalent(humanPlayer.id, talentId, targetId, targetPos);
        if (result) {
          showAbilityToast(`⚡ ${talent?.name ?? talentId} activated!`);
        } else {
          showAbilityToast(`❌ ${talent?.name ?? talentId} failed`);
        }
        setGameState(engineRef.current.getSnapshot());
      } catch (e) {
        console.error('[TALENT] error:', e);
        showAbilityToast(`❌ Error: ${(e as Error).message}`);
      }
      await new Promise((r) => setTimeout(r, 600));
      setPlayerAnims((prev) => ({
        ...prev,
        [humanPlayer.id]: { ...prev[humanPlayer.id], animState: 'idle' as AnimState },
      }));
      setGameState(engineRef.current.getSnapshot());
      setAnimBusy(false);
    }
  }, [humanPlayer, areaTalentPending, gameMode, mpActions, setPlayerAnims, setAnimBusy, gameState, showAbilityToast]);

  /* Keep the ref in sync for use in handleCellClick */
  areaTalentCastRef.current = handleAreaTalentCast;

  /** Play initiative sound when entering initiative phase. */
  useEffect(() => {
    if (phase === 'initiative') playSoundInitiative();
  }, [phase]);

  /* Map of "x,y" → team color for cells occupied by alive team players.
   * Declared here (before early returns) to satisfy Rules of Hooks. */
  const occupiedTeamCells = useMemo(() => {
    const map: Record<string, string> = {};
    const ps = gameState?.players ?? [];
    for (const p of ps) {
      if (p.alive && p.teamId && THEME.teamColors[p.teamId]) {
        map[`${p.position.x},${p.position.y}`] = THEME.teamColors[p.teamId];
      }
    }
    return map;
  }, [gameState?.players]);

  /* ── Merged panel memos for LeftSidebar ── */
  const allAbilities = useMemo(() => [...selfTalents, ...areaTalents], [selfTalents, areaTalents]);

  /** Build spell entries for the bottom panel (Mage spells) */
  const allSpells = useMemo(() => {
    if (!humanPlayer || !humanPlayer.spells || humanPlayer.spells.length === 0) return [];
    return humanPlayer.spells
      .map((sid: string) => {
        /* Try direct lookup first */
        if (spellCatalog[sid]) return spellCatalog[sid];
        /* Normalize backend IDs: mage_fireball → fireball, mage_armor stays mage_armor */
        const stripped = sid.replace(/^mage_/, '');
        if (spellCatalog[stripped]) return spellCatalog[stripped];
        return null;
      })
      .filter((s): s is NonNullable<typeof s> => !!s && !!s.id);
  }, [humanPlayer, spellCatalog, gameState]);

  /** Unified spell click from bottom panel: self → cast directly, area/enemy → targeting */
  const handleSpellPanelClick = useCallback((spellId: string) => {
    if (!humanPlayer) return;
    const spell = spellCatalog[spellId];
    if (!spell) return;

    /* Check MP */
    const mp = humanPlayer.magicPoints ?? 0;
    if (mp < (spell.mpCost ?? 0)) { showAbilityToast(`💧 Not enough MP for ${spell.name}`); return; }

    /* Self-targeted spells: cast immediately */
    if (spell.target === 'self') {
      if (spell.type === 'heal') playSoundHeal();
      else if (spell.type === 'buff') playSoundBuff();
      else playSoundSpell();

      if (gameMode === 'online') {
        mpActions.sendAction({ type: 'castSpell', spellId, targetId: humanPlayer.id });
        showAbilityToast(`✨ ${spell.name} cast!`);
        return;
      }
      if (!engineRef.current) return;
      try {
        engineRef.current.castSpell(humanPlayer.id, spellId, humanPlayer.id);
        showAbilityToast(`✨ ${spell.name} cast!`);
        setGameState(engineRef.current.getSnapshot());
      } catch (e) {
        showAbilityToast(`❌ ${spell.name} failed: ${(e as Error).message}`);
      }
      return;
    }

    /* Area / enemy / ally targeted spells: enter targeting mode */
    setAreaSpellPending((prev) => (prev === spellId ? null : spellId));
    setAreaTalentPending(null);
    setActionTarget(null);
    showAbilityToast(`🎯 ${spell.name}: select target`);
  }, [humanPlayer, spellCatalog, gameMode, mpActions, showAbilityToast]);

  /** Unified ability click: dispatches to self-cast or area/enemy-targeting */
  const handleAbilityClick = useCallback((talentId: string) => {
    const talent = TALENTS[talentId];
    if (!talent) return;
    if (talent.target === 'area' || talent.target === 'enemy') {
      handleAreaTalentSelect(talentId);
      showAbilityToast(`🎯 ${talent.name}: select target`);
    } else {
      handleSelfTalent(talentId);
    }
  }, [handleAreaTalentSelect, handleSelfTalent, showAbilityToast]);

  /** Use equipped potion (free action — doesn't end turn) */
  const handleUsePotion = useCallback(() => {
    if (!humanPlayer?.equippedPotion) return;
    if (gameMode === 'online') {
      mpActions.sendAction({ type: 'usePotion' });
      return;
    }
    // Local mode: apply potion via engine
    if (!engineRef.current) return;
    engineRef.current.usePotion(humanPlayer.id);
    setGameState(engineRef.current.getSnapshot());
  }, [humanPlayer, gameMode, mpActions]);

  /* ══════════════════════════════════════════
   * RENDER
   * ══════════════════════════════════════════ */

  /* ── Wait for auth to resolve before rendering anything ── */
  if (!authUserId && !playerName) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900 text-white">
        <span className="text-lg animate-pulse">Loading…</span>
      </div>
    );
  }

  /* ── Phase: Mode select ── */
  if (phase === 'modeSelect') {
    return (
      <ModeSelectScreen
        playerName={playerName}
        onSelectMode={(mode) => {
          setGameMode(mode);
          /* Online → pick join type first; Local → go straight to class select */
          setPhase(mode === 'online' ? 'joinType' : 'classSelect');
        }}
        onBack={() => navigate('/home')}
      />
    );
  }

  /* ── Phase: Join type select (online only) ── */
  if (phase === 'joinType') {
    return (
      <JoinTypeScreen
        playerName={playerName}
        onSelectJoinType={(type, gameId, gameMode) => {
          setOnlineJoinType(type);
          if (type === 'create') {
            /* Create room immediately with selected game mode.
               Use 'fighter' as placeholder class; real class is applied after ClassSelect. */
            fetch(buildUrl('/api/game_chat/messages'), { method: 'DELETE' }).catch(() => {});
            mpActions.createGame(playerName, 'fighter', gameMode ?? 'ffa');
          } else if (type === 'join' && gameId) {
            /* Join the specific room now, then go to class select */
            /* Store the gameId for later use after class selection */
            (window as any).__pendingGameId = gameId;
          } else if (type === 'spectate' && gameId) {
            /* Store the gameId for spectating after class select */
            (window as any).__pendingGameId = gameId;
          }
          setPhase('classSelect');
        }}
        onBack={() => setPhase('modeSelect')}
      />
    );
  }

  /* ── Phase: Class select ── */
  if (phase === 'classSelect') {
    return (
      <ClassSelect
        playerName={playerName}
        onSelect={startGame}
        onBack={() => {
          /* If we already reserved a room (create flow), disconnect so the room frees up */
          if (gameMode === 'online' && onlineJoinType === 'create' && mpState.playerId != null) {
            mpActions.disconnect();
          }
          setPhase(gameMode === 'online' ? 'joinType' : 'modeSelect');
        }}
      />
    );
  }

  /* ── Phase: Multiplayer lobby ── */
  if (phase === 'lobby') {
    return (
      <LobbyScreen
        playerName={playerName}
        selectedClass={selectedClass}
        lobbyPlayers={mpState.lobbyPlayers}
        gameId={mpState.gameId}
        status={mpState.status}
        error={mpState.error}
        isHost={isHost}
        hostPlayerId={hostPlayerId}
        serverGameMode={mpState.serverState?.gameMode ?? null}
        isSpectator={isSpectator}
        spectators={mpState.serverState?.spectators ?? []}
        onCreateRoom={(mode) => mpActions.createGame(playerName, selectedClass, mode, selectedCharacterId)}
        onSetGameMode={(mode) => mpActions.setGameMode(mode)}
        onJoinRoom={() => {
          void (async () => {
            const gameId = await resolveGameId(false);
            if (!gameId) return;
            await mpActions.joinGame(gameId, playerName, selectedClass, selectedCharacterId);
          })();
        }}
        onStartGame={async (_mode, _teams) => {
          const data = await mpActions.startGame();
          if (!data) return;
          const gs = data.gameState ?? data.state;
          if (!gs) return;
          const sp = gs.players ?? [];
          const fakePlayers: GamePlayer[] = sp.map((p: any) => ({
            id: p.id, name: p.name,
            position: p.position ?? { x: 0, y: 0 },
            classType: (p.classType ?? 'fighter') as CharacterClass,
            isAI: false,
            actionPoints: 1, defaultActionPoints: 1, alreadyAttacked: false,
            str: p.str ?? 5, dex: p.dex ?? 5, con: p.con ?? 5, int: p.int ?? 5,
            melee: p.melee ?? 0, ranged: p.ranged ?? 0, magic: p.magic ?? 0,
            bonuses: p.bonuses ?? {},
            maxHP: p.maxHP ?? 20, currentHP: p.currentHP ?? 20, movement: p.movement ?? 6, weapon: p.weapon ?? null, inventory: p.inventory ?? [],
            talents: p.talents ?? [], buffs: p.buffs ?? [], hasMoved: p.hasMoved ?? false, hasCommitted: p.hasCommitted ?? false,
            alive: p.alive ?? true, teamId: p.teamId ?? null,
            magicPoints: p.magicPoints ?? 0, maxMagicPoints: p.maxMagicPoints ?? 0, spells: p.spells ?? [], cooldowns: p.cooldowns ?? {},
          }));
          setGameState({ players: fakePlayers, currentTurnIndex: 0, turnNumber: 1, phase: 'playing', log: [], winner: null } as any);
          initAnims(fakePlayers);

          const rolls = data.initiative ?? data.initiativeRolls ?? gs.initiativeRolls ?? [];
          if (rolls.length > 0) {
            setInitiativeRolls(rolls.map((r: any, idx: number) => ({
              id: r.id ?? idx,
              name: r.name ?? r.playerName ?? 'Player',
              roll: r.roll ?? r.value ?? 10, modifier: r.modifier ?? 0,
              total: r.total ?? r.roll ?? 10, classType: r.classType ?? 'fighter',
            })));
            setPhase('initiative');
          } else {
            setPhase('playing');
          }
        }}
        onSpectate={() => {
          void (async () => {
            const gameId = await resolveGameId(true);
            if (!gameId) return;
            await mpActions.joinSpectator(gameId, playerName, selectedClass);
            setGameMode('online');
          })();
        }}
        onBack={() => {
          mpActions.disconnect();
          setPhase('classSelect');
        }}
        chatMessages={chat.messages}
        onSendChatMessage={chat.sendMessage}
        initialMode={onlineJoinType ?? undefined}
      />
    );
  }

  /* ── Derived scene data ── */
  const players       = gameState?.players ?? [];
  /* Visible = alive + dead (as corpses) + playing death animation.
   * Dead players always stay on the board as corpses regardless of leftGame.
   * This ensures late-joining spectators see all corpses on the battlefield. */
  const visiblePlayers = players.filter((p) =>
    dyingIds.has(p.id) || !(p as any).leftGame || !(p as any).alive,
  );
  const selectedCell  = selectedPlayerId === humanPlayer?.id ? humanPlayer?.position ?? null : null;
  const showInitiative = phase === 'initiative' || initiativeFading;

  /* ── Phase: Playing / Game Over (main 3-D scene) ── */
  return (
    <div
      className="min-h-screen w-full text-[#e8d5b0] font-sans p-6 pt-16 bg-[radial-gradient(ellipse_at_center,_#1a1a2e_0%,_#0f0f1a_60%,_#050510_100%)]"
      style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', overflow: 'hidden' }}
      onPointerDown={handlePointerDown}
    >
      {/* Overlays: initiative, countdown, abandon, camera, action panel, AI, select hint */}
      <GameOverlays
        showInitiative={showInitiative}
        initiativeFading={initiativeFading}
        initiativeRolls={initiativeRolls}
        onInitiativeComplete={onInitiativeComplete}
        isGameOver={isGameOver}
        countdown={countdown}
        gameMode={gameMode}
        onBackToMenu={handleBackToMenu}
        onRecenterCamera={handleRecenterCamera}
        aiTurnActive={aiTurnActive}
        isPlayerTurn={isPlayerTurn}
        selectedPlayerId={selectedPlayerId}
        animBusy={animBusy}
        actionTarget={actionTarget}
        attackOptions={attackOptions}
        onAttack={handleAttack}
        onCloseActionPanel={() => setActionTarget(null)}
        humanPlayer={humanPlayer}
      />

      {/* Action panel: move, action, end turn côte à côte en bas */}
      {!showInitiative && (
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full flex justify-center z-40">
          <ActionBar
            isPlayerTurn={isPlayerTurn && !aiTurnActive && !animBusy}
            isGameOver={isGameOver}
            onEndTurn={handleEndTurn}
            onRestart={handleRestart}
            onBackToMenu={handleBackToMenu}
            selectedPlayerId={selectedPlayerId}
            humanPlayer={humanPlayer}
          />
        </div>
      )}

      {/* LeftSidebar: stats à gauche, weapons/abilities en bas */}
      {!showInitiative && (
        <LeftSidebar
          isSpectator={isSpectator}
          humanPlayer={humanPlayer}
          isPlayerTurn={isPlayerTurn}
          aiTurnActive={aiTurnActive}
          animBusy={animBusy}
          onChangeWeapon={handleChangeWeapon}
          allAbilities={allAbilities}
          onAbilityClick={handleAbilityClick}
          areaTalentPending={areaTalentPending}
          allSpells={allSpells}
          onSpellClick={handleSpellPanelClick}
          areaSpellPending={areaSpellPending}
          onUsePotion={handleUsePotion}
        />
      )}

      {/* 3-D Canvas */}
      <CanvasErrorBoundary>
        <GameScene
          cameraPos={cameraPos}
          fov={FOV}
          gridSize={GRID_SIZE}
          cellSize={CELL_SIZE}
          selectedCell={selectedCell}
          moveCells={moveCells}
          attackCells={attackCells}
          areaTargetCells={[...areaTargetCells, ...areaTalentTargetCells]}
          aoePreviewCells={[...aoePreviewCells, ...areaTalentPreviewCells]}
          occupiedTeamCells={occupiedTeamCells}
          onCellClick={handleCellClick}
          onCellHover={handleCellHover}
          showPlayers={!showInitiative}
          visiblePlayers={visiblePlayers}
          playerAnims={playerAnims}
          dyingIds={dyingIds}
          humanPlayer={humanPlayer}
          currentPlayer={currentPlayer}
          onPlayerMeshClick={handlePlayerMeshClick}
          orbitControlsRef={orbitControlsRef}
          spectators={gameMode === 'online' ? (mpState.serverState?.spectators ?? []) : []}
        />
      </CanvasErrorBoundary>

      {/* Right sidebar: combat log, chat */}
      {!showInitiative && (
        <RightSidebar
          gameMode={gameMode}
          combatLog={gameMode === 'online' ? mpCombatLog : (gameState?.log ?? [])}
          playerName={playerName}
          chatMessages={chat.messages}
          onSendChatMessage={chat.sendMessage}
          players={gameState?.players ?? []}
          currentPlayerId={currentPlayer?.id ?? ''}
        />
      )}

      {/* TurnBanner – Victory / Defeat / Turn info */}
      <TurnBanner
        currentPlayer={currentPlayer}
        turnNumber={gameState?.turnNumber ?? 0}
        isPlayerTurn={isPlayerTurn}
        isGameOver={isGameOver}
        winner={(gameState as any)?.winner ?? null}
        humanPlayerId={stableHumanPlayerId}
        isSpectator={isSpectator}
        winningTeam={winningTeam}
        myTeamId={myTeamId}
      />

      {/* HUD: Action bar */}
      <ActionBar
        isPlayerTurn={isPlayerTurn && !aiTurnActive && !animBusy}
        isGameOver={isGameOver}
        onEndTurn={handleEndTurn}
        onRestart={handleRestart}
        onBackToMenu={handleBackToMenu}
        selectedPlayerId={selectedPlayerId}
        humanPlayer={humanPlayer}
      />

      {/* Ability activation toast */}
      {abilityToast && (
        <div
          key={abilityToast.key}
          style={{
            position: 'absolute',
            top: '15%',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(20,20,40,0.92)',
            border: '2px solid rgba(220,180,40,0.7)',
            borderRadius: 10,
            padding: '10px 28px',
            color: '#ffe88a',
            fontSize: 18,
            fontWeight: 700,
            zIndex: 100,
            pointerEvents: 'none',
            textShadow: '0 0 8px rgba(220,180,40,0.6)',
            animation: 'fadeInUp 0.3s ease-out',
          }}
        >
          {abilityToast.msg}
        </div>
      )}
    </div>
  );
}
