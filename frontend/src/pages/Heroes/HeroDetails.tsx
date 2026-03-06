import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import HeroStatsPanel from "./HeroStatsPanel";
import HeroInventoryPanel from "./HeroInventoryPanel";

import Navbar from "../../components/Navbar/Navbar";
import { Item } from "./ItemSlot";
import { apiFetch } from "../../lib/api";
import { getCurrentUser } from "../../lib/auth";

import { isAtEquipLimit } from './equipLimits';

const MAX_OWNED_WEAPONS = 2;

export default function HeroDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [rawHero, setRawHero] = useState<any>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [availableTab, setAvailableTab] = useState<string>('All');
  const [userId, setUserId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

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
    const equippedWeaponIds = new Set<string>(rawHero.equippedWeapons ?? []);

    items.forEach(item => {
      const isPassiveTalent =
        item.type === 'talent' && item.subtype === 'passive' && ownedTalentIds.has(item.id);
      const isEquippedPassiveItem =
        equippedItemIds.has(item.id) && item.subtype === 'passive';
      const isEquippedWeapon =
        item.type === 'weapon' && equippedWeaponIds.has(item.id);

      if (isPassiveTalent || isEquippedPassiveItem || isEquippedWeapon) {
        Object.entries(item.stats ?? {}).forEach(([key, val]) => {
          bonuses[key] = (bonuses[key] ?? 0) + (val as number);
        });
      }
    });

    const cap = (val: number, max: number) => Math.min(val, max);

    const str  = cap((rawHero.str ?? 0) + (bonuses.str ?? 0), 10);
    const dex  = cap((rawHero.dex ?? 0) + (bonuses.dex ?? 0), 10);
    const con  = cap((rawHero.con ?? 0) + (bonuses.con ?? 0), 10);
    const int_ = cap((rawHero.int ?? 0) + (bonuses.int ?? 0), 10);
    const movement = (rawHero.movement ?? (1 + dex)) + (bonuses.movement ?? 0);
    const maxHP = 15 + con * 2 + (bonuses.hp ?? 0);
    const armorClass = cap(10 + (dex - 5) + (bonuses.armor ?? 0), 20);

    return {
      ...rawHero,
      class: rawHero.className,
      stats: {
        STRENGTH: str,
        DEXTERITY: dex,
        CONSTITUTION: con,
        INTELLIGENCE: int_,
        MELEE:    cap((rawHero.melee  ?? 0) + (bonuses.melee  ?? 0), 5),
        RANGED:   cap((rawHero.ranged ?? 0) + (bonuses.ranged ?? 0), 5),
        MAGIC:    cap((rawHero.magic  ?? 0) + (bonuses.magic  ?? 0), 5),
        Armor:    armorClass,
        Movement: movement,
        "Hit points":    maxHP,
        Mana:  (rawHero.magicPoints ?? 0) + (bonuses.magicPoints ?? 0),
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
              costMP: typeof el.raw?.costMP === 'number' ? el.raw.costMP : undefined,
              cooldown: typeof el.raw?.cooldown === 'number' ? el.raw.cooldown : undefined,
              subtype: el.raw?.type ?? '',
              category: el.raw?.category ?? '',
              stats: Object.fromEntries(
                Object.entries({
                  ...(typeof el.raw?.effects === 'object' && el.raw.effects !== null ? el.raw.effects as Record<string, unknown> : {}),
                  ...(typeof el.raw?.effect === 'object' && el.raw.effect !== null ? el.raw.effect as Record<string, unknown> : {}),
                  ...(typeof el.raw?.bonus === 'object' && el.raw.bonus !== null ? el.raw.bonus as Record<string, unknown> : {}),
                }).filter(([, v]) => typeof v === 'number')
              ) as Record<string, number>,
            }))
        )
      )
      .catch(() => setItems([]));
  }, [id]);

  // Auto-dismiss action errors after 5 seconds
  useEffect(() => {
    if (!actionError) return;
    const t = setTimeout(() => setActionError(null), 5000);
    return () => clearTimeout(t);
  }, [actionError]);

  if (!hero) return <div style={{ color: '#999', textAlign: 'center', marginTop: 32 }}>Hero not found.</div>;

  const handleUnlock = async (item: Item) => {
    if (!id || !userId) return;
    setActionError(null);
    const headers = { 'x-user-id': userId, 'Content-Type': 'application/json' };
    try {
      // If already owned (unequipped), just re-equip
      if (item._source === 'unequipped') {
        if (item.type === 'talent' && item.subtype === 'passive') {
          fetchHero(userId);
          setSelectedItem(null);
          return;
        }
        const equipRes = await apiFetch(`/api/player/me/characters/${id}/equip`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ type: item.type, elementId: item.id }),
        });
        if (!equipRes.ok) {
          const err = await equipRes.json().catch(() => ({}));
          setActionError((err as any)?.message ?? `Could not equip ${item.name}.`);
          return;
        }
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
      if (!unlockRes.ok) {
        const err = await unlockRes.json().catch(() => ({}));
        setActionError((err as any)?.message ?? `Could not unlock ${item.name}.`);
        return;
      }
      // Passive talents are always active once unlocked — no equip needed
      if (!(item.type === 'talent' && item.subtype === 'passive')) {
        const equipRes = await apiFetch(`/api/player/me/characters/${id}/equip`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ type: item.type, elementId: item.id }),
        });
        if (!equipRes.ok) {
          // Item was already purchased; still refresh hero so the unlock is reflected
          fetchHero(userId);
          const err = await equipRes.json().catch(() => ({}));
          setActionError((err as any)?.message ?? `${item.name} was purchased but could not be equipped.`);
          setSelectedItem(null);
          return;
        }
      }
      fetchHero(userId);
      setSelectedItem(null);
    } catch (e: any) {
      setActionError(e?.message ?? 'An unexpected error occurred. Please try again.');
    }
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
    <div className="min-h-screen w-full flex flex-col items-center justify-center text-[#e8d5b0] font-sans gap-8 p-6 pt-16">
      {/* Bouton Back */}
      <button
        className="absolute top-8 left-8 bg-black/40 border border-yellow-200/30 rounded-lg text-yellow-100 text-sm font-semibold px-4 py-2 flex items-center gap-2 transition hover:bg-yellow-200/25 z-50"
        onClick={() => navigate('/heroes')}
      >
        ← Back
      </button>
      {/* Error toast */}
      {actionError && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-red-700/90 text-white px-6 py-3 rounded-xl shadow-lg font-semibold text-sm cursor-pointer"
          onClick={() => setActionError(null)}
        >
          {actionError}
        </div>
      )}
      {/* All content in a relative z-10 wrapper */}
      <div className="relative z-2 min-h-screen">
        <div className="mt-[50px]">
          <Navbar />
          <div className="mt-[100px] flex justify-start items-start gap-[200px] rounded-[18px] pt-0 pr-12 pb-12 pl-12 min-w-[600px] w-[98%] min-h-screen bg-opacity-95">
            {/* Stats Section */}
            <HeroStatsPanel hero={hero} selectedItem={selectedItem} setSelectedItem={setSelectedItem} onEquip={handleUnlock} onUnequip={handleUnequip} atLimit={selectedItem?._source === 'available' ? isAtEquipLimit(selectedItem, hero, items) : false} disabledReason={(() => {
              if (!selectedItem || selectedItem._source !== 'available') return null;
              const money = hero.stats?.Money ?? 0;
              if ((selectedItem.cost ?? 0) > money) return 'Not enough money';
              if (selectedItem.type === 'weapon') {
                const weaponIds = new Set(items.filter(i => i.type === 'weapon').map(i => i.id));
                const ownedWeapons = (hero.available ?? []).filter((id: string) => weaponIds.has(id)).length;
                if (ownedWeapons >= MAX_OWNED_WEAPONS) return `Max ${MAX_OWNED_WEAPONS} weapons`;
              }
              return null;
            })()} onDelete={handleDelete} />
            {/* Inventory Section */}
            <HeroInventoryPanel hero={hero} items={items} availableTab={availableTab} setAvailableTab={setAvailableTab} setSelectedItem={setSelectedItem} />
          </div>
        </div>
      </div>
    </div>
  );
}
