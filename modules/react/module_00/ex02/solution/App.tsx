// Exercise 02 — Solution
// Rendering a list of spells with .map() and key props

interface Spell {
  id: string;
  name: string;
  type: string;
  damage: number;
  mpCost: number;
}

const spells: Spell[] = [
  { id: 'fireball',      name: 'Fireball',       type: 'damage', damage: 40, mpCost: 15 },
  { id: 'ice-shield',    name: 'Ice Shield',     type: 'buff',   damage: 0,  mpCost: 10 },
  { id: 'lightning-bolt', name: 'Lightning Bolt', type: 'damage', damage: 35, mpCost: 12 },
  { id: 'heal',          name: 'Heal',           type: 'heal',   damage: 0,  mpCost: 20 },
  { id: 'shadow-strike', name: 'Shadow Strike',  type: 'damage', damage: 50, mpCost: 25 },
];

// Type-to-color mapping
const typeColors: Record<string, string> = {
  damage: '#cc4444',
  buff:   '#4488cc',
  heal:   '#44cc44',
};

// Type-to-icon mapping
const typeIcons: Record<string, string> = {
  damage: '💥',
  buff:   '🛡️',
  heal:   '💚',
};

function SpellCard({ spell }: { spell: Spell }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      padding: '12px 16px',
      background: '#1a1410',
      border: `1px solid ${typeColors[spell.type] || '#444'}`,
      borderRadius: 8,
      marginBottom: 8,
    }}>
      <span style={{ fontSize: '2rem' }}>{typeIcons[spell.type] || '✨'}</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, color: '#ffd700' }}>{spell.name}</div>
        <div style={{ fontSize: '0.85rem', color: typeColors[spell.type] || '#888', textTransform: 'uppercase' }}>
          {spell.type}
        </div>
      </div>
      <div style={{ textAlign: 'right', fontFamily: 'monospace', fontSize: '0.9rem' }}>
        {spell.damage > 0 && <div style={{ color: '#cc4444' }}>DMG: {spell.damage}</div>}
        <div style={{ color: '#6688ee' }}>MP: {spell.mpCost}</div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#0d0d0d',
      color: '#e8dcc8',
      padding: 40,
      fontFamily: "'Segoe UI', sans-serif",
    }}>
      <h1 style={{ color: '#d4a574', textAlign: 'center', marginBottom: 24 }}>
        🔮 Spell Book
      </h1>
      <div style={{ maxWidth: 500, margin: '0 auto' }}>
        {spells.map(spell => (
          <SpellCard key={spell.id} spell={spell} />
        ))}
      </div>
    </div>
  );
}
