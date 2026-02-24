
import React, { useEffect, useState } from "react";
import "./HeroDetails.css";
import { useParams } from "react-router-dom";
import TotalStats from "./TotalStats";
import HeroModelViewer from "./HeroModelViewer";

import Navbar from "../../components/Navbar/Navbar";
import ItemSlot, { Item } from "./ItemSlot";
import ItemSlotRow from "./ItemSlotRow";

export default function HeroDetails() {
  const { id } = useParams<{ id: string }>();
  const [hero, setHero] = useState<any>(null);
  const [items, setItems] = useState<Item[]>([]);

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
    <div>
      <Navbar />

      <div className="hero-details-main">
        {/* Stats Section */}
        <div className="hero-details-stats">
          <div className="hero-visual-block">
            <HeroModelViewer classType={hero.class} />
          </div>
          <div className="hero-total-stats-block">
            <TotalStats stats={hero.stats} />
          </div>
        </div>

        {/* Inventory Section */}
        <div className="hero-details-items">
          <h2 className="hero-details-title">{hero.name}</h2>
          <div className="hero-details-class">{hero.class}</div>
          <div className="hero-details-inventory-block">
            <h3 className="hero-details-section">Equipped Items</h3>
            <div className="hero-details-row-label">Equipment</div>
            <ItemSlotRow
              items={
                hero.equipped && hero.equipped.equipment.length > 0
                  ? hero.equipped.equipment
                      .map((itemId: string) => items.find(i => i.id === itemId))
                      .filter(item => item && ["armor", "shield", "accessory", "None"].includes(item.type))
                  : []
              }
            />
            <div className="hero-details-row-label hero-details-row-label-abilities">Abilities</div>
            <ItemSlotRow
              items={
                hero.equipped && hero.equipped.actions.length > 0
                  ? hero.equipped.actions
                      .map((itemId: string) => items.find(i => i.id === itemId))
                      .filter(item => item && item.type === "weapon")
                  : []
              }
            />
            <h3 className="hero-details-section hero-details-section-available">Available Items</h3>
            <div className="hero-details-row-label">Equipment</div>
            <ItemSlotRow
              items={
                hero.available && hero.available.length > 0
                  ? hero.available
                      .map((itemId: string) => items.find(i => i.id === itemId))
                      .filter(item => item && ["armor", "shield", "accessory"].includes(item.type))
                  : []
              }
            />
            <div className="hero-details-row-label hero-details-row-label-abilities">Abilities</div>
            <ItemSlotRow
              items={
                hero.available && hero.available.length > 0
                  ? hero.available
                      .map((itemId: string) => items.find(i => i.id === itemId))
                      .filter(item => item && item.type === "weapon")
                  : []
              }
            />
            <div className="hero-details-row-label">Other</div>
            <ItemSlotRow
              items={
                hero.available && hero.available.length > 0
                  ? hero.available
                      .map((itemId: string) => items.find(i => i.id === itemId))
                      .filter(item => item && !["armor", "shield", "accessory", "weapon"].includes(item.type))
                  : []
              }
            />
          </div>
        </div>
      </div>

    </div>
  );
}
