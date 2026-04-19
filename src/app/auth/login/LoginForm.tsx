"use client";

import { useState } from "react";
import Link from "next/link";
import { useLogin } from "@/hooks/queries";

export default function LoginForm() {
  const login = useLogin();
  const [form, setForm] = useState({ username: "", password: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate(form);
  };

  return (
    <div className="page-shell">
      <div className="card">
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: "12px",
              background: "var(--color-accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1rem",
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
              stroke="white" strokeWidth="2" strokeLinecap="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <h1 style={{ fontSize: "1.6rem", marginBottom: ".25rem" }}>
            LBP TeleRehab
          </h1>
          <p style={{ color: "var(--color-muted)", fontSize: ".875rem" }}>
            Plateforme de suivi rééducation lombaire
          </p>
        </div>

        {login.error && (
          <div className="alert alert-error">{login.error.message}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="username">Identifiant</label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="Votre nom d'utilisateur"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">Mot de passe</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••••••"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={login.isPending}
            style={{ marginTop: ".5rem" }}
          >
            {login.isPending ? "Connexion…" : "Se connecter"}
          </button>
        </form>

        <p style={{
          textAlign: "center",
          marginTop: "1.5rem",
          fontSize: ".875rem",
          color: "var(--color-muted)",
        }}>
          Nouveau patient ?{" "}
          <Link href="/auth/signup">Créer un compte</Link>
        </p>

        <div style={{
          marginTop: "2rem",
          padding: ".75rem",
          background: "var(--color-accent-light)",
          borderRadius: "var(--radius)",
          fontSize: ".78rem",
          color: "var(--color-accent)",
          lineHeight: 1.5,
        }}>
          🔒 Aucune adresse e-mail requise. Votre identité est pseudonymisée
          via un PPID unique. Aucun enregistrement vidéo.
        </div>
      </div>
    </div>
  );
}
