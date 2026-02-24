
import "./ItemSlot.css";

export type Item = {
  id: string;
  name: string;
  type: string;
  description: string;
  stats: Record<string, number>;
};

export function ItemSlot({ item }: { item: Item }) {
  if (!item) return <div className="item-slot empty" />;
  return (
    <div className="item-slot">{item.name}</div>
  );
}

export function ItemSlotRow({ items, onItemClick }: { items: Item[], onItemClick?: (item: Item) => void }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="item-slots-row">
      {items.map(item => (
        <div
          className="item-slot"
          key={item.id}
          onClick={() => onItemClick && onItemClick(item)}
          style={{ cursor: onItemClick ? 'pointer' : undefined }}
        >
          <ItemSlot item={item} />
        </div>
      ))}
    </div>
  );
}
