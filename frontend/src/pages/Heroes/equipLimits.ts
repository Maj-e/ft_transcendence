import { Item } from "./ItemSlot";

export const EQUIP_LIMITS: Record<string, {
  weapon: number; armor: number; shield: number;
  potion: number; active: number; spell: number;
}> = {
  fighter:   { weapon: 3, armor: 4, shield: 1, potion: 0, active: 4, spell: 0 },
  ranger:    { weapon: 2, armor: 4, shield: 0, potion: 1, active: 5, spell: 0 },
  rogue:     { weapon: 2, armor: 4, shield: 0, potion: 1, active: 5, spell: 0 },
  mage:      { weapon: 1, armor: 4, shield: 0, potion: 1, active: 0, spell: 6 },
  barbarian: { weapon: 1, armor: 4, shield: 0, potion: 1, active: 6, spell: 0 },
};

/** Returns true if equipping `item` would exceed the class limit for the hero. */
export function isAtEquipLimit(item: Item, hero: any, allItems: Item[]): boolean {
  const heroClass = (hero.class ?? '').toLowerCase();
  const limits = EQUIP_LIMITS[heroClass];
  if (!limits) return false;

  const equipment: string[] = hero.equipped?.equipment ?? [];
  const actions: string[]   = hero.equipped?.actions   ?? [];

  const countEquipped = (pred: (i: Item) => boolean, pool: string[]) =>
    pool.map(id => allItems.find(i => i.id === id)).filter((i): i is Item => !!i && pred(i)).length;

  if (item.type === 'weapon')
    return countEquipped(i => i.type === 'weapon', equipment) >= limits.weapon;

  if (item.type === 'item' && item.category === 'equipment')
    return countEquipped(i => i.type === 'item' && i.category === 'equipment', equipment) >= limits.armor;

  if (item.type === 'item' && item.category === 'shield')
    return limits.shield === 0 ||
      countEquipped(i => i.type === 'item' && i.category === 'shield', equipment) >= limits.shield;

  if (item.type === 'item' && item.category === 'potion')
    return limits.potion === 0 ||
      countEquipped(i => i.type === 'item' && i.category === 'potion', equipment) >= limits.potion;

  if (item.type === 'spell')
    return countEquipped(i => i.type === 'spell', actions) >= limits.spell;

  if (item.type === 'talent' && item.subtype === 'active')
    return countEquipped(i => i.type === 'talent' && i.subtype === 'active', actions) >= limits.active;

  // Passive talents: no limit
  return false;
}
