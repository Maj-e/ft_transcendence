// game-logic/src/index.d.ts
export class TurnManager {
    constructor(players?: any[], map?: any);
    activePlayer: any;
    players: any[];
    map: any;
    
    addPlayer(player: any): void;
    isPlayerTurn(playerId: string): boolean;
    rollInitiative(players: any[]): any[];
    performAction(playerId: string, action: any): any;
    nextTurn(): void;
    getGameState(): any;
    
    // Position & validation methods
    generateRandomPosition(): { x: number; y: number };
    isEmptyCell(position: { x: number; y: number }): boolean;
    isValidName(name: string): boolean;
    isValidPosition(position: { x: number; y: number }): boolean;
    movePlayer(playerId: string, targetPosition: { x: number; y: number }): { success: boolean; message: string; position?: { x: number; y: number } };
}

export class CharacterFactory {
    static create(classType: string, name: string): any;
}

export class BaseClass {
    constructor(name?: string);
    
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
    actionPoints: number;
    magicPoints: number;
    
    // Equipment & abilities
    weapon: any;
    talents: any[];
    buffs: Array<{ id: any; remaining: number }>;
    spells: any[];
    cooldowns: Record<string, number>;
    
    // Game state (set externally)
    id?: string;
    position?: { x: number; y: number };
    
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
    addSpell(id: any): void;
    takeDamage(amount: number): void;
    heal(amount: number): void;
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
