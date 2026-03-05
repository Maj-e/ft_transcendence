import { TurnManager, CharacterFactory, map, getAllSpells, applyTalents, getWeapon, getTalent, runAITurns } from "@game/logic";
import { CoalitionInfo, normalizeCoalitionName, resolveCoalitionColor } from "../shared/coalitions";

const TEAMS = ['red', 'blue'];

const AI_PRESETS = [
    { name: 'Goblin Scout', classType: 'rogue' },
    { name: 'Dark Knight', classType: 'fighter' },
    { name: 'Orc Berserker', classType: 'barbarian' },
    { name: 'Shadow Mage', classType: 'mage' },
    { name: 'Forest Stalker', classType: 'ranger' },
    { name: 'Skeleton Warrior', classType: 'fighter' },
    { name: 'Bandit Archer', classType: 'ranger' },
    { name: 'Cave Troll', classType: 'barbarian' },
];

const AI_MAX_COST = 25;
const AI_PASSIVE_COUNT = 2;
const AI_ACTIVE_COUNT  = 2;
const AI_SPELL_COUNT   = 4;

/** Shuffle array in-place (Fisher-Yates) and return it. */
function shuffle<T>(arr: T[]): T[] {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

/** Pick a balanced AI talent loadout for a class. */
function pickAITalents(classType: string, allTalentIds: string[]): string[] {
    const passives: string[] = [];
    const actives:  string[] = [];
    for (const id of allTalentIds) {
        try {
            const t = getTalent(id);
            if (!t || t.class !== classType) continue;
            if (t.type === 'passive') passives.push(id);
            else if (t.type === 'active') actives.push(id);
        } catch { /* skip unknown */ }
    }
    return [
        ...shuffle(passives).slice(0, AI_PASSIVE_COUNT),
        ...shuffle(actives).slice(0, AI_ACTIVE_COUNT),
    ];
}

const MAGE_SPELLS = [
    'magic_missile', 'healing_word', 'mage_armor', 'heal',
    'lightning_bolt', 'frost_bolt', 'blindness', 'fireball',
];

/** Pick a balanced AI spell loadout for mage. */
function pickAISpells(): string[] {
    return shuffle([...MAGE_SPELLS]).slice(0, AI_SPELL_COUNT);
}

export const MAX_PLAYERS    = 6;
export const MAX_SPECTATORS = 12;

export class GameInstance {
    id: string;
    turnManager: TurnManager;
    players: any[] = [];
    started = false;
    hostId: string | null = null;
    status: 'waiting' | 'in-game' | 'finished' = 'waiting';
    createdAt = Date.now();
    lastActivityAt = Date.now();
    gameOverAt: number | null = null;
    spectators: { id: string; name: string; classType?: string }[] = [];
    gameMode: 'ffa' | 'teams' | 'coalitions' = 'ffa';
    initiativeRolls: any[] = [];

    constructor(id: string, mapSize: number, gameMode: 'ffa' | 'teams' | 'coalitions' = 'ffa') {
        this.id = id;
        this.gameMode = gameMode;
        this.turnManager = new TurnManager([], map, gameMode);
    }

    /**
     * Hydrates a game-logic character instance from a persisted DB record.
     * Base stats, inventory, talents, spells and equipped items are all
     * restored.  `applyTalents` is called to recompute passive bonuses and
     * derived stats; currentHP is then restored from the DB value so that
     * damage taken between sessions is preserved.
     */
    private hydrateFromDbCharacter(dbChar: any) {
        const char = CharacterFactory.create(dbChar.className, dbChar.name);

        // Base stats (may differ from class defaults due to upgrades)
        char.str    = dbChar.str    ?? char.str;
        char.dex    = dbChar.dex    ?? char.dex;
        char.int    = dbChar.int    ?? char.int;
        char.con    = dbChar.con    ?? char.con;
        char.melee  = dbChar.melee  ?? char.melee;
        char.ranged = dbChar.ranged ?? char.ranged;
        char.magic  = dbChar.magic  ?? char.magic;

        // Progression arrays
        char.inventory      = [...(dbChar.inventory      ?? [])];
        char.talents        = [...(dbChar.talents        ?? [])];
        char.spells         = [...(dbChar.spells         ?? [])];
        char.equippedSpells  = [...(dbChar.equippedSpells  ?? [])];
        char.equippedTalents = [...(dbChar.equippedTalents ?? [])];
        char.equippedItems   = [...(dbChar.equippedItems   ?? [])];
        char.equippedPotion  = dbChar.equippedPotion ?? null;

        // Convert equippedWeapons from ID strings to weapon data objects,
        // matching what BaseClass.equipWeapon() stores in each slot.
        char.equippedWeapons = (dbChar.equippedWeapons ?? []).map((wId: string) => {
            try { return getWeapon(wId); } catch { return null; }
        }).filter(Boolean);

        // Set the active weapon (char.weapon) from the first equipped slot,
        // falling back to the first inventory entry if no equipped weapon.
        const primaryWeaponId = dbChar.equippedWeapons?.[0] ?? dbChar.inventory?.[0];
        if (primaryWeaponId) {
            try {
                char.weapon = getWeapon(primaryWeaponId);
            } catch {
                // weapon id not in catalog — keep class default
            }
        }

        // Apply passive talent bonuses and recalculate derived stats
        applyTalents(char);

        // Sync maxMagicPoints with talent bonuses (applyTalents updates
        // char.magicPoints but not maxMagicPoints used during gameplay)
        if (typeof char.maxMagicPoints === 'number') {
            const bonusMP = char.bonuses?.magicPoints ?? 0;
            char.maxMagicPoints    = 10 + bonusMP;
            char.currentMagicPoints = char.maxMagicPoints;
        }

        // Restore current HP from DB (preserves damage between sessions)
        char.currentHP = dbChar.currentHP ?? char.maxHP;

        return char;
    }

    addPlayer(userId:string, name:string, classType:string, coalitionInfo?: CoalitionInfo | null, dbCharacter?: any) {
        const existing = this.getPlayer(userId);
        if (existing) return { success: true, playerId: userId, state: this.state() };

        if (this.started)
            return { success:false, message:"Game already started" };

        const charName = dbCharacter?.name ?? name;
        if (this.players.length >= MAX_PLAYERS)
            return { success:false, message:`Room is full (max ${MAX_PLAYERS} players)` };

        if (!this.turnManager.isValidName(charName))
            return { success:false, message:"Name taken" };

        const char = dbCharacter
            ? this.hydrateFromDbCharacter(dbCharacter)
            : CharacterFactory.create(classType, name);
        char.id = userId;
        char.position = this.turnManager.generateRandomPosition();
        if (coalitionInfo) {
            char.coalition = normalizeCoalitionName(coalitionInfo.coalition);
            char.coalitionColor =
                coalitionInfo.coalitionColor ?? resolveCoalitionColor(char.coalition);
        }
        if (this.gameMode === 'teams') {
            char.teamId = this.assignTeam();
        } else if (this.gameMode === 'coalitions') {
            char.teamId = normalizeCoalitionName(coalitionInfo?.coalition) ?? null;
        }

        this.players.push(char);
        this.turnManager.addPlayer(char);

        if (!this.hostId)
            this.hostId = userId;

        return {
            success:true,
            playerId:userId,
            state:this.state()
        };
    }

    getPlayer(userId: string) {
        return this.players.find(p => p.id === userId);
    }

    reconnect(userId: string) {
        const player = this.getPlayer(userId);
        if (!player) {
            return { success: false, message: "Player not in this game" };
        }

        /* Never revive a player who abandoned (leftGame) or was killed.
           Reconnect only returns current state for network recovery
           (e.g. page refresh while the game is still running and the
           player is still alive). */

        return {
            success: true,
            playerId: userId,
            state: this.state()
        };
    }

    removePlayer(playerId:string){

        this.players = this.players.filter(p=>p.id!==playerId);
        this.turnManager.players =
            this.turnManager.players.filter(p=>p.id!==playerId);

        if (this.hostId===playerId)
            this.hostId = this.players[0]?.id ?? null;

        return { success:true };
    }

    start() {
        if (this.players.length < 2)
            return { success:false, message:"Need at least 2 players" };

        const init = this.turnManager.rollInitiative(this.players) as unknown as {
            players: any[];
            rolls: any[];
        };

        this.turnManager.players = init.players;
        this.turnManager.currentIndex = 0;
        this.started = true;
        this.status = 'in-game';
        this.initiativeRolls = init.rolls ?? [];

        // If the first player after initiative is AI, auto-execute their turns
        this._runPendingAITurns();

        return {
            success:true,
            state:this.state(),
            initiative:init.rolls
        };
    }

    performAction(playerId: string, action: any) {
        if (!this.players.find(p => p.id === playerId)) {
            return { success:false, message:"Spectators cannot act" };
        }

        if (!this.started)
            return { success:false, message:"Game not started" };

        this.lastActivityAt = Date.now();

        const result = this.turnManager.performAction(playerId, action);
        this._checkGameOver();

        // If the next active player is AI, auto-execute their turns
        this._runPendingAITurns();

        return result;
    }

    state() {
        return {
            id: this.id,
            status: this.status,
            gameMode: this.gameMode,
            started: this.started,
            hostId: this.hostId,
            playerCount: this.players.length,
            maxPlayers: MAX_PLAYERS,
            spectators: this.spectators,
            spectatorCount: this.spectators.length,
            maxSpectators: MAX_SPECTATORS,
            spellCatalog: getAllSpells(),
            gameOver: this.turnManager.gameOver || this.status === 'finished',
            gameOverAt: this.gameOverAt,
            winningTeam: (this.turnManager as any).winningTeam ?? null,
            initiativeRolls: this.initiativeRolls,
            ...this.turnManager.getGameState()
        };
    }

    leave(playerId: string) {
        const player = this.turnManager.players.find(p => p.id === playerId);
        if (!player) return { success: false };

        if (!this.started) {
            this.removePlayer(playerId);
            return { success: true };
        }

        player.isDead = true;
        player.leftGame = true;

        if (this.turnManager.activePlayer?.id === playerId) {
            this.turnManager.nextTurn();
        }

        this.lastActivityAt = Date.now();
        this._checkGameOver();

        return { success: true };
    }

    private _checkGameOver() {
        /* Once gameOverAt is locked at the instance level, never recompute —
         * this prevents it from being overwritten (e.g. when the winner leaves
         * after the game is already finished). */
        if (this.status === 'finished') return;

        /* If TurnManager already detected game over internally (e.g. via
         * nextTurn → checkTeamVictory), sync status/gameOverAt/winningTeam
         * without re-running the full logic. */
        if (this.turnManager.gameOver) {
            this.status = 'finished';
            if (!this.gameOverAt) this.gameOverAt = Date.now();
            /* Derive winningTeam if not already set by an earlier _checkGameOver call */
            if ((this.turnManager as any).winningTeam === undefined) {
                const aliveNow = this.turnManager.players.filter(p => !p.isDead);
                const aliveTeams = new Set(aliveNow.filter(p => p.teamId).map(p => p.teamId));
                (this.turnManager as any).winningTeam =
                    aliveTeams.size === 1 ? Array.from(aliveTeams)[0] : null;
            }
            return;
        }

        const alive = this.turnManager.players.filter(p => !p.isDead);

        /* If ALL players have left/died, game is over regardless of mode */
        const allDead = this.turnManager.players.length > 0 && alive.length === 0;
        if (allDead) {
            this.status = 'finished';
            this.turnManager.gameOver = true;
            this.gameOverAt = Date.now();
            if (this.gameMode === 'teams') {
                (this.turnManager as any).winningTeam = null; // draw
            }
            return;
        }

        // Team mode: check if only one team remains
        if (this.gameMode === 'teams') {
            const aliveTeams = new Set(alive.filter(p => p.teamId).map(p => p.teamId));
            if (aliveTeams.size <= 1 && this.turnManager.players.length > 1) {
                this.status = 'finished';
                this.turnManager.gameOver = true;
                this.gameOverAt = Date.now();
                // Store winning team for clients
                (this.turnManager as any).winningTeam = aliveTeams.size === 1 
                    ? Array.from(aliveTeams)[0] 
                    : null;
            }
            return;
        }

        // FFA mode: check if only one player remains
        if (alive.length <= 1 && this.turnManager.players.length > 1) {
            this.status = 'finished';
            this.turnManager.gameOver = true;
            this.gameOverAt = Date.now();
            return;
        }

        // FFA with AI: game over when all human players are dead
        const hasAI = this.turnManager.players.some(p => p.isAI);
        if (hasAI) {
            const aliveHumans = alive.filter(p => !p.isAI);
            if (aliveHumans.length === 0) {
                this.status = 'finished';
                this.turnManager.gameOver = true;
                this.gameOverAt = Date.now();
            }
        }
    }

    get activePlayerId(){
        return this.turnManager.activePlayer?.id;
    }

    addSpectator(userId: string, name: string, classType?: string) {
        /* Block entry to finished games — nobody can join/spectate once the game is over */
        if (this.status === 'finished' || this.turnManager.gameOver) {
            return { success: false, message: "Game already finished" };
        }

        const existing = this.spectators.find(s => s.id === userId);
        if (existing) return { success: true, spectatorId: userId, state: this.state() };

        if (this.spectators.length >= MAX_SPECTATORS)
            return { success: false, message: `Spectator slots full (max ${MAX_SPECTATORS})` };

        /* Allow ex-players (dead or abandoned) to re-enter as spectators */
        const asPlayer = this.players.find(p => p.id === userId);
        if (asPlayer && !asPlayer.isDead && !asPlayer.leftGame) {
            return { success: false, message: "Already a player" };
        }

        this.spectators.push({ id: userId, name, classType: classType || 'fighter' });

        return { success: true, spectatorId: userId, state: this.state() };
    }

    removeSpectator(userId: string) {
        this.spectators = this.spectators.filter(s => s.id !== userId);
        return { success: true };
    }

    summary() {
        return {
            gameId: this.id,
            status: this.status,
            started: this.started,
            gameMode: this.gameMode,
            playerCount: this.players.length,
            maxPlayers: MAX_PLAYERS,
            spectatorCount: this.spectators?.length || 0,
            maxSpectators: MAX_SPECTATORS,
            hostId: this.hostId,
            createdAt: this.createdAt,
            players: this.players.map(p => ({
                id: p.id,
                name: p.name,
                classType: p.className || p.classType || 'fighter',
                teamId: p.teamId || null,
            })),
        };
    }
    private assignTeam() {
        const counts: Record<string, number> = {
            red: 0,
            blue: 0
        };

        for (const p of this.players) {
            if (p.teamId) {
                counts[p.teamId] = (counts[p.teamId] || 0) + 1;
            }
        }

        // Assign to the team with fewer players
        return counts.red <= counts.blue ? 'red' : 'blue';
    }

     updatePlayerClass(userId: string, classType: string, dbCharacter?: any) {
        if (this.started) {
            return { success: false, message: "Cannot change class after game started" };
        }

        const player = this.getPlayer(userId);
        if (!player) {
            return { success: false, message: "Player not found" };
        }

        // Update the player — use DB character data if available, otherwise factory defaults
        const newChar = dbCharacter
            ? this.hydrateFromDbCharacter(dbCharacter)
            : CharacterFactory.create(classType, player.name);
        newChar.id = userId;
        newChar.position = player.position;
        if (this.gameMode === 'teams') {
            newChar.teamId = player.teamId;
        }

        // Replace in players array
        const idx = this.players.findIndex(p => p.id === userId);
        if (idx >= 0) {
            this.players[idx] = newChar;
        }

        // Replace in turnManager
        const tmIdx = this.turnManager.players.findIndex(p => p.id === userId);
        if (tmIdx >= 0) {
            this.turnManager.players[tmIdx] = newChar;
        }

        return { success: true, state: this.state() };
    }

    setGameMode(mode: 'ffa' | 'teams') {
        if (this.started) {
            return { success: false, message: "Cannot change mode after game started" };
        }

        const previousMode = this.gameMode;
        this.gameMode = mode;
        this.turnManager.gameMode = mode;

        // If switching to teams mode, assign teams to existing players
        if (mode === 'teams' && previousMode !== 'teams') {
            for (const player of this.players) {
                if (!player.teamId) {
                    player.teamId = this.assignTeam();
                }
            }
        }
        // If switching from teams to ffa, remove team assignments
        else if (mode === 'ffa' && previousMode === 'teams') {
            for (const player of this.players) {
                player.teamId = null;
            }
        }

        return { success: true, state: this.state() };
    }

    /* ── AI Player support ── */

    /**
     * Add an AI-controlled player to the game.
     * The AI gets a limited (balanced) loadout of talents and spells.
     */
    addAIPlayer(name: string, classType: string) {
        if (this.started)
            return { success: false, message: "Game already started" };
        if (this.players.length >= MAX_PLAYERS)
            return { success: false, message: `Room is full (max ${MAX_PLAYERS})` };

        const char = CharacterFactory.create(classType, name);

        // Give AI a limited, balanced loadout
        const fullTalents = [...(char.talents ?? [])];
        char.talents = pickAITalents(classType, fullTalents);

        if (classType === 'mage') {
            char.spells = pickAISpells();
        }

        // Apply passive talent bonuses
        applyTalents(char);

        // Sync maxHP/MP after talent bonuses
        char.currentHP = char.maxHP;
        if (typeof char.maxMagicPoints === 'number') {
            const bonusMP = char.bonuses?.magicPoints ?? 0;
            char.maxMagicPoints    = 10 + bonusMP;
            char.currentMagicPoints = char.maxMagicPoints;
        }

        const aiId = `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        char.id = aiId;
        char.isAI = true;
        char.position = this.turnManager.generateRandomPosition();

        this.players.push(char);
        this.turnManager.addPlayer(char);

        return { success: true, playerId: aiId };
    }

    /**
     * Spawn N AI enemies using random presets.
     */
    spawnEnemies(count: number) {
        const shuffled = [...AI_PRESETS].sort(() => Math.random() - 0.5);
        const results: any[] = [];
        for (let i = 0; i < Math.min(count, shuffled.length); i++) {
            const preset = shuffled[i];
            results.push(this.addAIPlayer(preset.name, preset.classType));
        }
        return results;
    }

    /**
     * After any action or game start, if the current active player is AI,
     * automatically execute all consecutive AI turns.
     */
    private _runPendingAITurns() {
        if (!this.started || this.turnManager.gameOver) return;
        runAITurns(this.turnManager);
        this._checkGameOver();
    }
}
