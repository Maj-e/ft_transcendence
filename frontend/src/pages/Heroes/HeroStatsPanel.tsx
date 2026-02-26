import HeroModelViewer from "./HeroModelViewer";
import TotalStats from "./TotalStats";
import { Item, ItemSlotRow } from "./ItemSlot";
import React from "react";

interface HeroStatsPanelProps {
  hero: any;
  selectedItem: Item | null;
  setSelectedItem: (item: Item | null) => void;
}

export default function HeroStatsPanel({ hero, selectedItem, setSelectedItem }: HeroStatsPanelProps) {
  return (
    <div className="flex bg-opacity-15 flex-col h-screen fixed left-0 z-10 bg-[#1e1e1e]/[0.60] shadow-[4px_0_24px_rgba(0,0,0,0.1)] p-[48px_0_48px_48px] rounded-r-[24px] min-w-[340px] max-w-[600px] w-[38%]">
      <div className="hero-visual-block">
        <HeroModelViewer classType={hero.class} />
      </div>
      <div className="hero-total-stats-block">
        <TotalStats stats={hero.stats} />
      </div>
      {/* Details panel under stats */}
      <div style={{ margin: '32px 0 0 0', background: 'rgba(255,255,255,0.08)', borderRadius: 16, padding: 20, color: '#fff', minHeight: 80 }}>
        {selectedItem ? (
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.2em', marginBottom: 6 }}>{selectedItem.name}</div>
            <div style={{ color: '#c4a35a', marginBottom: 8 }}>{selectedItem.type}</div>
            <div style={{ marginBottom: 10 }}>{selectedItem.description}</div>
            {selectedItem.stats && Object.keys(selectedItem.stats).length > 0 && (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {Object.entries(selectedItem.stats).map(([key, value]) => (
                  <li key={key}><span style={{ fontWeight: 600 }}>{key}</span>: <span>{value}</span></li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <div style={{ color: '#aaa', fontStyle: 'italic' }}>Click an item to see details</div>
        )}
      </div>
    </div>
  );
}
