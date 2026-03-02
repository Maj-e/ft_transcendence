
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import HeroStatsPanel from "./HeroStatsPanel";
import HeroInventoryPanel from "./HeroInventoryPanel";

import Navbar from "../../components/Navbar/Navbar";
import FirefliesBackground from "../../FirefliesBackground";
import { ItemSlot, ItemSlotRow, Item } from "./ItemSlot";
import { apiFetch } from "../../lib/api";
import { getCurrentUser } from "../../lib/auth";

export default function HeroDetails() {
  const { id } = useParams<{ id: string }>();
  const [hero, setHero] = useState<any>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [availableTab, setAvailableTab] = useState<string>('All');

  useEffect(() => {
    if (!id) return;
    getCurrentUser().then(u => {
      const headers: Record<string, string> = {};
      if (u?.id) headers["x-user-id"] = u.id;
      apiFetch(`/api/player/characters/${id}`, { headers })
        .then(res => res.ok ? res.json() : Promise.reject())
        .then((h: any) => setHero({
          ...h,
          class: h.className,
          stats: { STR: h.str, DEX: h.dex, CON: h.con, INT: h.int, Melee: h.melee, Ranged: h.ranged, Magic: h.magic },
        }))
        .catch(() => setHero(null));
    });
    fetch('/src/pages/Heroes/items.json')
      .then(res => res.json())
      .then(setItems)
      .catch(() => setItems([]));
  }, [id]);

  if (!hero) return <div style={{ color: '#999', textAlign: 'center', marginTop: 32 }}>Hero not found.</div>;

  return (
    <div className="relative min-h-screen">
      {/* Fireflies always in the background */}
      <div className="fixed inset-0 z-9 pointer-events-none bg-black">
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
