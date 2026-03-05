
// Tailwind conversion: removed CSS import

export type Item = {
  id: string;
  name: string;
  type: string;
  description: string;
  stats: Record<string, number>;
  cost?: number;
  costMP?: number;
  cooldown?: number;
  className?: string;
  subtype?: string;   // talents: 'active' | 'passive'
  category?: string;  // items: 'potion' | etc
  /** runtime tag: 'available' = not owned, 'unequipped' = owned but not equipped, 'equipped' = currently equipped */
  _source?: 'available' | 'unequipped' | 'equipped';
};

export function ItemSlot({ item }: { item: Item }) {
  if (!item) {
    return (
      <div className="cursor-pointer w-24 h-24 bg-gray-800 rounded-xl shadow-lg p-2 flex flex-col items-center justify-center transition hover:scale-105 hover:bg-gray-800/90" />
    );
  }
  return (
    <div className="cursor-pointer w-24 h-24 bg-gray-800 rounded-xl shadow-lg p-2 flex flex-col items-center justify-center transition hover:scale-105 hover:bg-gray-800/90 text-white text-center text-ellipsis">
      {item.name}
    </div>
  );
}

export function ItemSlotRow({ items, onItemClick }: { items: Item[], onItemClick?: (item: Item) => void }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-4">
      {items.map(item => (
        <div key={item.id} onClick={() => onItemClick && onItemClick(item)}>
          <ItemSlot item={item} />
        </div>
      ))}
    </div>
  );
}
