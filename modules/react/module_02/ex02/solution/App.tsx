// Exercise 02 — Solution
// Performance optimization with useCallback, useMemo, and React.memo

import { useState, useCallback, useMemo, memo } from 'react';

interface Player {
  id: number;
  name: string;
  classType: string;
  icon: string;
}

interface Attack {
  id: number;
  name: string;
  damage: number;
}

const sectionStyle = {
  padding: 20,
  background: '#1a1410',
  borderRadius: 10,
  border: '1px solid #333',
  marginBottom: 20,
};

// ─── Memoized PlayerList ───
// React.memo prevents re-render if props haven't changed
const PlayerList = memo(function PlayerList({ players, selectedId, onSelect }: {
  players: Player[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}) {
  console.log('🔄 PlayerList rendered');  // Check console to verify optimization

  return (
    <div style={sectionStyle}>
      <h3 style={{ color: '#d4a574', marginBottom: 12 }}>
        👥 Player List <span style={{ color: '#888', fontSize: '0.8rem' }}>(React.memo)</span>
      </h3>
      {players.map(p => (
        <div key={p.id} style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '8px 10px', borderRadius: 6, marginBottom: 4,
          background: selectedId === p.id ? '#2a1f1a' : 'transparent',
          border: selectedId === p.id ? '1px solid #d4a574' : '1px solid transparent',
        }}>
          <span>{p.icon} {p.name} — <span style={{ color: '#a8926e' }}>{p.classType}</span></span>
          <button
            onClick={() => onSelect(p.id)}
            style={{
              padding: '4px 12px',
              background: selectedId === p.id ? '#d4a574' : '#444',
              color: selectedId === p.id ? '#000' : '#fff',
              border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '0.8rem',
            }}
          >
            {selectedId === p.id ? 'Selected' : 'Select'}
          </button>
        </div>
      ))}
    </div>
  );
});

// ─── Damage Calculator with useMemo ───
function DamageCalculator({ attacks }: { attacks: Attack[] }) {
  // useMemo: only recompute when attacks array changes
  const stats = useMemo(() => {
    console.log('📊 Computing damage stats...');
    const total = attacks.reduce((sum, atk) => sum + atk.damage, 0);
    const avg = attacks.length > 0 ? Math.round(total / attacks.length) : 0;
    const max = attacks.length > 0 ? Math.max(...attacks.map(a => a.damage)) : 0;
    const min = attacks.length > 0 ? Math.min(...attacks.map(a => a.damage)) : 0;
    return { total, avg, max, min };
  }, [attacks]);

  return (
    <div style={sectionStyle}>
      <h3 style={{ color: '#d4a574', marginBottom: 12 }}>
        📊 Damage Stats <span style={{ color: '#888', fontSize: '0.8rem' }}>(useMemo)</span>
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {[
          { label: 'Total', value: stats.total, color: '#cc4444' },
          { label: 'Average', value: stats.avg, color: '#ccaa22' },
          { label: 'Highest', value: stats.max, color: '#44cc44' },
          { label: 'Lowest', value: stats.min, color: '#6688ee' },
        ].map(s => (
          <div key={s.label} style={{ textAlign: 'center', padding: 8, background: '#0d0d0d', borderRadius: 6 }}>
            <div style={{ color: '#888', fontSize: '0.8rem', textTransform: 'uppercase' }}>{s.label}</div>
            <div style={{ color: s.color, fontSize: '1.5rem', fontFamily: 'monospace', fontWeight: 700 }}>{s.value}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 12, fontFamily: 'monospace', fontSize: '0.8rem', color: '#666' }}>
        {attacks.map(a => (
          <span key={a.id} style={{ marginRight: 8 }}>
            {a.name}: {a.damage}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── App: Parent with counter to trigger re-renders ───
export default function App() {
  const [counter, setCounter] = useState(0);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const players: Player[] = [
    { id: 1, name: 'Thorin', classType: 'Fighter', icon: '⚔️' },
    { id: 2, name: 'Merlin', classType: 'Mage',    icon: '🔮' },
    { id: 3, name: 'Shadow', classType: 'Rogue',   icon: '🗡️' },
    { id: 4, name: 'Grog',   classType: 'Barbarian', icon: '🪓' },
  ];

  const attacks: Attack[] = [
    { id: 1, name: 'Slash', damage: 15 },
    { id: 2, name: 'Fireball', damage: 40 },
    { id: 3, name: 'Backstab', damage: 35 },
    { id: 4, name: 'Arrow', damage: 22 },
    { id: 5, name: 'Cleave', damage: 28 },
  ];

  // useCallback: stable function reference — PlayerList won't re-render on counter change
  const handleSelectPlayer = useCallback((id: number) => {
    setSelectedId(id);
  }, []);

  return (
    <div style={{
      minHeight: '100vh', background: '#0d0d0d', color: '#e8dcc8',
      padding: 40, fontFamily: "'Segoe UI', sans-serif",
    }}>
      <h1 style={{ color: '#d4a574', textAlign: 'center', marginBottom: 10 }}>
        useCallback & useMemo
      </h1>

      {/* Counter — triggers parent re-render but NOT PlayerList */}
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <button
          onClick={() => setCounter(c => c + 1)}
          style={{
            padding: '8px 20px', background: '#6688ee', color: '#fff',
            border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '1rem',
          }}
        >
          Parent renders: {counter}
        </button>
        <p style={{ color: '#888', fontSize: '0.85rem', marginTop: 6 }}>
          Click to re-render parent. Check console — PlayerList stays stable!
        </p>
      </div>

      <div style={{ maxWidth: 500, margin: '0 auto' }}>
        <PlayerList
          players={players}
          selectedId={selectedId}
          onSelect={handleSelectPlayer}    /* Stable reference via useCallback */
        />
        <DamageCalculator attacks={attacks} />
      </div>
    </div>
  );
}
