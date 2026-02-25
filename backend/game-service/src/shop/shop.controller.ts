import { Controller, Get, Param, Query, Post, Body } from '@nestjs/common';
import { ShopService } from './shop.service';
import { ShopCategory } from './shop.types';
import type { ShopCatalogResponse, ShopItem } from './shop.types';

@Controller('shop')
export class ShopController {
    constructor(private readonly shopService: ShopService) {}

    @Get()
    getAllCatalog(): ShopCatalogResponse[] {
        return this.shopService.getAllCategories();
    }

    @Get('category/:category')
    getByCategory(@Param('category') category: ShopCategory): ShopCatalogResponse {
        return this.shopService.getByCategory(category);
    }

    @Get('item/:id')
    getItemById(@Param('id') id: string): ShopItem | { error: string } {
        const item = this.shopService.getItemById(id);
        if (!item) {
            return { error: 'Item not found' };
        }
        return item;
    }

    // Endpoint para comprar un artículo
    @Post('buy')
    buyItem(@Body() body: { itemId: string }) {
        // Lógica de compra delegada al servicio
        return this.shopService.buyItem(body.itemId);
    }

    // Endpoint para equipar un artículo
    @Post('equip')
    equipItem(@Body() body: { itemId: string; slot: string }) {
        // Lógica de equipar delegada al servicio
        return this.shopService.assignItem(body.itemId, body.slot);
    }
}