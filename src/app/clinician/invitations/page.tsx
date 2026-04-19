"use client";

import { useState } from "react";
import { useCreateInvitation } from "@/hooks/queries";

export default function InvitationsPage() {
  const create = useCreateInvitation();
  const [ttl, setTtl] = useState(30);
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    create.mutate({ ttl_minutes: ttl });
    setCopied(false);
  };

  const handleCopy = () => {
    if (create.data?.code) {
      navigator.clipboard.writeText(create.data.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const expiresIn = create.data?.expires_at
    ? new Date(create.data.expires_at).toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <div>
      <h1 style={{ fontSize: "1.8rem", marginBottom: ".25rem" }}>
        Code d'invitation
      </h1>
      <p style={{ color: "var(--color-muted)", fontSize: ".875rem", marginBottom: "2rem" }}>
        Générez un code à usage unique à transmettre au patient hors plateforme
        (en consultation, par courrier sécurisé, etc.)
      </p>

      <div className="card" style={{ maxWidth: 520 }}>
        {/* TTL selector */}
        <div className="field">
          <label>Durée de validité</label>
          <select value={ttl} onChange={(e) => setTtl(Number(e.target.value))}>
            <option value={15}>15 minutes</option>
            <option value={30}>30 minutes</option>
            <option value={60}>1 heure</option>
            <option value={120}>2 heures</option>
            <option value={1440}>24 heures</option>
          </select>
        </div>

        <button
          className="btn btn-primary"
          onClick={handleGenerate}
          disabled={create.isPending}
        >
          {create.isPending ? "Génération…" : "Générer un code"}
        </button>

        {create.error && (
          <div className="alert alert-error" style={{ marginTop: "1rem" }}>
            {create.error.message}
          </div>
        )}

        {/* Display generated code */}
        {create.data && (
          <div
            style={{
              marginTop: "1.5rem",
              padding: "1.5rem",
              background: "var(--color-bg)",
              borderRadius: "var(--radius)",
              border: "1px solid var(--color-border)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontSize: ".75rem",
                textTransform: "uppercase",
                letterSpacing: ".1em",
                color: "var(--color-muted)",
                marginBottom: ".75rem",
              }}
            >
              Code d'invitation
            </div>

            <div
              style={{
                fontFamily: "monospace",
                fontSize: "2rem",
                letterSpacing: ".25em",
                color: "var(--color-accent)",
                fontWeight: 700,
                marginBottom: ".75rem",
              }}
            >
              {create.data.code}
            </div>

            {expiresIn && (
              <div
                style={{
                  fontSize: ".78rem",
                  color: "var(--color-warn)",
                  marginBottom: "1rem",
                }}
              >
                ⏱ Expire à {expiresIn}
              </div>
            )}

            <button
              className="btn btn-outline"
              onClick={handleCopy}
              style={{ width: "auto" }}
            >
              {copied ? "Copié ✓" : "Copier le code"}
            </button>
          </div>
        )}

        {/* Instructions */}
        <div
          style={{
            marginTop: "1.5rem",
            background: "var(--color-accent-light)",
            borderRadius: "var(--radius)",
            padding: "1rem",
            fontSize: ".8rem",
            color: "var(--color-accent)",
            lineHeight: 1.6,
          }}
        >
          <strong>Comment l'utiliser :</strong>
          <ol style={{ paddingLeft: "1.25rem", margin: ".5rem 0 0" }}>
            <li>Transmettez ce code au patient hors plateforme</li>
            <li>Le patient se connecte et entre le code dans son tableau de bord</li>
            <li>Le lien est établi immédiatement — vous pouvez voir son dossier</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
