import React, { useState } from 'react';

const GameScene = () => {
    const [healthStatus, setHealthStatus] = useState<string>('Not checked yet');

    const checkHealth = async () => {
        try {
            // L'appel se fait sur /health, le proxy Vite le redirigera vers http://backend:3000/health
            const response = await fetch('/health');
            if (response.ok) {
                const data = await response.text();
                setHealthStatus(`Backend says: ${data}`);
            } else {
                setHealthStatus(`Error: ${response.statusText}`);
            }
        } catch (error) {
            setHealthStatus('Failed to connect to backend');
            console.error('Health check failed:', error);
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <h1>Backend Connectivity Test</h1>
            <div style={{ marginBottom: '20px' }}>
                <p>Click the button below to test connection to <code>/health</code></p>
                <button 
                    onClick={checkHealth}
                    style={{
                        padding: '10px 20px',
                        fontSize: '16px',
                        cursor: 'pointer',
                        backgroundColor: '#4CAF50',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px'
                    }}
                >
                    Run Health Check
                </button>
            </div>
            <div style={{ 
                padding: '15px', 
                backgroundColor: '#f5f5f5', 
                borderLeft: '4px solid #aaf',
                borderRadius: '4px'
            }}>
                <strong>Status:</strong> {healthStatus}
            </div>
        </div>
    );
};

export default GameScene;
