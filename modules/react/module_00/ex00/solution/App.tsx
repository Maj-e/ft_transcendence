// Exercise 00 — Solution
// A simple React function component returning JSX

export default function App() {
  return (
    <div className="banner" style={{
      textAlign: 'center',
      padding: '60px 20px',
      backgroundColor: '#1a0f0a',
      color: '#e8dcc8',
      fontFamily: "'Segoe UI', sans-serif",
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
    }}>
      <h1 style={{ fontSize: '3rem', color: '#ffd700', letterSpacing: '3px' }}>
        Welcome to 42RPG
      </h1>
      <p style={{ fontSize: '1.2rem', opacity: 0.8, marginTop: '10px' }}>
        A medieval battle arena built with React
      </p>
      <button style={{
        marginTop: '30px',
        padding: '12px 36px',
        fontSize: '1.1rem',
        background: 'transparent',
        border: '2px solid #d4a574',
        color: '#d4a574',
        cursor: 'pointer',
        textTransform: 'uppercase',
        letterSpacing: '2px',
        fontFamily: "'Segoe UI', sans-serif",
      }}>
        Enter the Arena
      </button>
    </div>
  );
}
