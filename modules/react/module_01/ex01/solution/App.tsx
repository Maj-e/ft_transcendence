// Exercise 01 — Solution
// useEffect for timers, intervals, and debouncing

import { useState, useEffect } from 'react';

function BattleTimer() {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;                      // Do nothing if paused

    const intervalId = setInterval(() => {
      setSeconds(prev => prev + 1);
    }, 1000);

    return () => clearInterval(intervalId);       // Cleanup on pause/unmount
  }, [isRunning]);                                // Re-run when isRunning changes

  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const display = `${minutes}:${secs.toString().padStart(2, '0')}`;

  return (
    <div style={{
      padding: 20, background: '#1a1410', borderRadius: 10,
      border: '1px solid #333', marginBottom: 20,
    }}>
      <h2 style={{ color: '#d4a574', marginBottom: 12 }}>Battle Timer</h2>
      <div style={{
        fontSize: '2.5rem', fontFamily: 'monospace', color: '#ffd700',
        textAlign: 'center', marginBottom: 16,
      }}>
        ⏱️ {display}
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <button
          onClick={() => setIsRunning(prev => !prev)}
          style={{
            padding: '8px 20px', border: 'none', borderRadius: 6, cursor: 'pointer',
            background: isRunning ? '#cc8844' : '#44cc44', color: '#fff',
            fontFamily: "'Segoe UI', sans-serif",
          }}
        >
          {isRunning ? 'Pause Timer' : 'Start Timer'}
        </button>
        <button
          onClick={() => { setSeconds(0); setIsRunning(false); }}
          style={{
            padding: '8px 20px', border: 'none', borderRadius: 6, cursor: 'pointer',
            background: '#666', color: '#fff', fontFamily: "'Segoe UI', sans-serif",
          }}
        >
          Reset
        </button>
      </div>
    </div>
  );
}

function AutoSave() {
  const [text, setText] = useState('');
  const [saveStatus, setSaveStatus] = useState<'Unsaved' | 'Saving...' | 'Saved ✓'>('Unsaved');

  useEffect(() => {
    if (text === '') {
      setSaveStatus('Unsaved');
      return;
    }

    setSaveStatus('Saving...');

    // Debounce: wait 1 second after last keystroke
    const timeoutId = setTimeout(() => {
      // Simulate save operation
      setTimeout(() => {
        setSaveStatus('Saved ✓');
      }, 500);
    }, 1000);

    return () => clearTimeout(timeoutId);   // Cancel if text changes again
  }, [text]);

  const statusColor =
    saveStatus === 'Saved ✓' ? '#44cc44' :
    saveStatus === 'Saving...' ? '#ccaa22' : '#888';

  return (
    <div style={{
      padding: 20, background: '#1a1410', borderRadius: 10,
      border: '1px solid #333',
    }}>
      <h2 style={{ color: '#d4a574', marginBottom: 12 }}>Quest Journal (Auto-Save)</h2>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Write your quest notes here..."
        rows={5}
        style={{
          width: '100%', padding: 12, background: '#0d0d0d', color: '#e8dcc8',
          border: '1px solid #444', borderRadius: 6, fontFamily: "'Segoe UI', sans-serif",
          fontSize: '1rem', resize: 'vertical',
        }}
      />
      <div style={{
        marginTop: 8, fontSize: '0.9rem', color: statusColor, fontStyle: 'italic',
      }}>
        Status: {saveStatus}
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
        useEffect — Timers & Side Effects
      </h1>
      <div style={{ maxWidth: 450, margin: '0 auto' }}>
        <BattleTimer />
        <AutoSave />
      </div>
    </div>
  );
}
