// game-logic/src/index.d.ts
export class TurnManager {
    constructor(players?: any[], map?: any, gameMode?: any);
    activePlayer: any;
    players: any[];
    currentIndex: number;
    map: any;
    gameOver: boolean;
    _lastInitiativeRolls: any[];
    gameMode: any;
    
    addPlayer(player: any): void;
    isPlayerTurn(playerId: number | string): boolean;
    rollInitiative(players: any[]): any[];
    performAction(playerId: number | string, action: any): any;
    nextTurn(): void;
    getGameState(): any;
    
    // Position & validation methods
    generateRandomPosition(): { x: number; y: number };
    isEmptyCell(position: { x: number; y: number }): boolean;
    isValidName(name: string): boolean;
    isValidPosition(position: { x: number; y: number }): boolean;
    movePlayer(playerId: number | string, targetPosition: { x: number; y: number }): { success: boolean; message: string; position?: { x: number; y: number } };
}

export class CharacterFactory {
    static create(classType: string, name: string): any;
}

export class BaseClass {
    constructor(name?: string);

    className: string;
    
    // Stats
    str: number;
    dex: number;
    int: number;
    con: number;
    
    // Skills
    melee: number;
    ranged: number;
    magic: number;
    
    // Mechanics stats
    currentHP: number;
    /** @deprecated - runtime field is currentMagicPoints, not magicPoints */
    magicPoints: number;
    currentMagicPoints: number | null;
    maxMagicPoints: number | null;
    magicPointsRecoveredPerTurn: number;
    currentTalentPoints: number | null;
    maxTalentPoints: number | null;
    talentPointsRecoveredPerTurn: number;
    hasMoved: boolean;
    hasCommitted: boolean;
    bonusActions: number;
    isDead: boolean;
    
    // Equipment & abilities
    weapon: any;
    inventory: string[];  // Array of weapon IDs
    talents: any[];
    buffs: Array<{ id: any; remaining: number }>;
    spells: any[];
    cooldowns: Record<string, number>;
    
    // Game state (set externally)
    id?: number | string;
    position?: { x: number; y: number };
    teamId?: string;
    coalition?: string | null;
    coalitionColor?: string | null;

    maxCustomizationPoints: number;
    currentCustomizationPoints: number;
    
    // Stat modifiers (getters)
    readonly str_mod: number;
    readonly dex_mod: number;
    readonly int_mod: number;
    readonly con_mod: number;
    
    // Derived stats (getters)
    readonly armorClass: number;
    readonly initiative: number;
    readonly movement: number;
    readonly maxHP: number;
    readonly meleeAttack: number;
    readonly rangedAttack: number;
    readonly magicAttack: number;
    readonly name: string;
    
    // Methods
    addTalent(talentId: any): void;
    addBuff(buffId: any, duration: number): void;
    addSpell(spellId: any): void;
    takeDamage(amount: number): void;
    heal(amount: number): void;
    equipWeapon(weaponId: string, slot: number): { success: boolean; message: string; weapon?: any };
    buyCustomizationElement(elementId: string): { success: boolean; message: string };
    selectWeapon(weaponId: string): { success: boolean; message: string; weapon?: any };
}   

export class Mage extends BaseClass {
    constructor(name?: string);
}
export class Fighter extends BaseClass {
    constructor(name?: string);
}
export class Barbarian extends BaseClass {
    constructor(name?: string);
}
export class Rogue extends BaseClass {
    constructor(name?: string);
}
export class Ranger extends BaseClass {
    constructor(name?: string);
}

export const map: number[][];

// Talent System
export function applyTalents(character: BaseClass): void;
export function getTalent(talentId: string): any;
export function loadTalentsFromData(talentsData: Record<string, any[]>): void;

// Spell System
export function getSpell(spellId: string): any;
export function getAllSpells(): any;

// AI Engine
export function executeAITurn(tm: TurnManager): any;
export function runAITurns(tm: TurnManager): any;

// Weapon System
export function getWeapon(id: string): any;
export function getAllWeapons(): Record<string, any>;
export function getWeaponIds(): string[];
export function weaponExists(id: string): boolean;
export function attackPlayer(attacker: BaseClass, target: BaseClass): boolean;
export function isTargetWithinWeaponRange(attacker: BaseClass, target: BaseClass, weapon: any): boolean;
