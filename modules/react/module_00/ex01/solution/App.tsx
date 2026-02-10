// Exercise 01 — Solution
// Reusable CharacterCard component with typed props

interface CharacterProps {
  name: string;
  classType: string;
  icon: string;
  hp: number;
  maxHp: number;
}

function CharacterCard({ name, classType, icon, hp, maxHp }: CharacterProps) {
  const hpPercent = Math.round((hp / maxHp) * 100);
  const hpColor = hpPercent > 50 ? '#44cc44' : hpPercent > 25 ? '#ccaa22' : '#cc4444';

  return (
    <div style={{
      width: 200,
      padding: 20,
      background: '#1a1410',
      border: '2px solid #444',
      borderRadius: 10,
      textAlign: 'center',
      fontFamily: "'Segoe UI', sans-serif",
    }}>
      <div style={{ fontSize: '3rem' }}>{icon}</div>
      <div style={{ color: '#ffd700', fontSize: '1.2rem', fontWeight: 700, marginTop: 8 }}>
        {name}
      </div>
      <div style={{ color: '#a8926e', fontSize: '0.9rem' }}>{classType}</div>

      {/* HP Bar */}
      <div style={{ marginTop: 12 }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.8rem',
          color: '#888',
          marginBottom: 4,
        }}>
          <span>HP</span>
          <span style={{ fontFamily: 'monospace' }}>{hp}/{maxHp}</span>
        </div>
        <div style={{
          height: 8,
          background: '#333',
          borderRadius: 4,
          overflow: 'hidden',
        }}>
          <div style={{
            width: `${hpPercent}%`,
            height: '100%',
            background: hpColor,
            borderRadius: 4,
            transition: 'width 0.4s ease',
          }} />
        </div>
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
      <h1 style={{ color: '#d4a574', textAlign: 'center', marginBottom: 30 }}>
        Party Members
      </h1>
      <div style={{ display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap' }}>
        <CharacterCard name="Thorin" classType="Fighter" icon="⚔️" hp={45} maxHp={45} />
        <CharacterCard name="Merlin" classType="Mage" icon="🔮" hp={30} maxHp={35} />
        <CharacterCard name="Shadow" classType="Rogue" icon="🗡️" hp={20} maxHp={32} />
      </div>
    </div>
  );
}
