// Exercise 00 — Solution
// Event handling: onClick, onSubmit, onChange

import { useState } from 'react';

const sectionStyle = {
  padding: 20,
  background: '#1a1410',
  borderRadius: 10,
  border: '1px solid #333',
  marginBottom: 20,
};

// ─── Attack Panel ───
function AttackPanel() {
  const [log, setLog] = useState<string[]>([]);

  const handleAttack = (type: string, damage: number) => {
    const timestamp = new Date().toLocaleTimeString();
    const entry = `[${timestamp}] ${type} → ${damage} damage!`;
    setLog(prev => [entry, ...prev]);
  };

  const attacks = [
    { label: '⚔️ Melee Strike', type: 'Melee Strike', baseDmg: 15 },
    { label: '🏹 Ranged Shot',  type: 'Ranged Shot',  baseDmg: 12 },
    { label: '🔮 Magic Blast',  type: 'Magic Blast',  baseDmg: 20 },
  ];

  return (
    <div style={sectionStyle}>
      <h2 style={{ color: '#d4a574', marginBottom: 12 }}>Attack Panel</h2>
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        {attacks.map(atk => (
          <button
            key={atk.type}
            onClick={() => handleAttack(atk.type, atk.baseDmg + Math.floor(Math.random() * 10))}
            style={{
              padding: '10px 16px', background: '#333', color: '#e8dcc8',
              border: '1px solid #555', borderRadius: 8, cursor: 'pointer',
              fontSize: '0.95rem', fontFamily: "'Segoe UI', sans-serif",
            }}
          >
            {atk.label}
          </button>
        ))}
      </div>
      <div style={{
        maxHeight: 150, overflowY: 'auto', background: '#0d0d0d',
        borderRadius: 6, padding: 10, fontFamily: 'monospace', fontSize: '0.85rem',
      }}>
        {log.length === 0 ? (
          <span style={{ color: '#666' }}>No attacks yet...</span>
        ) : (
          log.map((entry, i) => (
            <div key={i} style={{ color: '#ccc', padding: '2px 0' }}>{entry}</div>
          ))
        )}
      </div>
    </div>
  );
}

// ─── Chat Form ───
function ChatForm() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<string[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();                    // Prevent page reload!
    if (input.trim() === '') return;
    setMessages(prev => [...prev, input]);
    setInput('');                           // Clear input
  };

  return (
    <div style={sectionStyle}>
      <h2 style={{ color: '#d4a574', marginBottom: 12 }}>Battle Chat</h2>

      {/* Messages */}
      <div style={{
        maxHeight: 120, overflowY: 'auto', background: '#0d0d0d',
        borderRadius: 6, padding: 10, marginBottom: 12,
        fontFamily: "'Segoe UI', sans-serif", fontSize: '0.9rem',
      }}>
        {messages.length === 0 ? (
          <span style={{ color: '#666' }}>No messages yet...</span>
        ) : (
          messages.map((msg, i) => (
            <div key={i} style={{ color: '#e8dcc8', padding: '3px 0' }}>
              <span style={{ color: '#ffd700' }}>You: </span>{msg}
            </div>
          ))
        )}
      </div>

      {/* Form with onSubmit */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8 }}>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type a message..."
          style={{
            flex: 1, padding: '8px 12px', background: '#0d0d0d', color: '#e8dcc8',
            border: '1px solid #444', borderRadius: 6, fontFamily: "'Segoe UI', sans-serif",
          }}
        />
        <button type="submit" style={{
          padding: '8px 16px', background: '#d4a574', color: '#000',
          border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 700,
        }}>
          Send
        </button>
      </form>
    </div>
  );
}

// ─── Range Slider ───
function RangeSlider() {
  const [power, setPower] = useState(50);

  const color = power < 33 ? '#cc4444' : power < 66 ? '#ccaa22' : '#44cc44';

  return (
    <div style={sectionStyle}>
      <h2 style={{ color: '#d4a574', marginBottom: 12 }}>Attack Power</h2>
      <input
        type="range"
        min={0}
        max={100}
        value={power}
        onChange={e => setPower(Number(e.target.value))}
        style={{ width: '100%', accentColor: color }}
      />
      <div style={{ textAlign: 'center', marginTop: 8 }}>
        <span style={{ fontFamily: 'monospace', fontSize: '1.5rem', color, fontWeight: 700 }}>
          {power}%
        </span>
        <div style={{ color: '#888', fontSize: '0.85rem', marginTop: 4 }}>
          {power < 33 ? 'Weak' : power < 66 ? 'Moderate' : 'Critical!'} Power
        </div>
      </div>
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
        Event Handling — Combat Controls
      </h1>
      <div style={{ maxWidth: 500, margin: '0 auto' }}>
        <AttackPanel />
        <ChatForm />
        <RangeSlider />
      </div>
    </div>
  );
}
