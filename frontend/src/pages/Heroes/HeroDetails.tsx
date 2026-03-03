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
  const [userId, setUserId] = useState<string | null>(null);

  const fetchHero = (uid: string | null) => {
    if (!id) return;
    apiFetch(`/api/player/characters/${id}`, { headers: uid ? { 'x-user-id': uid } : {} })
      .then(res => res.ok ? res.json() : Promise.reject())
      .then((h: any) => setHero({
        ...h,
        class: h.className,
        stats: { STR: h.str, DEX: h.dex, CON: h.con, INT: h.int, Melee: h.melee, Ranged: h.ranged, Movement: h.movement, Magic: h.magic, Special: h.talentPoints ?? 0, Money: h.currentCustomizationPoints },
        available: [
          ...(h.inventory ?? []),
          ...(h.spells ?? []),
          ...(h.talents ?? []),
        ],
        equipped: {
          equipment: [...(h.equippedWeapons ?? []), ...(h.equippedItems ?? [])],
          actions:   [...(h.equippedSpells ?? []),  ...(h.equippedTalents ?? [])],
        },
      }))
      .catch(() => setHero(null));
  };

  useEffect(() => {
    if (!id) return;
    getCurrentUser().then(u => {
      if (u?.id) setUserId(u.id);
      fetchHero(u?.id ?? null);
    });
    apiFetch('/api/player/catalog')
      .then(res => res.ok ? res.json() : Promise.reject())
      .then((data: any[]) =>
        setItems(
          data
            .filter((el: any) => el.type !== 'characterClass')  // excluir clases
            .map((el: any) => ({
              id: el.id,
              name: el.name,
              type: el.type,
              className: el.className,
              description: el.description ?? '',
              cost: el.cost ?? 0,
              stats: typeof el.raw?.effects === 'object' && el.raw.effects !== null
                ? (el.raw.effects as Record<string, number>)
                : {},
            }))
        )
      )
      .catch(() => setItems([]));
  }, [id]);

  if (!hero) return <div style={{ color: '#999', textAlign: 'center', marginTop: 32 }}>Hero not found.</div>;

  const handleUnlock = async (item: Item) => {
    if (!id || !userId) return;
    const headers = { 'x-user-id': userId, 'Content-Type': 'application/json' };
    const unlockRes = await apiFetch(`/api/player/me/characters/${id}/unlock`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ type: item.type, elementId: item.id }),
    });
    if (!unlockRes.ok) return;
    await apiFetch(`/api/player/me/characters/${id}/equip`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ type: item.type, elementId: item.id }),
    });
    fetchHero(userId);
    setSelectedItem(null);
  };

  const handleUnequip = async (item: Item) => {
    if (!id || !userId) return;
    const headers = { 'x-user-id': userId, 'Content-Type': 'application/json' };
    await apiFetch(`/api/player/me/characters/${id}/unequip`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ type: item.type, elementId: item.id }),
    });
    fetchHero(userId);
    setSelectedItem(null);
  };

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
            <HeroStatsPanel hero={hero} selectedItem={selectedItem} setSelectedItem={setSelectedItem} onEquip={handleUnlock} onUnequip={handleUnequip} />
            {/* Inventory Section */}
            <HeroInventoryPanel hero={hero} items={items} availableTab={availableTab} setAvailableTab={setAvailableTab} setSelectedItem={setSelectedItem} />
          </div>
        </div>
      </div>
    </div>
  );
}
