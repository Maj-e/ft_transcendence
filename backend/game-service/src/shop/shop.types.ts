export interface ShopItem {
    id: string; // should be unique
    category: ShopCategory;
    name: string;
    cost: number;
    description?: string;
    // dynamic types to fit any kind of ShopItem
    [key: string]: any;
}

export enum ShopCategory {
    TALENT = 'talent',
    SPELL = 'spell',
    WEAPON = 'weapon',
    ITEM = 'item'
}