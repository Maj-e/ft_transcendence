// frontend/src/pages/auth/SetPassword.tsx
//
// Formulario para completar el registro asignando una contraseña local.
// Se muestra después del primer login OAuth2 (42) si el usuario
// aún no tiene password (registrationComplete === false).
//
// Auth is now cookie-based (HttpOnly). The JWT is stored in a cookie set
// by the backend OAuth callback, so we read user info from /api/auth/me.

import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiFetch } from "../../lib/api";

export default function SetPassword() {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [userLogin, setUserLogin] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [initializing, setInitializing] = useState(true);

  // On mount: read user info from the session cookie via /session
  // (uses JwtAuthGuard only — no RegistrationCompleteGuard)
  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch("/api/auth/session");
        if (!res.ok) {
          setError("Not authenticated. Please login with 42 first.");
          setInitializing(false);
          return;
        }
        const data = await res.json();
        if (!data.authenticated) {
          setError("Not authenticated. Please login with 42 first.");
          setInitializing(false);
          return;
        }
        setUserId(data.user.id);
        setUserLogin(data.user.login);
        setInitializing(false);
      } catch {
        setError("Failed to verify session. Please login with 42 again.");
        setInitializing(false);
      }
    })();
  }, [navigate]);

  const validate = (): string | null => {
    if (password.length < 8) return "Password must be at least 8 characters.";
    if (password.length > 72) return "Password must not exceed 72 characters.";
    if (!/[a-z]/.test(password)) return "Must contain at least one lowercase letter.";
    if (!/[A-Z]/.test(password)) return "Must contain at least one uppercase letter.";
    if (!/\d/.test(password)) return "Must contain at least one digit.";
    if (!/[\W_]/.test(password)) return "Must contain at least one special character.";
    if (password !== confirm) return "Passwords do not match.";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      // Complete registration (cookie-based auth — credentials: include)
      const res = await apiFetch("/api/users/complete-registration", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || `Error ${res.status}`);
      }

      // Get a fresh JWT with registrationComplete=true via refresh-registration
      // (doesn't require RegistrationCompleteGuard, only JwtAuthGuard)
      await apiFetch("/api/auth/refresh-registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      setSuccess(true);
      setTimeout(() => navigate("/home"), 1500);
    } catch (err: any) {
      setError(err.message || "Failed to complete registration.");
    } finally {
      setLoading(false);
    }
  };

  // ── Render ──

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.sectionHeader}>COMPLETE REGISTRATION</div>

        {initializing && (
          <div style={{ padding: "16px", textAlign: "center", color: "#555" }}>
            Verifying session...
          </div>
        )}

        {!initializing && userLogin && (
          <div style={styles.block}>
            <div style={styles.blockTitle}>ACCOUNT</div>
            <table style={styles.table}>
              <tbody>
                <tr>
                  <td style={styles.key}>login</td>
                  <td style={styles.val}>{userLogin}</td>
                </tr>
                <tr>
                  <td style={styles.key}>userId</td>
                  <td style={styles.val}>{userId}</td>
                </tr>
                <tr>
                  <td style={styles.key}>status</td>
                  <td style={styles.val}>
                    {success ? (
                      <span style={{ color: "#2a7" }}>&#10003; Registration complete</span>
                    ) : (
                      <span style={{ color: "#c80" }}>&#9679; Pending password</span>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {!success && (
          <form onSubmit={handleSubmit}>
            <div style={styles.block}>
              <div style={styles.blockTitle}>SET PASSWORD</div>
              <div style={{ padding: "8px 10px" }}>
                <p style={styles.hint}>
                  Your account was created via 42 OAuth2. Set a local password to
                  enable Email/Password login.
                </p>

                <label style={styles.label}>
                  Password
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={styles.input}
                    placeholder="Min 8 chars, upper+lower+digit+special"
                    autoFocus
                  />
                </label>

                <label style={styles.label}>
                  Confirm Password
                  <input
                    type="password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    style={styles.input}
                    placeholder="Repeat password"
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
              {loading ? "Saving..." : "Complete Registration"}
            </button>
          </form>
        )}

        {success && (
          <div style={styles.successBox}>
            Redirecting to home...
          </div>
        )}

        <div style={{ padding: "8px 10px", fontSize: "11px", color: "#888" }}>
          <Link to="/" style={{ color: "#888" }}>&#8592; Back to home</Link>
        </div>
      </div>
    </div>
  );
}

// ── Inline styles (replicando estilo .m-* de UserInfo) ──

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
  table: {
    width: "100%",
    borderCollapse: "collapse" as const,
  },
  key: {
    width: "40%",
    color: "#555",
    padding: "3px 10px",
    borderBottom: "1px solid #eee",
    verticalAlign: "top",
  },
  val: {
    color: "#000",
    padding: "3px 10px",
    borderBottom: "1px solid #eee",
    wordBreak: "break-all" as const,
  },
  hint: {
    margin: "0 0 10px",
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
  successBox: {
    background: "#efe",
    border: "1px solid #6a6",
    color: "#060",
    padding: "8px 10px",
    fontSize: "13px",
    marginTop: "4px",
    marginBottom: "4px",
    textAlign: "center" as const,
  },
};
