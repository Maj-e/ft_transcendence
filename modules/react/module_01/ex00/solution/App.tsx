// Exercise 00 — Solution
// useState for HP counter and shield toggle

import { useState } from 'react';

function HealthCounter() {
  const [hp, setHp] = useState(100);
  const maxHp = 100;
  const hpPercent = Math.round((hp / maxHp) * 100);
  const hpColor = hpPercent > 50 ? '#44cc44' : hpPercent > 25 ? '#ccaa22' : '#cc4444';

  const takeDamage = () => setHp(prev => Math.max(0, prev - 10));
  const heal = () => setHp(prev => Math.min(maxHp, prev + 15));

  return (
    <div style={{
      padding: 20,
      background: '#1a1410',
      borderRadius: 10,
      border: '1px solid #333',
      marginBottom: 20,
    }}>
      <h2 style={{ color: '#d4a574', marginBottom: 12 }}>Health Counter</h2>

      {/* HP text */}
      <div style={{ fontFamily: 'monospace', marginBottom: 8 }}>
        HP: <span style={{ color: hpColor, fontWeight: 700 }}>{hp}</span> / {maxHp}
      </div>

      {/* HP bar */}
      <div style={{
        height: 12, background: '#333', borderRadius: 6, overflow: 'hidden', marginBottom: 16,
      }}>
        <div style={{
          width: `${hpPercent}%`,
          height: '100%',
          background: hpColor,
          borderRadius: 6,
          transition: 'width 0.3s ease, background 0.3s ease',
        }} />
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: 10 }}>
        <button
          onClick={takeDamage}
          disabled={hp === 0}
          style={{
            padding: '8px 16px',
            background: hp === 0 ? '#333' : '#cc4444',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            cursor: hp === 0 ? 'not-allowed' : 'pointer',
            fontFamily: "'Segoe UI', sans-serif",
          }}
        >
          Take Damage (-10)
        </button>
        <button
          onClick={heal}
          disabled={hp === maxHp}
          style={{
            padding: '8px 16px',
            background: hp === maxHp ? '#333' : '#44cc44',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            cursor: hp === maxHp ? 'not-allowed' : 'pointer',
            fontFamily: "'Segoe UI', sans-serif",
          }}
        >
          Heal (+15)
        </button>
      </div>
    </div>
  );
}

function ShieldToggle() {
  const [shieldActive, setShieldActive] = useState(false);

  return (
    <div style={{
      padding: 20,
      background: '#1a1410',
      borderRadius: 10,
      border: `1px solid ${shieldActive ? '#44cc44' : '#cc4444'}`,
    }}>
      <h2 style={{ color: '#d4a574', marginBottom: 12 }}>Shield Status</h2>
      <div style={{
        fontSize: '1.2rem',
        color: shieldActive ? '#44cc44' : '#cc4444',
        marginBottom: 12,
      }}>
        {shieldActive ? '🛡️ Shield Active' : '⚠️ Shield Down'}
      </div>
      <button
        onClick={() => setShieldActive(prev => !prev)}
        style={{
          padding: '8px 20px',
          background: shieldActive ? '#cc4444' : '#44cc44',
          color: '#fff',
          border: 'none',
          borderRadius: 6,
          cursor: 'pointer',
          fontFamily: "'Segoe UI', sans-serif",
        }}
      >
        {shieldActive ? 'Deactivate Shield' : 'Activate Shield'}
      </button>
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
        useState — HP & Shield
      </h1>
      <div style={{ maxWidth: 400, margin: '0 auto' }}>
        <HealthCounter />
        <ShieldToggle />
      </div>
    </div>
  );
}
