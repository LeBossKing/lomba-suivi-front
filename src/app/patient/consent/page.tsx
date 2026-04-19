"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCurrentConsent, useAcceptConsent } from "@/hooks/queries";
import {
  useAuthStore,
  selectConsentAccepted,
  selectIsPatient,
} from "@/store/authStore";

export default function ConsentPage() {
  const router = useRouter();
  const isPatient = useAuthStore(selectIsPatient);
  const consentAccepted = useAuthStore(selectConsentAccepted);

  const { data: consent, isLoading, error } = useCurrentConsent();
  const accept = useAcceptConsent();

  // If already accepted, skip straight to dashboard
  useEffect(() => {
    if (consentAccepted) router.replace("/patient/dashboard");
  }, [consentAccepted, router]);

  if (!isPatient) return null;
  if (isLoading)
    return (
      <div className="page-shell">
        <div className="spinner" />
      </div>
    );
  if (error || !consent)
    return (
      <div className="page-shell">
        <div className="card">
          <div className="alert alert-error">
            Impossible de charger le consentement. Réessayez plus tard.
          </div>
        </div>
      </div>
    );

  const handleAccept = () => {
    accept.mutate({
      version: consent.version,
      text_hash: consent.text_hash,
    });
  };

  return (
    <div className="page-shell">
      <div className="card card-wide">
        <h1 style={{ fontSize: "1.5rem", marginBottom: ".25rem" }}>
          Consentement requis
        </h1>
        <p style={{ color: "var(--color-muted)", fontSize: ".875rem", marginBottom: "1.5rem" }}>
          Version {consent.version} — veuillez lire et accepter avant de
          continuer
        </p>

        {/* Consent text */}
        <div
          style={{
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius)",
            padding: "1.25rem",
            maxHeight: "240px",
            overflowY: "auto",
            fontSize: ".875rem",
            lineHeight: 1.7,
            marginBottom: "1.5rem",
            background: "var(--color-bg)",
          }}
        >
          {consent.text}
        </div>

        {accept.error && (
          <div className="alert alert-error">{accept.error.message}</div>
        )}

        {/* Privacy highlights */}
        <ul
          style={{
            listStyle: "none",
            padding: 0,
            margin: "0 0 1.5rem",
            display: "flex",
            flexDirection: "column",
            gap: ".5rem",
          }}
        >
          {[
            "🚫 Aucun enregistrement vidéo ou audio",
            "🔒 Données pseudonymisées via votre PPID",
            "📋 Consentement versionnée et horodatée",
            "🗑️ Aucune adresse e-mail collectée",
          ].map((item) => (
            <li
              key={item}
              style={{
                fontSize: ".825rem",
                color: "var(--color-accent)",
                background: "var(--color-accent-light)",
                padding: ".4rem .75rem",
                borderRadius: "6px",
              }}
            >
              {item}
            </li>
          ))}
        </ul>

        <button
          className="btn btn-primary"
          onClick={handleAccept}
          disabled={accept.isPending}
        >
          {accept.isPending ? "Enregistrement…" : "J'accepte le consentement"}
        </button>

        <p
          style={{
            textAlign: "center",
            marginTop: "1rem",
            fontSize: ".78rem",
            color: "var(--color-muted)",
          }}
        >
          En acceptant, vous confirmez avoir lu la version {consent.version} du
          présent document.
        </p>
      </div>
    </div>
  );
}
