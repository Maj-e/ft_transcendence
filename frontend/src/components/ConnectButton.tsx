import React, { useState } from 'react';
import { testConnection } from '../services/api';
import '../styles/ConnectButton.css';

const ConnectButton: React.FC = () => {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    try {
      const data = await testConnection();
      alert(`Backend dice: ${data.message}`);
    } catch (err) {
      alert('Error conectando con backend');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button className="btn" onClick={handleClick} disabled={loading}>
      {loading ? 'Conectando...' : 'Conectar Backend'}
    </button>
  );
};

export default ConnectButton;
