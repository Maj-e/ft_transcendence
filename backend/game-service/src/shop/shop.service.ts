import { Injectable } from '@nestjs/common';
import { ShopCategory, ShopItem, ShopCatalogResponse } from './shop.types';
import * as items from '@game/logic/data/items.json';
import * as weapons from '@game/logic/data/weapons.json';
import * as spells from '@game/logic/data/spells.json';
import * as talents from '@game/logic/data/talents.json';
import { buyCustomizationElement, equipItem } from '@game/logic/srcs/systems/characterClasses/BaseClass.js';

@Injectable()
export class ShopService {
    private catalog: Map<ShopCategory, ShopItem[]>;

    constructor() {
        this.loadCatalog();
    }

    private loadCatalog() {
        this.catalog = new Map();

        this.catalog.set(ShopCategory.ITEM,
            Object.entries(items).map(([key, item]: any) => ({
            ...item,
            category: ShopCategory.ITEM
            }))
        );

        this.catalog.set(ShopCategory.WEAPON,
            Object.entries(weapons).map(([key, weapon]: any) => ({
            ...weapon,
            category: ShopCategory.WEAPON
            }))
        );

        this.catalog.set(ShopCategory.SPELL,
            Object.entries(spells).map(([key, spell]: any) => ({
            ...spell,
            category: ShopCategory.SPELL
            }))
        );

        this.catalog.set(ShopCategory.TALENT,
            Object.entries(talents).map(([key, talent]: any) => ({
            ...talent,
            category: ShopCategory.TALENT
            }))
        );
    }

    getAllCategories(): ShopCatalogResponse[] {
        return Array.from(this.catalog.entries()).map(([category, items]) => ({
            category,
            items,
            totalItems: items.length
        }));
    }

    getByCategory(category: ShopCategory): ShopCatalogResponse {
        const items = this.catalog.get(category) || [];
        return {
            category,
            items,
            totalItems: items.length
        };
    }

    getItemById(id: string): ShopItem | undefined {
        for (const items of this.catalog.values()) {
            const found = items.find(item => item.id === id);
            if (found) return found;
        }
        return undefined;
    }

    buyItem(id: string) {
        return buyCustomizationElement(id);
    }

    assignItem(itemId: string, itemType: string, slot?: number) {
        return equipItem(itemId, itemType, slot);

    }
}