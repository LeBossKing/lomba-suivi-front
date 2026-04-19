"use client";

import { useCurrentProgram } from "@/hooks/queries";

export default function ProgramPage() {
  const { data: program, isLoading, error } = useCurrentProgram();

  if (isLoading)
    return (
      <div style={{ paddingTop: "3rem", textAlign: "center" }}>
        <div className="spinner" />
      </div>
    );

  return (
    <div style={{ maxWidth: 680 }}>
      <h1 style={{ fontSize: "1.8rem", marginBottom: ".25rem" }}>
        Mon programme LBP
      </h1>
      <p style={{ color: "var(--color-muted)", marginBottom: "2rem", fontSize: ".875rem" }}>
        Programme prescrit par votre clinicien
      </p>

      {error && (
        <div className="alert alert-error">{error.message}</div>
      )}

      {!program && !error && (
        <div
          style={{
            textAlign: "center",
            padding: "3rem",
            background: "var(--color-surface)",
            borderRadius: "var(--radius-lg)",
            border: "1px dashed var(--color-border)",
          }}
        >
          <p style={{ color: "var(--color-muted)" }}>
            Aucun programme actif. Votre clinicien n'a pas encore prescrit de
            programme.
          </p>
        </div>
      )}

      {program && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Header */}
          <div className="stat-card">
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "1.4rem",
                marginBottom: ".75rem",
              }}
            >
              {program.title}
            </div>
            <div style={{ display: "flex", gap: ".75rem", flexWrap: "wrap", marginBottom: "1rem" }}>
              <span className="badge badge-ok">
                {program.frequency_per_week}× / semaine
              </span>
              {program.duration_minutes && (
                <span className="badge badge-neutral">
                  {program.duration_minutes} min / séance
                </span>
              )}
              {program.repetitions && (
                <span className="badge badge-neutral">{program.repetitions}</span>
              )}
            </div>
            <div
              style={{
                fontSize: ".78rem",
                color: "var(--color-muted)",
              }}
            >
              Mis à jour le{" "}
              {new Date(program.updated_at).toLocaleDateString("fr-FR")}
            </div>
          </div>

          {/* Exercises */}
          {program.exercise_items?.length > 0 && (
            <div className="stat-card">
              <div className="section-title">Exercices prescrits</div>
              <ol
                style={{
                  paddingLeft: "1.25rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: ".6rem",
                }}
              >
                {program.exercise_items.map((ex: any, i: number) => (
                  <li
                    key={i}
                    style={{
                      fontSize: ".9rem",
                      lineHeight: 1.5,
                      paddingBottom: ".6rem",
                      borderBottom: "1px solid var(--color-border)",
                    }}
                  >
                    {typeof ex === "string" ? ex : ex.name ?? JSON.stringify(ex)}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Progression notes */}
          {program.progression_notes && (
            <div className="stat-card">
              <div className="section-title">Notes de progression</div>
              <p
                style={{
                  fontSize: ".9rem",
                  lineHeight: 1.7,
                  color: "var(--color-body)",
                  whiteSpace: "pre-wrap",
                }}
              >
                {program.progression_notes}
              </p>
            </div>
          )}

          {/* Reminder */}
          <div
            style={{
              padding: "1rem",
              background: "var(--color-accent-light)",
              borderRadius: "var(--radius)",
              fontSize: ".825rem",
              color: "var(--color-accent)",
            }}
          >
            N'oubliez pas de déclarer chaque séance réalisée dans l'onglet{" "}
            <strong>Adhérence</strong> — votre clinicien suit votre progression
            en temps réel.
          </div>
        </div>
      )}
    </div>
  );
}
