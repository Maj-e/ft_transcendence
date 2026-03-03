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
    async function fetchSpells() {
      // Replace with backend endpoint when ready
      if (hero?.equipped?.spells && hero.equipped.spells.length > 0) {
        // Simulate fetch, using local items.json
        const fetched = hero.equipped.spells
          .map((spellId: string) => items.find(i => i.id === spellId))
          .filter(Boolean);
        setSpells(fetched);
      } else {
        setSpells([]);
      }
    }
    fetchSpells();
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
        <h3 className="text-white font-bold text-[28px] mb-[16px]">Armor</h3>
        <ItemSlotRow
          items={hero.equipped?.equipment
            ?.map((itemId: string) => items.find(i => i.id === itemId))
            .filter(item => item && item.type === 'armor') || []}
          onItemClick={item => setSelectedItem(item ? { ...item, _source: 'equipped' } : null)}
        />
        <h3 className="text-white font-bold text-[28px] mb-[16px]">Spells</h3>
        <ItemSlotRow
          items={spells}
          onItemClick={item => setSelectedItem(item ? { ...item, _source: 'equipped' } : null)}
        />
        <h3 className="text-white font-bold text-[28px] mb-[16px]">Extra Item</h3>
        <ItemSlotRow
          items={hero.equipped?.equipment
            ?.map((itemId: string) => items.find(i => i.id === itemId))
            .filter(item => item && item.type !== 'weapon' && item.type !== 'armor') || []}
          onItemClick={item => setSelectedItem(item ? { ...item, _source: 'equipped' } : null)}
        />
        <h3 className="text-white font-bold text-[28px] mt-[40px] mb-[16px]">Available Items</h3>
        {/* Tabs for filtering available items by type */}
        <div className="flex gap-2 mb-4">
          {['All', 'weapon', 'armor', 'shield', 'accessory', 'other'].map(tab => (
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
              if (item.className && item.className !== 'any' && item.className !== (hero.class ?? '').toLowerCase()) return false;
              if (hero.available && hero.available.includes(item.id)) return false;
              if (availableTab === 'All') return true;
              if (availableTab === 'other') {
                return (
                  item.type !== 'weapon' &&
                  item.type !== 'armor' &&
                  item.type !== 'shield' &&
                  item.type !== 'spell' &&
                  item.type !== 'talent'
                );
              }
              return item.type === availableTab;
            })
          }
          onItemClick={item => setSelectedItem(item ? { ...item, _source: 'available' } : null)}
        />
      </div>
    </div>
  );
}