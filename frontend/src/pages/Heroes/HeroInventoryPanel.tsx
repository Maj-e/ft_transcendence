import React, { useEffect, useState } from "react";
import { Item, ItemSlotRow } from "./ItemSlot";

interface HeroInventoryPanelProps {
  hero: any;
  items: Item[];
  availableTab: string;
  setAvailableTab: (tab: string) => void;
  setSelectedItem: (item: Item | null) => void;
}

export default function HeroInventoryPanel({ hero, items, availableTab, setAvailableTab, setSelectedItem }: HeroInventoryPanelProps) {
  // Helper to check if an item is in available
  const isItemAvailable = (itemId: string) => hero.available && hero.available.includes(itemId);

  // Spells state for equipped spells
  const [spells, setSpells] = useState<Item[]>([]);

  useEffect(() => {
    const fetched = (hero.equipped?.actions ?? [])
      .map((id: string) => items.find(i => i.id === id))
      .filter((i: Item | undefined): i is Item => !!i && i.type === 'spell');
    setSpells(fetched);
  }, [hero, items]);

  return (
    <div className="ml-[50%] h-screen">
      <div className="flex items-baseline gap-4 mb-4">
        <h2 className="text-white font-bold text-[44px]">{hero.name}</h2>
        <div className="text-[#c4a35a] text-[26px]">{hero.class}</div>
      </div>
      <div className="mt-[20px]">
        <h3 className="text-white font-bold text-[28px] mb-[16px]">Weapon</h3>
        <ItemSlotRow
          items={hero.equipped?.equipment
            ?.map((itemId: string) => items.find(i => i.id === itemId))
            .filter(item => item && item.type === 'weapon') || []}
          onItemClick={item => setSelectedItem(item ? { ...item, _source: 'equipped' } : null)}
        />
        <h3 className="text-white font-bold text-[28px] mb-[16px]">Armor & Accesories</h3>
        <ItemSlotRow
          items={hero.equipped?.equipment
            ?.map((itemId: string) => items.find(i => i.id === itemId))
            .filter(item => item && item.type === 'item' && item.category === 'equipment') || []}
          onItemClick={item => setSelectedItem(item ? { ...item, _source: 'equipped' } : null)}
        />
        {(hero.class ?? '').toLowerCase() === 'mage' && (
          <>
            <h3 className="text-white font-bold text-[28px] mb-[16px]">Spells</h3>
            <ItemSlotRow
              items={spells}
              onItemClick={item => setSelectedItem(item ? { ...item, _source: 'equipped' } : null)}
            />
          </>
        )}
        {(hero.class ?? '').toLowerCase() !== 'mage' && (
          <>
            <h3 className="text-white font-bold text-[28px] mb-[16px]">Abilities</h3>
            <ItemSlotRow
              items={hero.equipped?.actions
                ?.map((itemId: string) => items.find(i => i.id === itemId))
                .filter((item: Item | undefined): item is Item => !!item && item.type === 'talent' && item.subtype === 'active') || []}
              onItemClick={item => setSelectedItem(item ? { ...item, _source: 'equipped' } : null)}
            />
          </>
        )}
        <h3 className="text-white font-bold text-[28px] mb-[16px]">Traits</h3>
        <ItemSlotRow
          items={(hero.available ?? []).map((id: string) => items.find(i => i.id === id)).filter((item: Item | undefined): item is Item => !!item && item.type === 'talent' && item.subtype === 'passive')}
          onItemClick={item => setSelectedItem(item ? { ...item, _source: 'equipped' } : null)}
        />
        <h3 className="text-white font-bold text-[28px] mb-[16px]">Potion</h3>
        <ItemSlotRow
          items={hero.equipped?.equipment
            ?.map((itemId: string) => items.find(i => i.id === itemId))
            .filter(item => item && item.type === 'item' && item.category === 'potion') || []}
          onItemClick={item => setSelectedItem(item ? { ...item, _source: 'equipped' } : null)}
        />
        <h3 className="text-white font-bold text-[28px] mb-[16px]">Shield</h3>
        <ItemSlotRow
          items={hero.equipped?.equipment
            ?.map((itemId: string) => items.find(i => i.id === itemId))
            .filter(item => item && item.type === 'item' && item.category === 'shield') || []}
          onItemClick={item => setSelectedItem(item ? { ...item, _source: 'equipped' } : null)}
        />
        <h3 className="text-white font-bold text-[28px] mt-[40px] mb-[16px]">Available Items</h3>
        {/* Tabs for filtering available items by type */}
        <div className="flex gap-2 mb-4">
          {['All', 'weapons', 'armor', 'shield', 'potions',
            ...((hero.class ?? '').toLowerCase() === 'mage' ? ['spells'] : ['abilities']),
            'traits'
          ].map(tab => (
            <button
              key={tab}
              onClick={() => setAvailableTab(tab)}
              className={`px-4 py-1 rounded-lg font-semibold text-base transition-colors duration-200 border-none outline-none
                ${availableTab === tab ? 'bg-yellow-400 text-gray-800' : 'bg-gray-800 text-white hover:bg-gray-700'}`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
        <ItemSlotRow
          items={
            items.filter(item => {
              const heroClass = (hero.class ?? '').toLowerCase();
              // Exclude items currently equipped
              const allEquipped = [...(hero.equipped?.equipment ?? []), ...(hero.equipped?.actions ?? [])];
              if (allEquipped.includes(item.id)) return false;
              // Exclude passive talents already owned (they activate on unlock, not equip)
              if (item.type === 'talent' && item.subtype === 'passive' && hero.available?.includes(item.id)) return false;
              // Restrict class-specific items to their class
              if (item.className && item.className !== 'any' && item.className !== heroClass) return false;

              if (availableTab === 'All') return true;
              if (availableTab === 'weapons')   return item.type === 'weapon';
              if (availableTab === 'armor')     return item.type === 'item' && item.category === 'equipment';
              if (availableTab === 'shield')    return item.type === 'item' && item.category === 'shield' && heroClass === 'fighter';
              if (availableTab === 'potions') {
                if (item.type !== 'item' || item.category !== 'potion') return false;
                if (heroClass === 'fighter') return false;
                // Mana potions only for mage
                const isManaPotion = item.stats && 'magicPoints' in item.stats;
                if (isManaPotion && heroClass !== 'mage') return false;
                return true;
              }
              if (availableTab === 'spells')    return item.type === 'spell' && heroClass === 'mage';
              if (availableTab === 'abilities') return item.type === 'talent' && item.subtype === 'active';
              if (availableTab === 'traits')    return item.type === 'talent' && item.subtype === 'passive';
              return false;
            })
          }
          onItemClick={item => {
            if (!item) return;
            const owned = hero.available?.includes(item.id);
            setSelectedItem({ ...item, _source: owned ? 'unequipped' : 'available' });
          }}
        />
      </div>
    </div>
  );
}