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

export interface UserWallet {
    userId: string;
    totalPoints: number;
    earnedPoints: number;
}

export interface CharacterPurchases {
    characterId: string;
    purchases: PurchasedItem[];
    totalSpent: number;
}

export interface PurchasedItem {
    itemId: string;
    category: ShopCategory;
    cost: number;
    purchasedAt: Date;
}

export interface PurchaseDto {
    characterId: string;
    itemId: string;
    category: ShopCategory;
}

export interface PurchaseResponseDto {
    success: boolean;
    remainingPoints: number;
    purchase?: PurchasedItem;
    error?: string;
}

export interface ShopCatalogResponse {
    category: ShopCategory;
    items: ShopItem[];
    totalItems: number;
}