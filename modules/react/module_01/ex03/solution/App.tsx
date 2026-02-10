// Exercise 03 — Solution
// Custom hooks: usePlayer and useToggle

import { useState } from 'react';

// ─── Custom Hook: useToggle ───
function useToggle(initial: boolean): [boolean, () => void] {
  const [value, setValue] = useState(initial);
  const toggle = () => setValue(prev => !prev);
  return [value, toggle];
}

// ─── Custom Hook: usePlayer ───
interface PlayerState {
  name: string;
  classType: string;
  hp: number;
  maxHp: number;
  isAlive: boolean;
  takeDamage: (amount: number) => void;
  heal: (amount: number) => void;
  rename: (newName: string) => void;
}

function usePlayer(initialName: string, initialClass: string, initialMaxHp: number): PlayerState {
  const [name, setName] = useState(initialName);
  const [classType] = useState(initialClass);
  const [hp, setHp] = useState(initialMaxHp);
  const [maxHp] = useState(initialMaxHp);
  const [isAlive, setIsAlive] = useState(true);

  const takeDamage = (amount: number) => {
    setHp(prev => {
      const newHp = Math.max(0, prev - amount);
      if (newHp === 0) setIsAlive(false);
      return newHp;
    });
  };

  const heal = (amount: number) => {
    setHp(prev => {
      const newHp = Math.min(maxHp, prev + amount);
      if (newHp > 0) setIsAlive(true);
      return newHp;
    });
  };

  const rename = (newName: string) => setName(newName);

  return { name, classType, hp, maxHp, isAlive, takeDamage, heal, rename };
}

// ─── PlayerPanel Component ───
function PlayerPanel({ initialName, initialClass, initialMaxHp, icon }: {
  initialName: string;
  initialClass: string;
  initialMaxHp: number;
  icon: string;
}) {
  const player = usePlayer(initialName, initialClass, initialMaxHp);
  const [showStats, toggleStats] = useToggle(false);

  const hpPercent = Math.round((player.hp / player.maxHp) * 100);
  const hpColor = hpPercent > 50 ? '#44cc44' : hpPercent > 25 ? '#ccaa22' : '#cc4444';

  return (
    <div style={{
      padding: 20, background: '#1a1410', borderRadius: 10,
      border: `2px solid ${player.isAlive ? '#444' : '#cc4444'}`,
      opacity: player.isAlive ? 1 : 0.6,
      flex: '1 1 300px',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <span style={{ fontSize: '2rem' }}>{icon}</span>
        <div>
          <input
            type="text"
            value={player.name}
            onChange={e => player.rename(e.target.value)}
            style={{
              background: 'transparent', border: 'none', borderBottom: '1px solid #444',
              color: '#ffd700', fontSize: '1.2rem', fontWeight: 700,
              fontFamily: "'Segoe UI', sans-serif", padding: '2px 0', width: '100%',
            }}
          />
          <div style={{ color: '#a8926e', fontSize: '0.85rem' }}>{player.classType}</div>
        </div>
      </div>

      {/* Status */}
      <div style={{
        color: player.isAlive ? '#44cc44' : '#cc4444',
        fontWeight: 700, marginBottom: 8,
      }}>
        {player.isAlive ? '✅ Alive' : '💀 Fallen'}
      </div>

      {/* HP Bar */}
      <div style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: '#888', marginBottom: 4 }}>
        HP: {player.hp}/{player.maxHp}
      </div>
      <div style={{ height: 10, background: '#333', borderRadius: 5, overflow: 'hidden', marginBottom: 12 }}>
        <div style={{
          width: `${hpPercent}%`, height: '100%', background: hpColor,
          borderRadius: 5, transition: 'width 0.3s ease',
        }} />
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <button onClick={() => player.takeDamage(15)} style={{
          padding: '6px 14px', background: '#cc4444', color: '#fff',
          border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.85rem',
        }}>
          Damage -15
        </button>
        <button onClick={() => player.heal(20)} style={{
          padding: '6px 14px', background: '#44cc44', color: '#fff',
          border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.85rem',
        }}>
          Heal +20
        </button>
        <button onClick={toggleStats} style={{
          padding: '6px 14px', background: '#6688ee', color: '#fff',
          border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.85rem',
        }}>
          {showStats ? 'Hide Stats' : 'Show Stats'}
        </button>
      </div>

      {/* Toggleable stats panel */}
      {showStats && (
        <div style={{
          padding: 12, background: '#0d0d0d', borderRadius: 6,
          border: '1px solid #333', fontFamily: 'monospace', fontSize: '0.85rem',
        }}>
          <div>Name: {player.name}</div>
          <div>Class: {player.classType}</div>
          <div>HP: {player.hp}/{player.maxHp}</div>
          <div>Status: {player.isAlive ? 'Alive' : 'Dead'}</div>
          <div>HP%: {hpPercent}%</div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <div style={{
      minHeight: '100vh', background: '#0d0d0d', color: '#e8dcc8',
      padding: 40, fontFamily: "'Segoe UI', sans-serif",
    }}>
      <h1 style={{ color: '#d4a574', textAlign: 'center', marginBottom: 30 }}>
        Custom Hooks — usePlayer & useToggle
      </h1>
      <div style={{ display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap', maxWidth: 800, margin: '0 auto' }}>
        <PlayerPanel initialName="Thorin" initialClass="Fighter" initialMaxHp={50} icon="⚔️" />
        <PlayerPanel initialName="Merlin" initialClass="Mage" initialMaxHp={35} icon="🔮" />
      </div>
    </div>
  );
}
