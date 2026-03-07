import HeroModelViewer from "./HeroModelViewer";
import { Item } from "./ItemSlot";
import { useState } from "react";

interface HeroStatsPanelProps {
  hero: any;
  selectedItem: Item | null;
  setSelectedItem: (item: Item | null) => void;
  onEquip: (item: Item) => void;
  onUnequip: (item: Item) => void;
  atLimit?: boolean;
  disabledReason?: string | null;
  onDelete?: () => void;
}

export default function HeroStatsPanel({ hero, selectedItem, setSelectedItem: _setSelectedItem, onEquip, onUnequip, atLimit, disabledReason, onDelete }: HeroStatsPanelProps) {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteInput, setDeleteInput] = useState('');

  const handleDeleteConfirm = () => {
    if (deleteInput === 'DELETE' && onDelete) {
      onDelete();
    }
  };

  const closeModal = () => {
    setShowDeleteModal(false);
    setDeleteInput('');
  };
  return (
    <div className="ml-20 h-screen fixed left-0 z-10 flex flex-col items-stretch justify-start min-w-[340px] max-w-[480px] w-[28%] p-4">
      <div className="bg-gray-800/90 rounded-2xl shadow-lg flex flex-col gap-4 p-4 w-full">
        <div className="hero-visual-block">
          <HeroModelViewer classType={hero.class} />
        </div>
        <div className="hero-total-stats-block">
          <ul className="grid grid-cols-2 gap-x-5 gap-y-2 p-0 m-0 text-white">
            {Object.entries(hero.stats).map(([key, value]) => (
              <li key={key} className="uppercase flex items-center justify-between ">
                <span className="font-semibold">{key}</span>
                <span>{String(value)}</span>
              </li>
            ))}
          </ul>
        </div>
        {/* Details panel under stats */}
        <div className="bg-white/10 rounded-xl p-5 text-white min-h-[80px] mt-4">
          {selectedItem ? (
            <div>
              <div className="flex items-center mb-1">
                <div className="font-bold text-lg">{selectedItem.name}</div>
                <div className="flex-1" />
                {selectedItem._source === 'available' ? (
                  <button
                    className={`w-24 h-10 flex items-center justify-center rounded-xl font-bold text-2xl focus:outline-none ml-2 transition-all duration-200 ${
                      (atLimit || disabledReason)
                        ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                        : 'bg-green-500 hover:bg-green-600 text-white'
                    }`}
                    title={disabledReason ?? (atLimit ? 'Equip limit reached' : 'Equip')}
                    onClick={() => !(atLimit || disabledReason) && onEquip(selectedItem!)}
                    disabled={!!(atLimit || disabledReason)}
                  >
                    <span className="text-3xl">+</span>
                  </button>
                ) : (
                  <button className="w-24 h-10 flex items-center justify-center rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-2xl focus:outline-none ml-2 transition-all duration-200" title="Sell" onClick={() => onUnequip(selectedItem!)}>
                    <span className="text-3xl">-</span>
                  </button>
                )}
              </div>
              <div className="text-[#c4a35a] mb-2">{selectedItem.type}</div>
              <div className="mb-2">{selectedItem.description}</div>
              <div className="mb-2">Cost: {selectedItem.cost}</div>
              {selectedItem.costMP != null && (
                <div className="mb-1"><span className="font-semibold">MP cost</span>: {selectedItem.costMP}</div>
              )}
              {selectedItem.cooldown != null && (
                <div className="mb-1"><span className="font-semibold">Cooldown</span>: {selectedItem.cooldown} turns</div>
              )}
              {selectedItem.stats && Object.keys(selectedItem.stats).length > 0 && (
                <ul className="list-none p-0 m-0">
                  {Object.entries(selectedItem.stats).map(([key, value]) => (
                    <li key={key}><span className="font-semibold">{key}</span>: <span>{typeof value === 'object' ? JSON.stringify(value) : String(value)}</span></li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className="text-gray-400 italic">Click an item to see details</div>
          )}
        </div>
      </div>
      {/* Delete button */}
      <button
        className="mt-3 w-full py-2 rounded-xl bg-red-900/70 hover:bg-red-700 text-red-300 hover:text-white font-semibold text-sm transition-colors duration-200 border border-red-800"
        onClick={() => setShowDeleteModal(true)}
      >
        Delete character
      </button>

      {/* Confirmation modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={closeModal}>
          <div className="bg-gray-900 border border-red-700 rounded-2xl p-8 flex flex-col gap-4 min-w-[320px] max-w-[90vw]" onClick={e => e.stopPropagation()}>
            <h2 className="text-white font-bold text-xl">Delete character</h2>
            <p className="text-gray-300 text-sm">
              This action is <span className="text-red-400 font-semibold">irreversible</span>. Type{' '}
              <span className="font-mono text-red-400 font-bold">DELETE</span> to confirm.
            </p>
            <input
              className="bg-gray-800 text-white border border-gray-600 rounded-lg px-3 py-2 font-mono focus:outline-none focus:border-red-500"
              placeholder="Type DELETE"
              value={deleteInput}
              onChange={e => setDeleteInput(e.target.value)}
              autoFocus
              onKeyDown={e => e.key === 'Enter' && handleDeleteConfirm()}
            />
            <div className="flex gap-3">
              <button
                className="flex-1 py-2 rounded-xl bg-gray-700 hover:bg-gray-600 text-white font-semibold transition-colors"
                onClick={closeModal}
              >
                Cancel
              </button>
              <button
                className={`flex-1 py-2 rounded-xl font-semibold transition-colors ${
                  deleteInput === 'DELETE'
                    ? 'bg-red-600 hover:bg-red-700 text-white cursor-pointer'
                    : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                }`}
                onClick={handleDeleteConfirm}
                disabled={deleteInput !== 'DELETE'}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
