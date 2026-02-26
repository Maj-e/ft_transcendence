import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../lib/api";

export default function AuthSuccess() {
  const navigate = useNavigate();

  useEffect(() => {
    // The OAuth2 callback now sets an HttpOnly cookie.
    // Verify the session is valid by calling /me, then redirect.
    (async () => {
      try {
        const res = await apiFetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated) {
            navigate("/home");
            return;
          }
        }
        navigate("/auth/error?error=no_session");
      } catch {
        navigate("/auth/error?error=no_session");
      }
    })();
  }, [navigate]);

  return (
    <div className="auth-loading">
      <p>Autenticando...</p>
    </div>
  );
}