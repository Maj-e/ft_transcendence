// frontend/src/pages/auth/LoginLocal.tsx
//
// Formulario de login por Email/Password.
// Solo funciona para estudiantes de 42 que completaron el registro.
// Auth is now cookie-based (HttpOnly) — the server sets the JWT cookie on success.

import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiFetch } from "../../lib/api";
import LandingCircles from "../Landing/LandingCircles";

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
    <div className="fixed inset-0 bg-black flex items-center justify-center z-[1000] font-mono text-sm overflow-y-auto">
      {/* Animated background circles — same as Landing */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <LandingCircles />
      </div>

      {/* Form card */}
      <div className="relative z-10 w-full max-w-md mx-4 sm:mx-auto border-2 border-white/20 bg-black/80 backdrop-blur-sm p-6 sm:p-8">
        {/* Header */}
        <h1 className="text-white text-lg sm:text-xl font-bold tracking-widest uppercase mb-6 text-center drop-shadow-[0_0_6px_rgba(255,255,255,0.3)]">
          Login
        </h1>

        {/* Info block */}
        <p className="text-white/50 text-xs leading-relaxed mb-6 text-center">
          Only for 42 students who have already completed their registration
          via OAuth2 and set a local password.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email field */}
          <div>
            <label className="block text-white/70 text-xs uppercase tracking-wider mb-1.5">
              Email (42)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent border-2 border-white/20 text-white font-mono text-sm px-4 py-3 placeholder-white/30 focus:border-white/60 focus:outline-none transition-colors"
              placeholder="login@student.42xxx.com"
              autoFocus
            />
          </div>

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
              placeholder="Your local password"
            />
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
            className={`w-full border-2 border-white bg-black text-white uppercase font-mono font-bold text-sm tracking-wider px-6 py-3 cursor-pointer transition-all hover:bg-white hover:text-black hover:shadow-[0_0_15px_rgba(255,255,255,0.3)] disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {loading ? "Authenticating..." : "Login"}
          </button>
        </form>

        {/* Divider */}
        <div className="border-t border-white/10 my-6" />

        {/* Alternatives */}
        <div className="flex flex-col items-center gap-3">
          <a
            href="/api/auth/login"
            className="text-white/50 text-xs uppercase tracking-wider font-mono hover:text-white transition-colors"
          >
            &#9654; Login with 42 OAuth2
          </a>
          <Link
            to="/"
            className="text-white/30 text-xs font-mono hover:text-white/60 transition-colors"
          >
            &#8592; Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
