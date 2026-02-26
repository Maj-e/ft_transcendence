
// Tailwind conversion: removed CSS import

export type Item = {
  id: string;
  name: string;
  type: string;
  description: string;
  stats: Record<string, number>;
};

export function ItemSlot({ item }: { item: Item }) {
  if (!item) {
    return (
      <div className="btn btn-soft" />
    );
  }
  return (
    <div className="btn btn-soft flex items-center justify-center text-center bg-stone-500 w-20 h-20 text-ellipsis hover:bg-white hover:text-stone-500">{item.name}</div>
  );
}

export function ItemSlotRow({ items, onItemClick }: { items: Item[], onItemClick?: (item: Item) => void }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map(item => (
        <div key={item.id} onClick={() => onItemClick && onItemClick(item)}>
          <ItemSlot item={item} />
        </div>
      ))}
    </div>
  );
}
