import HeroModelViewer from "./HeroModelViewer";
import TotalStats from "./TotalStats";
import { Item, ItemSlotRow } from "./ItemSlot";
import React from "react";

interface HeroStatsPanelProps {
  hero: any;
  selectedItem: Item | null;
  setSelectedItem: (item: Item | null) => void;
  onEquip: (item: Item) => void;
  onUnequip: (item: Item) => void;
}

export default function HeroStatsPanel({ hero, selectedItem, setSelectedItem, onEquip, onUnequip }: HeroStatsPanelProps) {
  return (
    <div className="ml-20 h-screen fixed left-0 z-10 flex flex-col items-stretch justify-start min-w-[340px] max-w-[600px] w-[38%] p-6">
      <div className="bg-gray-800/90 rounded-2xl shadow-lg flex flex-col gap-8 p-8 w-full">
        <div className="hero-visual-block">
          <HeroModelViewer classType={hero.class} />
        </div>
        <div className="hero-total-stats-block">
          <TotalStats stats={hero.stats} />
        </div>
        {/* Details panel under stats */}
        <div className="bg-white/10 rounded-xl p-5 text-white min-h-[80px] mt-4">
          {selectedItem ? (
            <div>
              <div className="flex items-center mb-1">
                <div className="font-bold text-lg">{selectedItem.name}</div>
                <div className="flex-1" />
                {selectedItem._source === 'available' ? (
                  <button className="w-24 h-10 flex items-center justify-center rounded-xl bg-green-500 hover:bg-green-600 text-white font-bold text-2xl focus:outline-none ml-2 transition-all duration-200" title="Plus" onClick={() => onEquip(selectedItem!)}>
                    <span className="text-3xl">+</span>
                  </button>
                ) : (
                  <button className="w-24 h-10 flex items-center justify-center rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-2xl focus:outline-none ml-2 transition-all duration-200" title="Moins" onClick={() => onUnequip(selectedItem!)}>
                    <span className="text-3xl">-</span>
                  </button>
                )}
              </div>
              <div className="text-[#c4a35a] mb-2">{selectedItem.type}</div>
              <div className="mb-2">{selectedItem.description}</div>
              {selectedItem.stats && Object.keys(selectedItem.stats).length > 0 && (
                <ul className="list-none p-0 m-0">
                  {Object.entries(selectedItem.stats).map(([key, value]) => (
                    <li key={key}><span className="font-semibold">{key}</span>: <span>{value}</span></li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className="text-gray-400 italic">Click an item to see details</div>
          )}
        </div>
      </div>
    </div>
  );
}
