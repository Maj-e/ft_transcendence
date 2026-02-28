/**
 * GameChatPanel.tsx — Multiplayer game chat UI.
 *
 * Pure presentation component: receives messages and a send callback
 * from the parent (powered by useGameChat hook → /api/game_chat micro-service).
 */

import { useState, useRef, useEffect } from 'react';
import { THEME } from './types';
import type { GameChatMessage } from './useGameChat';

interface GameChatPanelProps {
  playerName: string;
  messages: GameChatMessage[];
  onSendMessage: (text: string) => void;
}

export default function GameChatPanel({ playerName, messages, onSendMessage }: GameChatPanelProps) {
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;
    onSendMessage(text);
    setInput('');
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', fontFamily: "'Segoe UI', sans-serif" }}>
      {/* Messages area */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '6px 10px',
        fontSize: 11,
        lineHeight: 1.4,
        minHeight: 80,
        maxHeight: 200,
        scrollbarWidth: 'thin',
        scrollbarColor: `${THEME.panelBorder} transparent`,
      }}>
        {messages.length === 0 && (
          <span style={{ color: THEME.textMuted, fontStyle: 'italic', fontSize: 10 }}>
            No messages yet — say hello!
          </span>
        )}
        {messages.map((m) => (
          <div key={m.id} style={{ marginBottom: 4 }}>
            <span style={{
              color: m.sender === playerName ? THEME.goldLight : '#88bbff',
              fontWeight: 600,
              fontSize: 10,
            }}>
              {m.sender}:
            </span>{' '}
            <span style={{ color: THEME.textPrimary }}>{m.text}</span>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {/* Input bar */}
      <div style={{
        display: 'flex',
        gap: 4,
        padding: '6px 8px',
        borderTop: `1px solid ${THEME.panelBorder}`,
      }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Type a message..."
          style={{
            flex: 1,
            padding: '5px 8px',
            fontSize: 11,
            border: `1px solid ${THEME.panelBorder}`,
            borderRadius: 5,
            background: 'rgba(0,0,0,0.3)',
            color: THEME.parchment,
            outline: 'none',
          }}
        />
        <button
          onClick={handleSend}
          disabled={!input.trim()}
          style={{
            padding: '5px 10px',
            fontSize: 11,
            fontWeight: 700,
            background: input.trim() ? THEME.gold : '#444',
            border: 'none',
            borderRadius: 5,
            color: THEME.bg,
            cursor: input.trim() ? 'pointer' : 'not-allowed',
          }}
        >
          ➤
        </button>
      </div>
    </div>
  );
}
