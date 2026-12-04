import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import api from "../../services/api.js";

export default function AdminLogin({ configured = true, onSuccess }) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (!password) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await api.post("/api/auth/login", { password });
      setPassword("");
      onSuccess(res);
    } catch (err) {
      setError(err?.message || "Autentificare eșuată.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-5 py-16 bg-ink text-paper">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-ink-light border border-paper/10 p-8 shadow-2xl"
      >
        <div className="w-11 h-11 bg-trail/20 border border-trail/40 flex items-center justify-center mb-5">
          <Lock className="w-5 h-5 text-trail-light" />
        </div>
        <h1 className="font-display text-3xl font-black uppercase mb-2">
          Panou <span className="text-trail-light">Admin</span>
        </h1>
        <p className="text-sm text-paper/60 mb-6">
          Autentifică-te pentru a publica articole și concursuri noi pe medias.run.
        </p>

        {!configured && (
          <div className="bg-gold/15 border border-gold/50 p-3.5 text-xs text-paper/85 mb-5 leading-relaxed">
            Secretul <code>ADMIN_PASSWORD</code> nu este setat încă. Rulează{" "}
            <code>npx wrangler secret put ADMIN_PASSWORD</code> (sau setează-l în <code>.dev.vars</code> local).
          </div>
        )}

        <label
          htmlFor="admin-password"
          className="block text-xs font-display font-bold tracking-[0.2em] uppercase text-paper/55 mb-2"
        >
          Parolă administrator
        </label>
        <div className="relative mb-4">
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            autoFocus
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-ink border border-paper/20 pl-4 pr-11 py-3 text-paper focus:border-trail-light outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Ascunde parola" : "Afișează parola"}
            aria-pressed={showPassword}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 text-paper/60 hover:text-paper transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {error && <p className="text-sm text-trail-light mb-4">{error}</p>}

        <button
          type="submit"
          disabled={submitting || !password}
          className="w-full bg-trail text-paper font-display font-bold uppercase tracking-wide py-3.5 hover:bg-trail-light disabled:opacity-50 transition-colors"
        >
          {submitting ? "Se verifică…" : "Intră în panou"}
        </button>
      </form>
    </div>
  );
}
