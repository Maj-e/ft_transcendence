// game-logic/src/index.d.ts
export class TurnManager {
    constructor(players?: any[]);
    activePlayer: any;
    addPlayer(player: any): void;
    isPlayerTurn(playerId: string): boolean;
    rollInitiative(players: any[]): any[];
    performAction(playerId: string, action: any): any;
    nextTurn(): void;
    getGameState(): any;
}

export class CharacterFactory {
    static create(classType: string, name: string): any;
}

export class BaseClass {
    constructor(name?: string);
    str: number;
    dex: number;
    int: number;
    con: number;
    melee: number;
    ranged: number;
    magic: number;
    currentHP: number;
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

