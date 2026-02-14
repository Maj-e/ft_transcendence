import React from "react";
import { CLASS_DEFS } from "../Game/gameData";
import "./InventoryModule.css"; // reuse styles for slot grid

export default function AbilitiesModule({ classType }: { classType?: string | null }) {
  if (!classType) return <div className="module-box">No hero selected</div>;
  const def = (CLASS_DEFS as any)[classType];
  if (!def) return <div className="module-box">Unknown class</div>;

  const SLOT_COUNT = 6;
  const slots = Array.from({ length: SLOT_COUNT }).map((_, i) => ({ id: i, ability: def.abilities ? def.abilities[i] ?? null : null }));

  return (
    <div className="module-box abilities-module">
      <h2>Abilities</h2>
      <div className="inventory-meta">Slots: {SLOT_COUNT}</div>

      <div className="inventory-grid" role="list" aria-label={`Abilities for ${classType}`}>
        {slots.map((s) => (
          <div key={s.id} className="inventory-slot" role="listitem" tabIndex={0} aria-label={s.ability ? `${s.ability}` : `Empty ability slot ${s.id + 1}`}>
            {s.ability ? <div className="ability-name">{s.ability}</div> : <span className="slot-index">{s.id + 1}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
