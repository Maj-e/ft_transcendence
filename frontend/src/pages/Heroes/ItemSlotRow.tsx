import React from "react";
import ItemSlot, { Item } from "./ItemSlot";

export default function ItemSlotRow({ items, onItemClick }: { items: Item[], onItemClick?: (item: Item) => void }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="item-slots-row" style={{ flexWrap: 'wrap' }}>
      {items.map(item => (
        <div className="item-slot" key={item.id} onClick={() => onItemClick && onItemClick(item)} style={{ cursor: onItemClick ? 'pointer' : undefined }}>
          <ItemSlot item={item} />
        </div>
      ))}
    </div>
  );
}