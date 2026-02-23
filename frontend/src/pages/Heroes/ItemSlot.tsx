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
    <div className="item-slot" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 13, textAlign: 'center' }}>
      {item.name}
    </div>
  );
}
