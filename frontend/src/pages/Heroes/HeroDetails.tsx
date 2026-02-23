
import React, { useEffect, useState } from "react";
import "./HeroDetails.css";
import { useParams } from "react-router-dom";
import HeroStatsRadar from "./HeroStatsRadar";
import HeroModelViewer from "./HeroModelViewer";

import Navbar from "../../components/Navbar/Navbar";
import ItemSlot, { Item } from "./ItemSlot";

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
          <HeroModelViewer classType={hero.class} />
          <div style={{ marginTop: 16, width: '100%' }}>
            <HeroStatsRadar stats={hero.stats} width={200} height={160} />
          </div>
        </div>

        {/* Inventory Section */}
        <div className="hero-details-items">
          <h2 className="hero-details-text" style={{ fontWeight: 700, fontSize: 28, marginBottom: 8 }}>{hero.name}</h2>
          <div className="hero-details-text" style={{ color: '#c4a35a', fontSize: 16, marginBottom: 16 }}>{hero.class}</div>
          <div style={{ marginTop: 24 }}>
            <h3 className="hero-details-text" style={{ fontWeight: 600, fontSize: 18, marginBottom: 8 }}>Equipped Items</h3>
            {/* Equipment Row */}
            <div className="item-slots-row">
              {hero.equipped && hero.equipped.length > 0 ? (
                hero.equipped
                  .map((itemId: string) => items.find(i => i.id === itemId))
                  .filter(item => item && ["armor", "shield", "accessory"].includes(item.type))
                  .map(item => <div className="item-slot" key={item.id}><ItemSlot item={item} /></div>)
              ) : (
                <div className="hero-details-text" style={{ color: '#aaa', fontSize: 13 }}>No equipment</div>
              )}
            </div>
            {/* Attacks Row */}
            <div className="item-slots-row">
              {hero.equipped && hero.equipped.length > 0 ? (
                hero.equipped
                  .map((itemId: string) => items.find(i => i.id === itemId))
                  .filter(item => item && item.type === "weapon")
                  .map(item => <div className="item-slot" key={item.id}><ItemSlot item={item} /></div>)
              ) : (
                <div className="hero-details-text" style={{ color: '#aaa', fontSize: 13 }}>No attacks</div>
              )}
            </div>
            <h3 className="hero-details-text" style={{ fontWeight: 600, fontSize: 18, marginBottom: 8, marginTop: 24 }}>Available Items</h3>
            <div className="item-slots-grid">
              {hero.available && hero.available.length > 0 ? (
                hero.available
                  .map((itemId: string) => items.find(i => i.id === itemId))
                  .filter(item => !!item)
                  .map(item => <div className="item-slot" key={item.id}><ItemSlot item={item} /></div>)
              ) : (
                <div className="hero-details-text" style={{ color: '#aaa', fontSize: 13 }}>No available items</div>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
