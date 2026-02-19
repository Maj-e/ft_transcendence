import React from "react";
import { CLASS_DEFS } from "../Game/gameData";
import "./InventoryModule.css"; // reuse small helpers and .module-box

function StatBar({ label, value, max = 100 }: { label: string; value: number; max?: number }) {
  const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  return (
    <div className="stat-row">
      <div className="stat-label">{label}</div>
      <div className="stat-bar-outer" aria-hidden>
        <div className="stat-bar-inner" style={{ width: `${pct}%` }} />
      </div>
      <div className="stat-value">{value}</div>
    </div>
  );
}

export default function StatisticsModule({ classType }: { classType?: string | null }) {
  if (!classType) return <div className="module-box">No hero selected</div>;
  const def = (CLASS_DEFS as any)[classType];
  if (!def) return <div className="module-box">Unknown class</div>;

  // Determine a sensible max for normalization (assume 20 for base stats, 100 for skill percents)
  const baseMax = 20;

  return (
    <div className="module-box">
      <h2>Statistics</h2>

      <StatBar label="STR" value={def.str ?? 0} max={baseMax} />
      <StatBar label="DEX" value={def.dex ?? 0} max={baseMax} />
      <StatBar label="CON" value={def.con ?? 0} max={baseMax} />
      <StatBar label="INT" value={def.int ?? 0} max={baseMax} />

      <div style={{ height: 8 }} />

      <StatBar label="Melee" value={def.melee ?? 0} max={100} />
      <StatBar label="Ranged" value={def.ranged ?? 0} max={100} />
      <StatBar label="Magic" value={def.magic ?? 0} max={100} />
    </div>
  );
}
