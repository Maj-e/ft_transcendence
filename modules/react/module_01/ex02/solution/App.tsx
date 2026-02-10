// Exercise 02 — Solution
// useRef for DOM access, render counting, and previous values

import { useState, useRef, useEffect } from 'react';

const sectionStyle = {
  padding: 20,
  background: '#1a1410',
  borderRadius: 10,
  border: '1px solid #333',
  marginBottom: 20,
};

const inputStyle = {
  padding: '8px 12px',
  background: '#0d0d0d',
  color: '#e8dcc8',
  border: '1px solid #444',
  borderRadius: 6,
  fontFamily: "'Segoe UI', sans-serif",
  fontSize: '1rem',
};

const btnStyle = {
  padding: '8px 16px',
  background: '#d4a574',
  color: '#000',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
  fontFamily: "'Segoe UI', sans-serif",
  fontWeight: 700 as const,
};

// ─── 1. Focus Input ───
function FocusInput() {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFocus = () => {
    inputRef.current?.focus();
    inputRef.current?.select();
  };

  return (
    <div style={sectionStyle}>
      <h2 style={{ color: '#d4a574', marginBottom: 12 }}>🔮 Enchanted Focus</h2>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <input
          ref={inputRef}
          type="text"
          defaultValue="Type your spell name..."
          style={inputStyle}
        />
        <button onClick={handleFocus} style={btnStyle}>
          Focus the Input
        </button>
      </div>
      <p style={{ color: '#888', fontSize: '0.85rem', marginTop: 8 }}>
        Click the button to auto-focus and select the input text
      </p>
    </div>
  );
}

// ─── 2. Render Counter ───
function RenderCounter() {
  const renderCount = useRef(0);
  const [name, setName] = useState('');

  // Increment on every render
  useEffect(() => {
    renderCount.current += 1;
  });

  return (
    <div style={sectionStyle}>
      <h2 style={{ color: '#d4a574', marginBottom: 12 }}>📊 Render Counter</h2>
      <input
        type="text"
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="Type a character name..."
        style={inputStyle}
      />
      <div style={{ marginTop: 12, fontFamily: 'monospace' }}>
        <span style={{ color: '#888' }}>Renders: </span>
        <span style={{ color: '#ffd700', fontWeight: 700 }}>{renderCount.current}</span>
      </div>
      <p style={{ color: '#888', fontSize: '0.85rem', marginTop: 8 }}>
        useRef tracks renders without causing additional re-renders
      </p>
    </div>
  );
}

// ─── 3. Previous Value ───
function PreviousValue() {
  const [hp, setHp] = useState(100);
  const previousHp = useRef(100);

  useEffect(() => {
    previousHp.current = hp;  // Save current as "previous" for next render
  }, [hp]);

  // Note: previousHp.current still holds the OLD value during this render
  // because useEffect runs AFTER render
  return (
    <div style={sectionStyle}>
      <h2 style={{ color: '#d4a574', marginBottom: 12 }}>⏮️ Previous HP Tracker</h2>
      <div style={{ fontFamily: 'monospace', marginBottom: 12 }}>
        <div>
          Current HP: <span style={{ color: '#44cc44', fontWeight: 700 }}>{hp}</span>
        </div>
        <div>
          Previous HP: <span style={{ color: '#888' }}>{previousHp.current}</span>
        </div>
        <div style={{ color: '#6688ee', marginTop: 4 }}>
          Change: {hp - previousHp.current >= 0 ? '+' : ''}{hp - previousHp.current}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={() => setHp(prev => Math.max(0, prev - 15))} style={{ ...btnStyle, background: '#cc4444', color: '#fff' }}>
          Take Damage (-15)
        </button>
        <button onClick={() => setHp(prev => Math.min(100, prev + 20))} style={{ ...btnStyle, background: '#44cc44', color: '#fff' }}>
          Heal (+20)
        </button>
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
        useRef — DOM Access & Mutable Values
      </h1>
      <div style={{ maxWidth: 500, margin: '0 auto' }}>
        <FocusInput />
        <RenderCounter />
        <PreviousValue />
      </div>
    </div>
  );
}
