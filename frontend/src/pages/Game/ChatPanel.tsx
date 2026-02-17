/**
 * ChatPanel.tsx — Multiplayer chat panel.
 *
 * In online mode: messages are sent via POST /api/game/chat and
 * received from the polled serverState.chatMessages array.
 * In local mode: messages are local-only (placeholder).
 */

import { useState, useRef, useEffect, useMemo } from 'react';
import { THEME } from './types';

interface ChatMessage {
  id: number;
  sender: string;
  text: string;
  timestamp: number;
  isSystem?: boolean;
}

interface ExternalChatMessage {
  id: number;
  sender: string;
  text: string;
  timestamp: number;
}

interface ChatPanelProps {
  playerName: string;
  gameMode?: 'local' | 'online';
  externalMessages?: ExternalChatMessage[];
  onSendMessage?: (text: string) => void;
}

export default function ChatPanel({ playerName, gameMode = 'local', externalMessages = [], onSendMessage }: ChatPanelProps) {
  const [localMessages, setLocalMessages] = useState<ChatMessage[]>([
    { id: 0, sender: 'System', text: 'Chat connected.', timestamp: Date.now(), isSystem: true },
  ]);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);

  /* In online mode, convert external messages; in local mode use local state */
  const messages: ChatMessage[] = useMemo(() => {
    if (gameMode === 'online' && externalMessages.length > 0) {
      return externalMessages.map((m) => ({
        id: m.id,
        sender: m.sender,
        text: m.text,
        timestamp: m.timestamp,
        isSystem: m.sender === 'System',
      }));
    }
    return localMessages;
  }, [gameMode, externalMessages, localMessages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;

    if (gameMode === 'online' && onSendMessage) {
      /* Send to server */
      onSendMessage(text);
    } else {
      /* Local-only */
      setLocalMessages((prev) => [
        ...prev,
        { id: nextId.current++, sender: playerName, text, timestamp: Date.now() },
      ]);
    }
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
        {messages.map((m) => (
          <div key={m.id} style={{ marginBottom: 4 }}>
            {m.isSystem ? (
              <span style={{ color: THEME.textMuted, fontStyle: 'italic', fontSize: 10 }}>{m.text}</span>
            ) : (
              <>
                <span style={{ color: m.sender === playerName ? THEME.goldLight : '#88bbff', fontWeight: 600, fontSize: 10 }}>
                  {m.sender}:
                </span>{' '}
                <span style={{ color: THEME.textPrimary }}>{m.text}</span>
              </>
            )}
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
