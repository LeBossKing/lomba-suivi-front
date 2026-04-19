"use client";

import { useState } from "react";
import { useRecordNRS } from "@/hooks/queries";

const nrsLabel = (v: number) =>
  v === 0
    ? "Aucune douleur"
    : v <= 3
    ? "Légère"
    : v <= 6
    ? "Modérée"
    : v <= 8
    ? "Sévère"
    : "Intolérable";

const nrsColor = (v: number) =>
  v <= 3 ? "var(--color-ok)" : v <= 6 ? "var(--color-warn)" : "var(--color-danger)";

export default function NRSPage() {
  const recordNRS = useRecordNRS();
  const [value, setValue] = useState(5);
  const [history, setHistory] = useState<{ value: number; recorded_at: string }[]>([]);
  const [done, setDone] = useState(false);

  const handleSubmit = () => {
    recordNRS.mutate(
      { value },
      {
        onSuccess: (data) => {
          setDone(true);
          setHistory((h) => [data, ...h]);
          setTimeout(() => setDone(false), 3000);
        },
      }
    );
  };

  return (
    <div style={{ maxWidth: 620 }}>
      <h1 style={{ fontSize: "1.8rem", marginBottom: ".25rem" }}>
        Douleur NRS
      </h1>
      <p style={{ color: "var(--color-muted)", marginBottom: "2rem", fontSize: ".875rem" }}>
        Échelle numérique de 0 à 10 — évaluez votre douleur lombaire actuelle
      </p>

      {/* Entry card */}
      <div className="stat-card" style={{ marginBottom: "2rem" }}>
        {done ? (
          <div className="alert alert-success">
            Score {value}/10 enregistré ✓
          </div>
        ) : (
          <>
            {/* Big number display */}
            <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "5rem",
                  lineHeight: 1,
                  color: nrsColor(value),
                  transition: "color .2s",
                }}
              >
                {value}
              </div>
              <div
                style={{
                  fontSize: ".9rem",
                  color: nrsColor(value),
                  marginTop: ".25rem",
                  fontWeight: 500,
                }}
              >
                {nrsLabel(value)}
              </div>
            </div>

            {/* Slider */}
            <input
              type="range"
              min={0}
              max={10}
              step={1}
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
              className="nrs-slider"
              style={{ marginBottom: ".5rem" }}
            />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: ".75rem",
                color: "var(--color-muted)",
                marginBottom: "1.5rem",
              }}
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <span
                  key={n}
                  style={{
                    fontWeight: n === value ? 700 : 400,
                    color: n === value ? nrsColor(value) : "var(--color-muted)",
                  }}
                >
                  {n}
                </span>
              ))}
            </div>

            {/* Colour legend */}
            <div
              style={{
                display: "flex",
                gap: ".5rem",
                justifyContent: "center",
                marginBottom: "1.5rem",
              }}
            >
              {[
                { range: "0–3", label: "Légère", cls: "badge-ok" },
                { range: "4–6", label: "Modérée", cls: "badge-warn" },
                { range: "7–10", label: "Sévère", cls: "badge-danger" },
              ].map((l) => (
                <span key={l.range} className={`badge ${l.cls}`}>
                  {l.range} {l.label}
                </span>
              ))}
            </div>

            {recordNRS.error && (
              <div className="alert alert-error">{recordNRS.error.message}</div>
            )}
            <button
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={recordNRS.isPending}
            >
              {recordNRS.isPending ? "Enregistrement…" : "Enregistrer ce score"}
            </button>
          </>
        )}
      </div>

      {/* Session history (in-memory) */}
      {history.length > 0 && (
        <div>
          <div className="section-title">Enregistrements de cette session</div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Heure</th>
                <th>Score</th>
                <th>Niveau</th>
              </tr>
            </thead>
            <tbody>
              {history.map((r, i) => (
                <tr key={i}>
                  <td style={{ color: "var(--color-muted)", fontSize: ".825rem" }}>
                    {new Date(r.recorded_at).toLocaleTimeString("fr-FR")}
                  </td>
                  <td>
                    <strong>{r.value}</strong>/10
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        r.value <= 3
                          ? "badge-ok"
                          : r.value <= 6
                          ? "badge-warn"
                          : "badge-danger"
                      }`}
                    >
                      {nrsLabel(r.value)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
