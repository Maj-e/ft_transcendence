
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
      <div className="flex items-center justify-center font-semibold text-[11px] text-center opacity-30 border border-gray-300 rounded bg-white h-16 w-16 px-1 break-words" />
    );
  }
  return (
    <div className="flex items-center justify-center font-semibold text-[11px] text-center opacity-100 border border-gray-300 rounded bg-white h-16 w-16 hover:bg-gray-200 cursor-pointer transition duration-150 px-1 break-words whitespace-pre-line">{item.name}</div>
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
