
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
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);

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
                      .filter(Boolean)
                  : []
              }
              onItemClick={setSelectedItem}
            />
            <div className="hero-details-row-label hero-details-row-label-abilities">Abilities</div>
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
            <h3 className="hero-details-section hero-details-section-available">Available Items</h3>
            <div className="hero-details-row-label">Equipment</div>
            <ItemSlotRow
              items={
                hero.available && hero.available.length > 0
                  ? hero.available
                      .map((itemId: string) => items.find(i => i.id === itemId))
                      .filter(Boolean)
                  : []
              }
              onItemClick={setSelectedItem}
            />
            <div className="hero-details-row-label hero-details-row-label-abilities">Abilities</div>
            <ItemSlotRow
              items={
                hero.available && hero.available.length > 0
                  ? hero.available
                      .map((itemId: string) => items.find(i => i.id === itemId))
                      .filter(Boolean)
                  : []
              }
              onItemClick={setSelectedItem}
            />
            <div className="hero-details-row-label">Other</div>
            <ItemSlotRow
              items={
                hero.available && hero.available.length > 0
                  ? hero.available
                      .map((itemId: string) => items.find(i => i.id === itemId))
                      .filter(Boolean)
                  : []
              }
              onItemClick={setSelectedItem}
            />
          </div>
        </div>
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
