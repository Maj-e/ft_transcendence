import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import HeroStatsPanel from "./HeroStatsPanel";
import HeroInventoryPanel from "./HeroInventoryPanel";

import Navbar from "../../components/Navbar/Navbar";
import FirefliesBackground from "../../FirefliesBackground";
import { ItemSlot, ItemSlotRow, Item } from "./ItemSlot";

export default function HeroDetails() {
  const { id } = useParams<{ id: string }>();
  const [hero, setHero] = useState<any>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [availableTab, setAvailableTab] = useState<string>('All');

  useEffect(() => {
    fetch('/src/pages/Heroes/heroes.json')
      .then(res => res.json())
      .then(data => setHero(data.find((h: any) => h.id === id)))
      .catch(() => setHero(null));
    fetch('/src/pages/Heroes/items.json')
      .then(res => res.json())
      .then(setItems)
      .catch(() => setItems([]));
  }, [id]);

  if (!hero) return <div style={{ color: '#999', textAlign: 'center', marginTop: 32 }}>Hero not found.</div>;

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,_#1a1a2e_0%,_#0f0f1a_60%,_#050510_100%)]">
      {/* Fireflies always in the background */}
      <div className="fixed inset-0 z-9 pointer-events-none bg-transparent">
        <FirefliesBackground />
      </div>
      {/* All content in a relative z-10 wrapper */}
      <div className="relative z-2 min-h-screen">
        <div className="mt-[50px]">
          <Navbar />
          <div className="mt-[100px] flex justify-start items-start gap-[200px] rounded-[18px] pt-0 pr-12 pb-12 pl-12 min-w-[600px] w-[98%] min-h-screen bg-opacity-95">
            {/* Stats Section */}
            <HeroStatsPanel hero={hero} selectedItem={selectedItem} setSelectedItem={setSelectedItem} />
            {/* Inventory Section */}
            <HeroInventoryPanel hero={hero} items={items} availableTab={availableTab} setAvailableTab={setAvailableTab} setSelectedItem={setSelectedItem} />
          </div>
        </div>
      </div>
    </div>
  );
}
