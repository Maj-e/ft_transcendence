import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import HeroStatsPanel from "./HeroStatsPanel";
import HeroInventoryPanel from "./HeroInventoryPanel";

import Navbar from "../../components/Navbar/Navbar";
import FirefliesBackground from "../../FirefliesBackground";
import { ItemSlot, ItemSlotRow, Item } from "./ItemSlot";
import { apiFetch } from "../../lib/api";
import { getCurrentUser } from "../../lib/auth";

import { isAtEquipLimit } from './equipLimits';

export default function HeroDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [rawHero, setRawHero] = useState<any>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [availableTab, setAvailableTab] = useState<string>('All');
  const [userId, setUserId] = useState<string | null>(null);

  const fetchHero = (uid: string | null) => {
    if (!id) return;
    apiFetch(`/api/player/characters/${id}`, { headers: uid ? { 'x-user-id': uid } : {} })
      .then(res => res.ok ? res.json() : Promise.reject())
      .then((h: any) => setRawHero(h))
      .catch(() => setRawHero(null));
  };

  // Compute final stats by applying bonuses from:
  //   - passive talents owned (always active once unlocked)
  //   - passive equipped items (armor, shields, etc.)
  const hero = useMemo(() => {
    if (!rawHero) return null;

    const bonuses: Record<string, number> = {};
    const ownedTalentIds = new Set<string>(rawHero.talents ?? []);
    const equippedItemIds = new Set<string>(rawHero.equippedItems ?? []);

    items.forEach(item => {
      const isPassiveTalent =
        item.type === 'talent' && item.subtype === 'passive' && ownedTalentIds.has(item.id);
      const isEquippedPassiveItem =
        equippedItemIds.has(item.id) && item.subtype === 'passive';

      if (isPassiveTalent || isEquippedPassiveItem) {
        Object.entries(item.stats ?? {}).forEach(([key, val]) => {
          bonuses[key] = (bonuses[key] ?? 0) + (val as number);
        });
      }
    });

    const str = (rawHero.str ?? 0) + (bonuses.str ?? 0);
    const dex = (rawHero.dex ?? 0) + (bonuses.dex ?? 0);
    const con = (rawHero.con ?? 0) + (bonuses.con ?? 0);
    const int_ = (rawHero.int ?? 0) + (bonuses.int ?? 0);
    const movement = (rawHero.movement ?? (1 + dex)) + (bonuses.movement ?? 0);
    const maxHP = 15 + con * 2 + (bonuses.hp ?? 0);
    const armorClass = 10 + (dex - 5) + (bonuses.armor ?? 0);

    return {
      ...rawHero,
      class: rawHero.className,
      stats: {
        STR: str,
        DEX: dex,
        CON: con,
        INT: int_,
        Melee:    (rawHero.melee  ?? 0) + (bonuses.melee  ?? 0),
        Ranged:   (rawHero.ranged ?? 0) + (bonuses.ranged ?? 0),
        Magic:    (rawHero.magic  ?? 0) + (bonuses.magic  ?? 0),
        Movement: movement,
        MaxHP:    maxHP,
        AC:       armorClass,
        Special:  (rawHero.talentPoints ?? 0) + (bonuses.talentPoints ?? 0),
        Money:    rawHero.currentCustomizationPoints,
      },
      available: [
        ...(rawHero.inventory ?? []),
        ...(rawHero.spells ?? []),
        ...(rawHero.talents ?? []),
      ],
      equipped: {
        equipment: [...(rawHero.equippedWeapons ?? []), ...(rawHero.equippedItems ?? []), ...(rawHero.equippedPotion ? [rawHero.equippedPotion] : [])],
        actions:   [...(rawHero.equippedSpells ?? []),  ...(rawHero.equippedTalents ?? [])],
      },
    };
  }, [rawHero, items]);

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
              subtype: el.raw?.type ?? '',
              category: el.raw?.category ?? '',
              stats: {
                ...(typeof el.raw?.effects === 'object' && el.raw.effects !== null ? el.raw.effects as Record<string, number> : {}),
                ...(typeof el.raw?.effect === 'object' && el.raw.effect !== null ? el.raw.effect as Record<string, number> : {}),
              },
            }))
        )
      )
      .catch(() => setItems([]));
  }, [id]);

  if (!hero) return <div style={{ color: '#999', textAlign: 'center', marginTop: 32 }}>Hero not found.</div>;

  const handleUnlock = async (item: Item) => {
    if (!id || !userId) return;
    const headers = { 'x-user-id': userId, 'Content-Type': 'application/json' };
    // If already owned (unequipped), just re-equip
    if (item._source === 'unequipped') {
      if (item.type === 'talent' && item.subtype === 'passive') {
        fetchHero(userId);
        setSelectedItem(null);
        return;
      }
      await apiFetch(`/api/player/me/characters/${id}/equip`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ type: item.type, elementId: item.id }),
      });
      fetchHero(userId);
      setSelectedItem(null);
      return;
    }
    // Not owned: unlock first, then equip
    const unlockRes = await apiFetch(`/api/player/me/characters/${id}/unlock`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ type: item.type, elementId: item.id }),
    });
    if (!unlockRes.ok) return;
    // Passive talents are always active once unlocked — no equip needed
    if (!(item.type === 'talent' && item.subtype === 'passive')) {
      await apiFetch(`/api/player/me/characters/${id}/equip`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ type: item.type, elementId: item.id }),
      });
    }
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

  const handleDelete = async () => {
    if (!id || !userId) return;
    const res = await apiFetch(`/api/player/me/characters/${id}`, {
      method: 'DELETE',
      headers: { 'x-user-id': userId },
    });
    if (res.ok || res.status === 204) {
      navigate('/heroes');
    }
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
            <HeroStatsPanel hero={hero} selectedItem={selectedItem} setSelectedItem={setSelectedItem} onEquip={handleUnlock} onUnequip={handleUnequip} atLimit={selectedItem?._source === 'available' ? isAtEquipLimit(selectedItem, hero, items) : false} onDelete={handleDelete} />
            {/* Inventory Section */}
            <HeroInventoryPanel hero={hero} items={items} availableTab={availableTab} setAvailableTab={setAvailableTab} setSelectedItem={setSelectedItem} />
          </div>
        </div>
      </div>
    </div>
  );
}
