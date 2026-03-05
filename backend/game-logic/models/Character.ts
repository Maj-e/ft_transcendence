export interface Stats {
    str: number;
    dex: number;
    con: number;
    int: number;
    melee: number;
    ranged: number;
    magic: number;
}

export interface Character {
    id: string;
    name: string;
    class: string;

    level: number;
    xp: number;

    baseStats: Stats;
    finalStats: Stats;

    talents: string[];
    equipment: string[];
    spells: string[];

    currentHP: number;
    maxHP: number;

    createdAt: Date;
}