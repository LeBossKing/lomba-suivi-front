"use client";

import { useState } from "react";
import { useRecordAdherence } from "@/hooks/queries";

export default function AdherencePage() {
  const recordAdherence = useRecordAdherence();
  const today = new Date().toISOString().split("T")[0];
  const [sessionDate, setSessionDate] = useState(today);
  const [sessionLog, setSessionLog] = useState<string[]>([]);

  const handleSubmit = () => {
    recordAdherence.mutate(
      { session_date: sessionDate },
      {
        onSuccess: () => {
          setSessionLog((l) => [sessionDate, ...l]);
          setSessionDate(today);
        },
      }
    );
  };

  return (
    <div style={{ maxWidth: 520 }}>
      <h1 style={{ fontSize: "1.8rem", marginBottom: ".25rem" }}>
        Déclarer une séance
      </h1>
      <p style={{ color: "var(--color-muted)", marginBottom: "2rem", fontSize: ".875rem" }}>
        Indiquez chaque séance réalisée pour suivre votre adhérence au programme.
      </p>

      <div className="stat-card" style={{ marginBottom: "1.5rem" }}>
        <div className="field">
          <label>Date de la séance</label>
          <input
            type="date"
            value={sessionDate}
            max={today}
            onChange={(e) => setSessionDate(e.target.value)}
          />
        </div>

        {recordAdherence.error && (
          <div className="alert alert-error">{recordAdherence.error.message}</div>
        )}

        {recordAdherence.isSuccess && (
          <div className="alert alert-success">Séance enregistrée ✓</div>
        )}

        <button
          className="btn btn-primary"
          onClick={handleSubmit}
          disabled={recordAdherence.isPending || !sessionDate}
        >
          {recordAdherence.isPending ? "Enregistrement…" : "✓ Séance réalisée"}
        </button>
      </div>

      {/* Session log for this browser session */}
      {sessionLog.length > 0 && (
        <div>
          <div className="section-title">Séances enregistrées</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: ".5rem" }}>
            {sessionLog.map((d, i) => (
              <div
                key={i}
                style={{
                  background: "var(--color-ok-light)",
                  color: "var(--color-ok)",
                  padding: ".4rem .75rem",
                  borderRadius: "6px",
                  fontSize: ".85rem",
                  fontFamily: "monospace",
                }}
              >
                ✓ {d}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* How adherence is tracked */}
      <div
        style={{
          marginTop: "2rem",
          padding: "1rem",
          background: "var(--color-accent-light)",
          borderRadius: "var(--radius)",
          fontSize: ".825rem",
          color: "var(--color-accent)",
          lineHeight: 1.6,
        }}
      >
        <strong>Comment l'adhérence est calculée :</strong> votre clinicien
        compare le nombre de séances déclarées dans une fenêtre glissante
        (généralement 7 jours) par rapport à la fréquence prescrite dans votre
        programme. Une alerte est déclenchée si vous êtes en dessous du seuil
        configuré.
      </div>
    </div>
  );
}
