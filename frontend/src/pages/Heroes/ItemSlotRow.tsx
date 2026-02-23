import React from "react";
import ItemSlot, { Item } from "./ItemSlot";

export default function ItemSlotRow({ items }: { items: Item[] }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="item-slots-row" style={{ flexWrap: 'wrap' }}>
      {items.map(item => (
        <div className="item-slot" key={item.id}>
          <ItemSlot item={item} />
        </div>
      ))}
    </div>
  );
}