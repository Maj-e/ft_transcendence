import React, { useState, useEffect } from 'react';
import { socket } from '../services/socket';
import '../styles/ConnectButton.css';

const ConnectButton: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);

  const handleClick = () => {
    setLoading(true);
    // Emitimos al servidor que alguien pinchó el botón
    socket.emit('button_click', { user: 'Cliente' });
    setLoading(false);
  };

  useEffect(() => {
    // Escuchamos a todos los clicks
    socket.on('button_clicked', (data: { user: string }) => {
      setMessages((prev) => [...prev, `${data.user} pulsó el botón`]);
    });


    // Limpiar al desmontar
    return () => {
      socket.off('button_clicked');
    };
  }, []);

  return (
    <div>
      <button className="btn" onClick={handleClick} disabled={loading}>
        {loading ? 'Conectando...' : 'Conectar Backend'}
      </button>
      <ul>
        {messages.map((msg, i) => (
          <li key={i}>{msg}</li>
        ))}
      </ul>
    </div>
  );
};

export default ConnectButton;
