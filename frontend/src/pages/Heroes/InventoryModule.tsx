import React from "react";
import { CLASS_DEFS, WEAPONS } from "../Game/gameData";
import "./InventoryModule.css";

export default function InventoryModule({ classType }: { classType?: string | null }) {
  if (!classType) return <div className="module-box">No hero selected</div>;
  const def = (CLASS_DEFS as any)[classType];
  if (!def) return <div className="module-box">Unknown class</div>;

  // Render a 12-slot empty inventory grid. Slots are accessible and ready to be filled.
  const SLOT_COUNT = 12;
  const slots = Array.from({ length: SLOT_COUNT }).map((_, i) => ({ id: i, item: null }));

  return (
    <div className="module-box inventory-module">
      <h2>Inventory</h2>
      <div className="inventory-meta">Slots: {SLOT_COUNT}</div>

      <div className="inventory-grid" role="list" aria-label={`Inventory slots for ${classType}`}>
        {slots.map((s) => (
          <div key={s.id} className="inventory-slot" role="listitem" tabIndex={0} aria-label={`Empty slot ${s.id + 1}`}>
            <span className="slot-index">{s.id + 1}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
