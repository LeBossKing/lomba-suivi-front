"use client";

import { use, useState } from "react";
import Link from "next/link";
import {
  usePatientDashboard,
  useUpsertProgram,
  useCreateReport,
  useReportStatus,
} from "@/hooks/queries";
import type { ProgramPayload } from "@/types";

// ─── Tiny sparkline component (SVG, no lib needed) ──────────────────────────
function Sparkline({
  values,
  color = "var(--color-accent)",
  max = 10,
}: {
  values: number[];
  color?: string;
  max?: number;
}) {
  if (!values.length) return <span style={{ color: "var(--color-muted)", fontSize: ".8rem" }}>—</span>;
  const W = 200, H = 48, PAD = 4;
  const step = (W - PAD * 2) / Math.max(values.length - 1, 1);
  const pts = values.map((v, i) => {
    const x = PAD + i * step;
    const y = H - PAD - ((v / max) * (H - PAD * 2));
    return `${x},${y}`;
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: W, height: H }}>
      <polyline
        points={pts.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {values.map((v, i) => (
        <circle
          key={i}
          cx={PAD + i * step}
          cy={H - PAD - ((v / max) * (H - PAD * 2))}
          r="3"
          fill={color}
        />
      ))}
    </svg>
  );
}

// ─── NRS badge colour ────────────────────────────────────────────────────────
const nrsBadge = (v: number) =>
  v <= 3 ? "badge-ok" : v <= 6 ? "badge-warn" : "badge-danger";

// ─── Program form ────────────────────────────────────────────────────────────
function ProgramForm({ ppid, current }: { ppid: string; current: any }) {
  const upsert = useUpsertProgram(ppid);
  const [form, setForm] = useState<ProgramPayload>({
    title: current?.title ?? "LBP Program",
    exercise_items: current?.exercise_items ?? [],
    frequency_per_week: current?.frequency_per_week ?? 3,
    repetitions: current?.repetitions ?? "",
    duration_minutes: current?.duration_minutes ?? null,
    progression_notes: current?.progression_notes ?? "",
  });
  const [exerciseInput, setExerciseInput] = useState("");
  const [saved, setSaved] = useState(false);

  const addExercise = () => {
    if (!exerciseInput.trim()) return;
    setForm((f) => ({
      ...f,
      exercise_items: [...f.exercise_items, { name: exerciseInput.trim() }],
    }));
    setExerciseInput("");
  };

  const removeExercise = (i: number) =>
    setForm((f) => ({
      ...f,
      exercise_items: f.exercise_items.filter((_, idx) => idx !== i),
    }));

  const handleSubmit = () => {
    if (!form.exercise_items.length) return;
    upsert.mutate(form, { onSuccess: () => setSaved(true) });
  };

  if (saved && !upsert.isPending)
    return (
      <div className="alert alert-success">Programme mis à jour ✓</div>
    );

  return (
    <div>
      <div className="grid-2" style={{ gap: "1rem", marginBottom: "1rem" }}>
        <div className="field" style={{ marginBottom: 0 }}>
          <label>Titre</label>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>
        <div className="field" style={{ marginBottom: 0 }}>
          <label>Fréquence / semaine</label>
          <input
            type="number"
            min={1}
            max={14}
            value={form.frequency_per_week}
            onChange={(e) =>
              setForm({ ...form, frequency_per_week: Number(e.target.value) })
            }
          />
        </div>
        <div className="field" style={{ marginBottom: 0 }}>
          <label>Répétitions</label>
          <input
            value={form.repetitions}
            onChange={(e) => setForm({ ...form, repetitions: e.target.value })}
            placeholder="ex. 3×15"
          />
        </div>
        <div className="field" style={{ marginBottom: 0 }}>
          <label>Durée (min)</label>
          <input
            type="number"
            min={1}
            max={240}
            value={form.duration_minutes ?? ""}
            onChange={(e) =>
              setForm({
                ...form,
                duration_minutes: e.target.value ? Number(e.target.value) : null,
              })
            }
          />
        </div>
      </div>

      <div className="field">
        <label>Notes de progression</label>
        <textarea
          rows={3}
          value={form.progression_notes}
          onChange={(e) =>
            setForm({ ...form, progression_notes: e.target.value })
          }
          style={{
            padding: ".65rem .9rem",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius)",
            fontFamily: "var(--font-body)",
            fontSize: ".95rem",
            resize: "vertical",
            outline: "none",
            width: "100%",
          }}
        />
      </div>

      {/* Exercise items */}
      <div className="field">
        <label>Exercices</label>
        <div style={{ display: "flex", gap: ".5rem" }}>
          <input
            value={exerciseInput}
            onChange={(e) => setExerciseInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addExercise()}
            placeholder="Nom de l'exercice…"
            style={{ flex: 1 }}
          />
          <button
            type="button"
            className="btn btn-outline"
            onClick={addExercise}
            style={{ width: "auto" }}
          >
            +
          </button>
        </div>
        {form.exercise_items.length > 0 && (
          <ul
            style={{
              marginTop: ".5rem",
              padding: 0,
              listStyle: "none",
              display: "flex",
              flexDirection: "column",
              gap: ".3rem",
            }}
          >
            {form.exercise_items.map((ex: any, i) => (
              <li
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: ".35rem .6rem",
                  background: "var(--color-bg)",
                  borderRadius: "6px",
                  fontSize: ".85rem",
                }}
              >
                {ex.name ?? JSON.stringify(ex)}
                <button
                  type="button"
                  onClick={() => removeExercise(i)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "var(--color-danger)",
                    fontSize: "1rem",
                    lineHeight: 1,
                  }}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {upsert.error && (
        <div className="alert alert-error">{upsert.error.message}</div>
      )}

      <button
        className="btn btn-primary"
        onClick={handleSubmit}
        disabled={upsert.isPending || !form.exercise_items.length}
      >
        {upsert.isPending ? "Enregistrement…" : "Enregistrer le programme"}
      </button>
    </div>
  );
}

// ─── Report panel ────────────────────────────────────────────────────────────
function ReportPanel({ ppid }: { ppid: string }) {
  const [reportId, setReportId] = useState<number | null>(null);
  const create = useCreateReport(ppid);
  const { data: report } = useReportStatus(reportId);

  const handleRequest = (format: "PDF" | "CSV") => {
    create.mutate(format, {
      onSuccess: (d) => setReportId(d.id),
    });
  };

  return (
    <div>
      <div style={{ display: "flex", gap: ".75rem" }}>
        <button
          className="btn btn-outline"
          onClick={() => handleRequest("PDF")}
          disabled={create.isPending}
          style={{ width: "auto" }}
        >
          Export PDF
        </button>
        <button
          className="btn btn-outline"
          onClick={() => handleRequest("CSV")}
          disabled={create.isPending}
          style={{ width: "auto" }}
        >
          Export CSV
        </button>
      </div>

      {report && (
        <div style={{ marginTop: ".75rem", fontSize: ".875rem" }}>
          Statut :{" "}
          <span
            className={`badge ${
              report.status === "GENERATED"
                ? "badge-ok"
                : report.status === "FAILED"
                ? "badge-danger"
                : "badge-warn"
            }`}
          >
            {report.status}
          </span>
          {report.status === "GENERATED" && (
            <a
              href={`${process.env.NEXT_PUBLIC_API_BASE_URL}/reports/${report.id}/download`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ marginLeft: "1rem", color: "var(--color-accent)" }}
            >
              Télécharger →
            </a>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────
export default function PatientDetailPage({
  params,
}: {
  params: Promise<{ ppid: string }>;
}) {
  const { ppid } = use(params);
  const { data, isLoading, error } = usePatientDashboard(ppid);
  const [activeTab, setActiveTab] = useState<"overview" | "program">("overview");

  if (isLoading)
    return (
      <div style={{ paddingTop: "3rem", textAlign: "center" }}>
        <div className="spinner" />
      </div>
    );

  if (error)
    return (
      <div>
        <Link href="/clinician/patients" style={{ fontSize: ".875rem", color: "var(--color-muted)" }}>
          ← Retour
        </Link>
        <div className="alert alert-error" style={{ marginTop: "1rem" }}>
          {error.message}
        </div>
      </div>
    );

  const nrsValues = (data?.nrs ?? []).map((r) => r.value).reverse();
  const odiValues = (data?.odi ?? [])
    .map((r) => parseFloat(r.total_score))
    .reverse();

  const lastNRS = data?.nrs?.[0];
  const lastODI = data?.odi?.[0];
  const adherenceCount = data?.adherence?.length ?? 0;

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <Link
          href="/clinician/patients"
          style={{
            fontSize: ".825rem",
            color: "var(--color-muted)",
            display: "inline-block",
            marginBottom: ".75rem",
          }}
        >
          ← Tous les patients
        </Link>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div>
            <h1 style={{ fontSize: "1.5rem", marginBottom: ".25rem" }}>
              Dossier patient
            </h1>
            <code
              style={{
                background: "var(--color-accent-light)",
                color: "var(--color-accent)",
                padding: ".2rem .6rem",
                borderRadius: "6px",
                fontSize: ".9rem",
                letterSpacing: ".05em",
              }}
            >
              {ppid}
            </code>
          </div>
          <Link
            href={`/clinician/patients/${ppid}/alerts`}
            className="btn btn-outline"
            style={{ width: "auto" }}
          >
            Voir les alertes →
          </Link>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid-3" style={{ marginBottom: "2rem" }}>
        <div className="stat-card">
          <div className="stat-label">Dernière douleur NRS</div>
          {lastNRS ? (
            <>
              <div className="stat-value">{lastNRS.value}<span style={{ fontSize: "1rem", color: "var(--color-muted)" }}>/10</span></div>
              <div className="stat-sub">
                {new Date(lastNRS.recorded_at).toLocaleDateString("fr-FR")}
              </div>
              <span className={`badge ${nrsBadge(lastNRS.value)}`} style={{ marginTop: ".5rem" }}>
                {lastNRS.value <= 3 ? "Légère" : lastNRS.value <= 6 ? "Modérée" : "Sévère"}
              </span>
            </>
          ) : (
            <div className="stat-sub">Aucune donnée</div>
          )}
        </div>

        <div className="stat-card">
          <div className="stat-label">Dernier score ODI</div>
          {lastODI ? (
            <>
              <div className="stat-value">
                {parseFloat(lastODI.total_score).toFixed(0)}
                <span style={{ fontSize: "1rem", color: "var(--color-muted)" }}>%</span>
              </div>
              <div className="stat-sub">
                {new Date(lastODI.recorded_at).toLocaleDateString("fr-FR")}
              </div>
            </>
          ) : (
            <div className="stat-sub">Aucune donnée</div>
          )}
        </div>

        <div className="stat-card">
          <div className="stat-label">Séances (20 dernières)</div>
          <div className="stat-value">{adherenceCount}</div>
          <div className="stat-sub">séances déclarées</div>
        </div>
      </div>

      {/* Tabs */}
      <div
        style={{
          display: "flex",
          gap: 0,
          borderBottom: "2px solid var(--color-border)",
          marginBottom: "2rem",
        }}
      >
        {(["overview", "program"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: ".65rem 1.25rem",
              background: "none",
              border: "none",
              borderBottom: `2px solid ${
                activeTab === tab ? "var(--color-accent)" : "transparent"
              }`,
              marginBottom: "-2px",
              cursor: "pointer",
              fontFamily: "var(--font-body)",
              fontSize: ".9rem",
              fontWeight: activeTab === tab ? 600 : 400,
              color:
                activeTab === tab
                  ? "var(--color-accent)"
                  : "var(--color-muted)",
            }}
          >
            {tab === "overview" ? "Tendances" : "Programme LBP"}
          </button>
        ))}
      </div>

      {/* ── Overview tab ──────────────────────────────────────────────────── */}
      {activeTab === "overview" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          {/* NRS trend */}
          <div
            className="stat-card"
            style={{ background: "var(--color-surface)" }}
          >
            <div className="section-title">Évolution NRS</div>
            {nrsValues.length ? (
              <>
                <Sparkline values={nrsValues} color="var(--color-accent)" max={10} />
                <div style={{ marginTop: "1rem" }}>
                  <table className="data-table" style={{ fontSize: ".8rem" }}>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Valeur</th>
                        <th>Niveau</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(data?.nrs ?? []).slice(0, 10).map((r) => (
                        <tr key={r.id}>
                          <td style={{ color: "var(--color-muted)" }}>
                            {new Date(r.recorded_at).toLocaleDateString("fr-FR")}
                          </td>
                          <td>
                            <strong>{r.value}</strong>/10
                          </td>
                          <td>
                            <span className={`badge ${nrsBadge(r.value)}`}>
                              {r.value <= 3 ? "Légère" : r.value <= 6 ? "Modérée" : "Sévère"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <p style={{ color: "var(--color-muted)", fontSize: ".875rem" }}>
                Aucune donnée NRS enregistrée.
              </p>
            )}
          </div>

          {/* ODI trend */}
          <div className="stat-card">
            <div className="section-title">Évolution ODI</div>
            {odiValues.length ? (
              <>
                <Sparkline
                  values={odiValues}
                  color="var(--color-warn)"
                  max={100}
                />
                <div style={{ marginTop: "1rem" }}>
                  <table className="data-table" style={{ fontSize: ".8rem" }}>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Score</th>
                        <th>Incapacité</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(data?.odi ?? []).slice(0, 10).map((r) => {
                        const s = parseFloat(r.total_score);
                        const level =
                          s < 21
                            ? { label: "Minimale", cls: "badge-ok" }
                            : s < 41
                            ? { label: "Modérée", cls: "badge-warn" }
                            : s < 61
                            ? { label: "Sévère", cls: "badge-danger" }
                            : { label: "Très sévère", cls: "badge-danger" };
                        return (
                          <tr key={r.id}>
                            <td style={{ color: "var(--color-muted)" }}>
                              {new Date(r.recorded_at).toLocaleDateString("fr-FR")}
                            </td>
                            <td>
                              <strong>{s.toFixed(1)}</strong>%
                            </td>
                            <td>
                              <span className={`badge ${level.cls}`}>
                                {level.label}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <p style={{ color: "var(--color-muted)", fontSize: ".875rem" }}>
                Aucune donnée ODI enregistrée.
              </p>
            )}
          </div>

          {/* Adherence */}
          <div className="stat-card">
            <div className="section-title">Adhérence au programme</div>
            {(data?.adherence ?? []).length ? (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: ".4rem",
                }}
              >
                {(data?.adherence ?? []).slice(0, 20).map((a) => (
                  <div
                    key={a.id}
                    style={{
                      background: "var(--color-ok-light)",
                      color: "var(--color-ok)",
                      borderRadius: "6px",
                      padding: ".3rem .6rem",
                      fontSize: ".78rem",
                      fontFamily: "monospace",
                    }}
                  >
                    {a.session_date}
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: "var(--color-muted)", fontSize: ".875rem" }}>
                Aucune séance déclarée.
              </p>
            )}
          </div>

          {/* Report export */}
          <div className="stat-card">
            <div className="section-title">Exporter le rapport</div>
            <ReportPanel ppid={ppid} />
          </div>
        </div>
      )}

      {/* ── Programme tab ─────────────────────────────────────────────────── */}
      {activeTab === "program" && (
        <div className="stat-card">
          <div className="section-title">
            {data?.program ? "Modifier le programme" : "Prescrire un programme"}
          </div>
          {data?.program && (
            <div
              style={{
                marginBottom: "1.5rem",
                padding: ".75rem",
                background: "var(--color-accent-light)",
                borderRadius: "var(--radius)",
                fontSize: ".825rem",
                color: "var(--color-accent)",
              }}
            >
              Programme actuel :{" "}
              <strong>{data.program.title}</strong> —{" "}
              {data.program.frequency_per_week}×/semaine
            </div>
          )}
          <ProgramForm ppid={ppid} current={data?.program} />
        </div>
      )}
    </div>
  );
}
