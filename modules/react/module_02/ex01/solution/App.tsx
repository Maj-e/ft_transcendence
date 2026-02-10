// Exercise 01 — Solution
// Lifting state up: parent owns state, children communicate via callbacks

import { useState } from 'react';

const sectionStyle = {
  padding: 20,
  background: '#1a1410',
  borderRadius: 10,
  border: '1px solid #333',
  marginBottom: 16,
};

// ─── Gold Display (read-only child) ───
function GoldDisplay({ gold }: { gold: number }) {
  return (
    <div style={{
      ...sectionStyle,
      textAlign: 'center' as const,
      border: '2px solid #ffd700',
    }}>
      <div style={{ color: '#888', fontSize: '0.85rem', textTransform: 'uppercase' as const, letterSpacing: 1 }}>
        Guild Treasury
      </div>
      <div style={{ color: '#ffd700', fontSize: '2.5rem', fontFamily: 'monospace', fontWeight: 700 }}>
        💰 {gold}g
      </div>
    </div>
  );
}

// ─── Shop (reads gold, calls onPurchase) ───
interface ShopProps {
  gold: number;
  onPurchase: (cost: number, item: string) => void;
}

function Shop({ gold, onPurchase }: ShopProps) {
  const items = [
    { name: 'Potion', cost: 10, icon: '🧪' },
    { name: 'Sword',  cost: 30, icon: '⚔️' },
    { name: 'Shield', cost: 25, icon: '🛡️' },
  ];

  return (
    <div style={sectionStyle}>
      <h3 style={{ color: '#d4a574', marginBottom: 12 }}>🏪 Shop</h3>
      {items.map(item => (
        <div key={item.name} style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '8px 0', borderBottom: '1px solid #222',
        }}>
          <span>{item.icon} {item.name} — <span style={{ color: '#ffd700' }}>{item.cost}g</span></span>
          <button
            onClick={() => onPurchase(item.cost, item.name)}
            disabled={gold < item.cost}
            style={{
              padding: '6px 14px',
              background: gold < item.cost ? '#333' : '#44cc44',
              color: '#fff', border: 'none', borderRadius: 6,
              cursor: gold < item.cost ? 'not-allowed' : 'pointer',
              fontSize: '0.85rem',
            }}
          >
            Buy
          </button>
        </div>
      ))}
    </div>
  );
}

// ─── Member List (reads members, calls onAdd/onRemove) ───
interface MemberListProps {
  members: string[];
  onAddMember: (name: string) => void;
  onRemoveMember: (name: string) => void;
}

function MemberList({ members, onAddMember, onRemoveMember }: MemberListProps) {
  const [newName, setNewName] = useState('');

  const handleAdd = () => {
    if (newName.trim() === '') return;
    onAddMember(newName.trim());
    setNewName('');
  };

  return (
    <div style={sectionStyle}>
      <h3 style={{ color: '#d4a574', marginBottom: 12 }}>👥 Guild Members ({members.length})</h3>

      {members.map(name => (
        <div key={name} style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '6px 0', borderBottom: '1px solid #222',
        }}>
          <span>🧙 {name}</span>
          <button
            onClick={() => onRemoveMember(name)}
            style={{
              padding: '4px 10px', background: '#cc4444', color: '#fff',
              border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem',
            }}
          >
            Remove
          </button>
        </div>
      ))}

      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <input
          type="text"
          value={newName}
          onChange={e => setNewName(e.target.value)}
          placeholder="New member name..."
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
          style={{
            flex: 1, padding: '8px 12px', background: '#0d0d0d', color: '#e8dcc8',
            border: '1px solid #444', borderRadius: 6, fontFamily: "'Segoe UI', sans-serif",
          }}
        />
        <button onClick={handleAdd} style={{
          padding: '8px 16px', background: '#6688ee', color: '#fff',
          border: 'none', borderRadius: 6, cursor: 'pointer',
        }}>
          Add
        </button>
      </div>
    </div>
  );
}

// ─── Guild Manager (PARENT — owns all state) ───
function GuildManager() {
  const [gold, setGold] = useState(100);
  const [members, setMembers] = useState<string[]>(['Thorin', 'Merlin', 'Shadow']);
  const [log, setLog] = useState<string[]>([]);

  const handlePurchase = (cost: number, item: string) => {
    if (gold >= cost) {
      setGold(prev => prev - cost);
      setLog(prev => [`Purchased ${item} for ${cost}g`, ...prev]);
    }
  };

  const handleAddMember = (name: string) => {
    setMembers(prev => [...prev, name]);
    setLog(prev => [`${name} joined the guild`, ...prev]);
  };

  const handleRemoveMember = (name: string) => {
    setMembers(prev => prev.filter(m => m !== name));
    setLog(prev => [`${name} left the guild`, ...prev]);
  };

  return (
    <>
      <GoldDisplay gold={gold} />
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' as const }}>
        <div style={{ flex: '1 1 250px' }}>
          <Shop gold={gold} onPurchase={handlePurchase} />
        </div>
        <div style={{ flex: '1 1 250px' }}>
          <MemberList
            members={members}
            onAddMember={handleAddMember}
            onRemoveMember={handleRemoveMember}
          />
        </div>
      </div>

      {/* Activity log */}
      <div style={sectionStyle}>
        <h3 style={{ color: '#d4a574', marginBottom: 8 }}>📜 Activity Log</h3>
        <div style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: '#888' }}>
          {log.length === 0 ? 'No activity yet...' : log.map((entry, i) => (
            <div key={i} style={{ padding: '2px 0' }}>• {entry}</div>
          ))}
        </div>
      </div>
    </>
  );
}

export default function App() {
  return (
    <div style={{
      minHeight: '100vh', background: '#0d0d0d', color: '#e8dcc8',
      padding: 40, fontFamily: "'Segoe UI', sans-serif",
    }}>
      <h1 style={{ color: '#d4a574', textAlign: 'center', marginBottom: 30 }}>
        Lifting State Up — Guild Manager
      </h1>
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        <GuildManager />
      </div>
    </div>
  );
}
