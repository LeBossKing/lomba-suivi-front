"use client";

import { useState } from "react";
import Link from "next/link";
import { useSignup } from "@/hooks/queries";

export default function SignupPage() {
  const signup = useSignup();
  const [form, setForm] = useState({ username: "", password: "", confirm: "" });
  const [validationError, setValidationError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    if (form.password !== form.confirm) {
      setValidationError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (form.password.length < 12) {
      setValidationError("Le mot de passe doit contenir au moins 12 caractères.");
      return;
    }

    signup.mutate({ username: form.username, password: form.password });
  };

  const error = validationError || signup.error?.message;

  return (
    <div className="page-shell">
      <div className="card">
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <h1 style={{ fontSize: "1.6rem", marginBottom: ".25rem" }}>
            Créer un compte patient
          </h1>
          <p style={{ color: "var(--color-muted)", fontSize: ".875rem" }}>
            Un PPID unique vous sera attribué automatiquement
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="username">Identifiant</label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="Choisissez un identifiant"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">Mot de passe</label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="12 caractères minimum"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="confirm">Confirmer le mot de passe</label>
            <input
              id="confirm"
              type="password"
              autoComplete="new-password"
              value={form.confirm}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
              placeholder="Répétez le mot de passe"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={signup.isPending}
            style={{ marginTop: ".5rem" }}
          >
            {signup.isPending ? "Création en cours…" : "Créer mon compte"}
          </button>
        </form>

        {/* Important PPID notice */}
        <div
          style={{
            marginTop: "1.5rem",
            padding: ".85rem",
            background: "var(--color-warn-light)",
            borderRadius: "var(--radius)",
            fontSize: ".8rem",
            color: "var(--color-warn)",
          }}
        >
          ⚠️ <strong>Important :</strong> Notez votre PPID après création. Il
          n'existe aucune récupération par e-mail — votre compte est
          entièrement pseudonymisé.
        </div>

        <p
          style={{
            textAlign: "center",
            marginTop: "1.5rem",
            fontSize: ".875rem",
            color: "var(--color-muted)",
          }}
        >
          Déjà inscrit ? <Link href="/auth/login">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}
