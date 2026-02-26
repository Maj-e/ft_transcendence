import React from "react";
import { Item, ItemSlotRow } from "./ItemSlot";

interface HeroInventoryPanelProps {
  hero: any;
  items: Item[];
  availableTab: string;
  setAvailableTab: (tab: string) => void;
  setSelectedItem: (item: Item | null) => void;
}

export default function HeroInventoryPanel({ hero, items, availableTab, setAvailableTab, setSelectedItem }: HeroInventoryPanelProps) {
  return (
    <div className="ml-[50%] h-screen">
      <h2 className="text-white font-bold text-[44px] mb-[18px]">{hero.name}</h2>
      <div className="text-[#c4a35a] text-[26px] mb-[24px]">{hero.class}</div>
      <div className="mt-[40px]">
        <h3 className="text-white font-bold text-[28px] mb-[16px]">Equipped Items</h3>
        <div className="mb-[10px] text-white font-semibold text-[22px]">Equipment</div>
        <ItemSlotRow
          items={
            hero.equipped && hero.equipped.equipment.length > 0
              ? hero.equipped.equipment
                  .map((itemId: string) => items.find(i => i.id === itemId))
                  .filter(Boolean)
              : []
          }
          onItemClick={setSelectedItem}
        />
        <div className="my-[18px] mb-[10px] text-white font-semibold text-[22px]">Abilities</div>
        <ItemSlotRow
          items={
            hero.equipped && hero.equipped.actions.length > 0
              ? hero.equipped.actions
                  .map((itemId: string) => items.find(i => i.id === itemId))
                  .filter(Boolean)
              : []
          }
          onItemClick={setSelectedItem}
        />
        <h3 className="text-white font-bold text-[28px] mt-[40px] mb-[16px]">Available Items</h3>
        {/* Tabs for filtering available items by type */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {['All', 'weapon', 'armor', 'shield', 'accessory', 'other'].map(tab => (
            <div
              key={tab}
              onClick={() => setAvailableTab(tab)}
              style={{
                padding: '6px 18px',
                borderRadius: 8,
                background: availableTab === tab ? '#c4a35a' : 'rgba(255,255,255,0.08)',
                color: availableTab === tab ? '#222' : '#fff',
                fontWeight: 600,
                cursor: 'pointer',
                border: 'none',
                outline: 'none',
                fontSize: 16,
                transition: 'background 0.2s, color 0.2s',
              }}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </div>
          ))}
        </div>
        <ItemSlotRow
          items={
            hero.available && hero.available.length > 0
              ? hero.available
                  .map((itemId: string) => items.find(i => i.id === itemId))
                  .filter((item) => {
                    if (!item) return false;
                    if (availableTab === 'All') return true;
                    if (availableTab === 'other') {
                      return (
                        item.type !== 'weapon' &&
                        item.type !== 'armor' &&
                        item.type !== 'shield' &&
                        item.type !== 'accessory'
                      );
                    }
                    return item.type === availableTab;
                  })
              : []
          }
          onItemClick={setSelectedItem}
        />
      </div>
    </div>
  );
}
