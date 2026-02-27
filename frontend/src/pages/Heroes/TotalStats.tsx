import React from "react";

type Stats = Record<string, number>;

export default function TotalStats({ stats }: { stats: Stats }) {
  return (
    <div className="total-stats-block">
      <h4 className="total-stats-title">Stats</h4>
      <ul className="total-stats-list">
        {Object.entries(stats).map(([key, value]) => (
          <li key={key} className="total-stats-item">
            <span className="total-stats-key">{key}</span>
            <span className="total-stats-value">{value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}