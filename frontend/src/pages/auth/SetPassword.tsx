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
import LandingCircles from "../Landing/LandingCircles";
import TermsModal from "../../components/TermsModal";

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
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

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
    if (!acceptTerms) return "You must accept the Terms of Service and Privacy Policy.";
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
        body: JSON.stringify({ userId, password, acceptTerms: true }),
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
    <div className="fixed inset-0 bg-black flex items-center justify-center z-[1000] font-mono text-sm overflow-y-auto">
      {/* Animated background circles — same as Landing */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <LandingCircles />
      </div>

      {/* Form card */}
      <div className="relative z-10 w-full max-w-md mx-4 sm:mx-auto border-2 border-white/20 bg-black/80 backdrop-blur-sm p-6 sm:p-8">
        {/* Header */}
        <h1 className="text-white text-lg sm:text-xl font-bold tracking-widest uppercase mb-6 text-center drop-shadow-[0_0_6px_rgba(255,255,255,0.3)]">
          Complete Registration
        </h1>

        {/* Loading state */}
        {initializing && (
          <div className="text-white/50 text-center py-6">
            Verifying session...
          </div>
        )}

        {/* Account info table */}
        {!initializing && userLogin && (
          <div className="border border-white/15 mb-5">
            <div className="bg-white/5 px-4 py-2 text-xs text-white/60 uppercase tracking-wider font-bold border-b border-white/10">
              Account
            </div>
            <div className="px-4 py-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-white/50">login</span>
                <span className="text-white">{userLogin}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">userId</span>
                <span className="text-white break-all text-right ml-4">{userId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">status</span>
                <span>
                  {success ? (
                    <span className="text-emerald-400">&#10003; Registration complete</span>
                  ) : (
                    <span className="text-amber-400">&#9679; Pending password</span>
                  )}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Password form */}
        {!success && (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Hint */}
            <p className="text-white/50 text-xs leading-relaxed text-center">
              Your account was created via 42 OAuth2. Set a local password to
              enable Email/Password login.
            </p>

            {/* Password field */}
            <div>
              <label className="block text-white/70 text-xs uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent border-2 border-white/20 text-white font-mono text-sm px-4 py-3 placeholder-white/30 focus:border-white/60 focus:outline-none transition-colors"
                placeholder="Min 8 chars, upper+lower+digit+special"
                autoFocus
              />
            </div>

            {/* Confirm password field */}
            <div>
              <label className="block text-white/70 text-xs uppercase tracking-wider mb-1.5">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full bg-transparent border-2 border-white/20 text-white font-mono text-sm px-4 py-3 placeholder-white/30 focus:border-white/60 focus:outline-none transition-colors"
                placeholder="Repeat password"
              />
            </div>

            {/* Terms of Service checkbox */}
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="acceptTerms"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-white cursor-pointer shrink-0"
              />
              <label htmlFor="acceptTerms" className="text-white/60 text-xs leading-relaxed cursor-pointer">
                I have read and accept the{" "}
                <button
                  type="button"
                  onClick={() => setShowTerms(true)}
                  className="text-white underline underline-offset-2 hover:text-white/80 transition-colors"
                >
                  Terms of Service and Privacy Policy
                </button>
              </label>
            </div>

            {/* Error message */}
            {error && (
              <div className="border border-red-500/60 bg-red-500/10 text-red-400 text-xs px-4 py-2.5 font-mono">
                {error}
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full border-2 border-white bg-black text-white uppercase font-mono font-bold text-sm tracking-wider px-6 py-3 cursor-pointer transition-all hover:bg-white hover:text-black hover:shadow-[0_0_15px_rgba(255,255,255,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Saving..." : "Complete Registration"}
            </button>
          </form>
        )}

        {/* Success message */}
        {success && (
          <div className="border border-emerald-500/60 bg-emerald-500/10 text-emerald-400 text-sm text-center px-4 py-3 font-mono mt-4">
            Redirecting to home...
          </div>
        )}

        {/* Divider */}
        <div className="border-t border-white/10 my-6" />

        {/* Back link */}
        <div className="text-center">
          <Link
            to="/"
            className="text-white/30 text-xs font-mono hover:text-white/60 transition-colors"
          >
            &#8592; Back to home
          </Link>
        </div>
      </div>

      {/* Terms modal */}
      <TermsModal open={showTerms} onClose={() => setShowTerms(false)} />
    </div>
  );
}
