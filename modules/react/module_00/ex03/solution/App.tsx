// Exercise 03 — Solution
// Conditional rendering with ternary, &&, and early return

type GameState = 'waiting' | 'playing' | 'victory' | 'defeat';

interface Player {
  name: string;
  hp: number;
  maxHp: number;
  isAlive: boolean;
}

// Status banner — different messages per game state
function StatusBanner({ state, playerName }: { state: GameState; playerName: string }) {
  const bannerStyles: Record<GameState, { text: string; color: string; bg: string }> = {
    waiting: { text: '⏳ Waiting for players...', color: '#aaa', bg: '#1a1a2e' },
    playing: { text: `⚔️ ${playerName}'s Turn`, color: '#ffd700', bg: '#1a1410' },
    victory: { text: `🏆 Victory! ${playerName} wins!`, color: '#44cc44', bg: '#0a1a0a' },
    defeat:  { text: `💀 Defeat... ${playerName} has fallen`, color: '#cc4444', bg: '#1a0a0a' },
  };

  const { text, color, bg } = bannerStyles[state];

  return (
    <div style={{
      padding: '16px 24px',
      background: bg,
      borderRadius: 8,
      textAlign: 'center',
      marginBottom: 12,
      border: `1px solid ${color}44`,
    }}>
      <span style={{ color, fontSize: '1.2rem', fontWeight: 700, letterSpacing: 1 }}>
        {text}
      </span>
    </div>
  );
}

// Player status — conditional styling and rendering
function PlayerStatus({ name, hp, maxHp, isAlive }: Player) {
  // Early return pattern
  if (!isAlive) {
    return (
      <div style={{
        padding: 12,
        background: '#1a0a0a',
        borderRadius: 6,
        marginBottom: 8,
        border: '1px solid #cc444444',
      }}>
        <span style={{ textDecoration: 'line-through', color: '#666' }}>
          💀 {name} — Fallen
        </span>
      </div>
    );
  }

  // Ternary for color based on HP
  const hpPercent = hp / maxHp;
  const nameColor = hpPercent < 0.25 ? '#cc4444' : '#44cc44';

  return (
    <div style={{
      padding: 12,
      background: '#1a1410',
      borderRadius: 6,
      marginBottom: 8,
      border: '1px solid #333',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    }}>
      <span style={{ color: nameColor, fontWeight: 700 }}>{name}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontFamily: 'monospace', color: '#888' }}>{hp}/{maxHp} HP</span>
        {/* Logical AND — only show when hp equals maxHp */}
        {hp === maxHp && (
          <span style={{ color: '#44cc44', fontSize: '0.85rem' }}>🛡️ Full Health!</span>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const players: Player[] = [
    { name: 'Thorin', hp: 45, maxHp: 45, isAlive: true },
    { name: 'Merlin', hp: 8,  maxHp: 35, isAlive: true },
    { name: 'Shadow', hp: 0,  maxHp: 32, isAlive: false },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0d0d0d',
      color: '#e8dcc8',
      padding: 40,
      fontFamily: "'Segoe UI', sans-serif",
    }}>
      <h1 style={{ color: '#d4a574', textAlign: 'center', marginBottom: 24 }}>
        Battle Status
      </h1>
      <div style={{ maxWidth: 500, margin: '0 auto' }}>
        {/* Different banner states — try changing the state! */}
        <h2 style={{ color: '#a8926e', fontSize: '0.9rem', textTransform: 'uppercase', marginBottom: 8 }}>
          Banners
        </h2>
        <StatusBanner state="waiting" playerName="Thorin" />
        <StatusBanner state="playing" playerName="Thorin" />
        <StatusBanner state="victory" playerName="Thorin" />
        <StatusBanner state="defeat" playerName="Merlin" />

        <h2 style={{ color: '#a8926e', fontSize: '0.9rem', textTransform: 'uppercase', marginTop: 24, marginBottom: 8 }}>
          Player Status
        </h2>
        {players.map(player => (
          <PlayerStatus key={player.name} {...player} />
        ))}
      </div>
    </div>
  );
}
