// frontend/src/pages/auth/LoginLocal.tsx
//
// Formulario de login por Email/Password.
// Solo funciona para estudiantes de 42 que completaron el registro.
// Auth is now cookie-based (HttpOnly) — the server sets the JWT cookie on success.

import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiFetch } from "../../lib/api";

export default function LoginLocal() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch("/api/auth/login-local", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || `Error ${res.status}`);
      }

      // Server has set the HttpOnly cookie — just redirect
      navigate("/home");
    } catch (err: any) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.sectionHeader}>LOGIN — EMAIL / PASSWORD</div>

        <div style={styles.block}>
          <div style={styles.blockTitle}>INFO</div>
          <div style={{ padding: "8px 10px" }}>
            <p style={styles.hint}>
              Only for 42 students who have already completed their registration
              via OAuth2 and set a local password.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={styles.block}>
            <div style={styles.blockTitle}>CREDENTIALS</div>
            <div style={{ padding: "8px 10px" }}>
              <label style={styles.label}>
                Email (42)
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={styles.input}
                  placeholder="login@student.42xxx.com"
                  autoFocus
                />
              </label>

              <label style={styles.label}>
                Password
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={styles.input}
                  placeholder="Your local password"
                />
              </label>
            </div>
          </div>

          {error && (
            <div style={styles.errorBox}>{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.submitBtn,
              opacity: loading ? 0.5 : 1,
            }}
          >
            {loading ? "Authenticating..." : "Login"}
          </button>
        </form>

        <div style={styles.block}>
          <div style={styles.blockTitle}>ALTERNATIVES</div>
          <div style={{ padding: "8px 10px", display: "flex", gap: "12px" }}>
            <a
              href="/api/auth/login"
              style={{ color: "#333", fontSize: "12px" }}
            >
              &#9654; Login with 42 OAuth2
            </a>
          </div>
        </div>

        <div style={{ padding: "8px 10px", fontSize: "11px", color: "#888" }}>
          <Link to="/" style={{ color: "#888" }}>&#8592; Back to home</Link>
        </div>
      </div>
    </div>
  );
}

// ── Inline styles (mismo estilo monitor-monospace) ──

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "40px 16px",
    fontFamily: "monospace",
    fontSize: "13px",
  },
  modal: {
    background: "#f0f0f0",
    maxWidth: "500px",
    width: "100%",
    padding: "16px",
    color: "#000",
  },
  sectionHeader: {
    background: "#000",
    color: "#fff",
    padding: "6px 10px",
    fontWeight: "bold",
    fontSize: "13px",
    marginBottom: "4px",
  },
  block: {
    background: "#fff",
    border: "1px solid #ccc",
    marginBottom: "4px",
  },
  blockTitle: {
    background: "#e0e0e0",
    padding: "4px 10px",
    fontWeight: "bold",
    fontSize: "12px",
    borderBottom: "1px solid #ccc",
    textTransform: "uppercase" as const,
  },
  hint: {
    margin: 0,
    color: "#555",
    fontSize: "12px",
    lineHeight: "1.4",
  },
  label: {
    display: "block",
    marginBottom: "8px",
    fontSize: "12px",
    color: "#555",
  },
  input: {
    display: "block",
    width: "100%",
    marginTop: "3px",
    padding: "6px 8px",
    fontFamily: "monospace",
    fontSize: "13px",
    border: "1px solid #ccc",
    background: "#fff",
    boxSizing: "border-box" as const,
  },
  submitBtn: {
    display: "block",
    width: "100%",
    padding: "8px",
    fontFamily: "monospace",
    fontSize: "13px",
    fontWeight: "bold",
    background: "#333",
    color: "#fff",
    border: "1px solid #555",
    cursor: "pointer",
    marginTop: "4px",
    marginBottom: "4px",
  },
  errorBox: {
    background: "#fee",
    border: "1px solid #c66",
    color: "#900",
    padding: "6px 10px",
    fontSize: "12px",
    marginBottom: "4px",
  },
};
