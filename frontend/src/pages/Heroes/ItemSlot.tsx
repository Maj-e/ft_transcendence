import React from "react";

export type Item = {
  id: string;
  name: string;
  type: string;
  description: string;
  stats: Record<string, number>;
};

export default function ItemSlot({ item }: { item: Item }) {
  if (!item) return <div className="item-slot" style={{ opacity: 0.3 }} />;
  return (
    <div className="item-slot">
      <div style={{ textAlign: 'center', width: '100%' }}>
        <div style={{ fontWeight: 600, fontSize: 13 }}>{item.name}</div>
        <div style={{ fontSize: 11, color: '#c4a35a', marginBottom: 2 }}>{item.type}</div>
        <div style={{ fontSize: 10, color: '#aaa' }}>{item.description}</div>
        <div style={{ fontSize: 10, color: '#fff', marginTop: 2 }}>
          {Object.entries(item.stats).map(([stat, value]) => (
            <span key={stat} style={{ marginRight: 4 }}>{stat}: {value}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
