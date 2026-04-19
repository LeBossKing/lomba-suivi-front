"use client";

import { use, useState } from "react";
import Link from "next/link";
import {
  usePatientAlerts,
  usePatientAlertRules,
  useUpsertAlertRules,
} from "@/hooks/queries";
import type { AlertRulePayload } from "@/types";

const REASON_LABELS: Record<string, string> = {
  NRS_THRESHOLD: "Seuil NRS dépassé",
  ODI_THRESHOLD: "Seuil ODI dépassé",
  ADHERENCE_LOW: "Adhérence insuffisante",
};

const STATUS_BADGE: Record<string, string> = {
  NEW: "badge-danger",
  ACKNOWLEDGED: "badge-warn",
  RESOLVED: "badge-ok",
};

export default function AlertsPage({
  params,
}: {
  params: Promise<{ ppid: string }>;
}) {
  const { ppid } = use(params);

  const { data: rules } = usePatientAlertRules(ppid);
  const { data: alerts, isLoading } = usePatientAlerts(ppid);
  const upsert = useUpsertAlertRules(ppid);

  const [form, setForm] = useState<AlertRulePayload>({
    nrs_threshold: rules?.nrs_threshold ?? 7,
    odi_threshold: rules?.odi_threshold ?? 40,
    adherence_min_pct: rules?.adherence_min_pct ?? "50",
    adherence_window_days: rules?.adherence_window_days ?? 7,
    active: rules?.active ?? true,
  });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    upsert.mutate(form, { onSuccess: () => setSaved(true) });
  };

  const newAlerts = (alerts ?? []).filter((a) => a.status === "NEW");

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <Link
          href={`/clinician/patients/${ppid}`}
          style={{
            fontSize: ".825rem",
            color: "var(--color-muted)",
            display: "inline-block",
            marginBottom: ".75rem",
          }}
        >
          ← Retour au dossier
        </Link>
        <h1 style={{ fontSize: "1.6rem", marginBottom: ".25rem" }}>
          Alertes
        </h1>
        <code
          style={{
            background: "var(--color-accent-light)",
            color: "var(--color-accent)",
            padding: ".15rem .5rem",
            borderRadius: "6px",
            fontSize: ".85rem",
          }}
        >
          {ppid}
        </code>

        {newAlerts.length > 0 && (
          <div className="alert alert-error" style={{ marginTop: "1rem" }}>
            ⚠️ {newAlerts.length} nouvelle(s) alerte(s) non acquittée(s)
          </div>
        )}
      </div>

      <div className="grid-2" style={{ alignItems: "start", gap: "2rem" }}>
        {/* ── Alert rule configuration ──────────────────────────────────── */}
        <div className="stat-card">
          <div className="section-title">Seuils d'alerte</div>

          {saved && !upsert.isPending && (
            <div className="alert alert-success">Règles mises à jour ✓</div>
          )}

          <div className="field">
            <label>Seuil NRS (0–10)</label>
            <div style={{ display: "flex", alignItems: "center", gap: ".75rem" }}>
              <input
                type="range"
                min={0}
                max={10}
                value={form.nrs_threshold ?? 7}
                onChange={(e) =>
                  setForm({ ...form, nrs_threshold: Number(e.target.value) })
                }
                className="nrs-slider"
                style={{ flex: 1 }}
              />
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.25rem",
                  minWidth: "2rem",
                  textAlign: "right",
                  color: "var(--color-danger)",
                }}
              >
                {form.nrs_threshold}
              </span>
            </div>
            <div style={{ fontSize: ".75rem", color: "var(--color-muted)" }}>
              Alerte si NRS ≥ {form.nrs_threshold}
            </div>
          </div>

          <div className="field">
            <label>Seuil ODI (0–100 %)</label>
            <div style={{ display: "flex", alignItems: "center", gap: ".75rem" }}>
              <input
                type="range"
                min={0}
                max={100}
                value={form.odi_threshold ?? 40}
                onChange={(e) =>
                  setForm({ ...form, odi_threshold: Number(e.target.value) })
                }
                className="nrs-slider"
                style={{ flex: 1 }}
              />
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.25rem",
                  minWidth: "2.5rem",
                  textAlign: "right",
                  color: "var(--color-warn)",
                }}
              >
                {form.odi_threshold}%
              </span>
            </div>
            <div style={{ fontSize: ".75rem", color: "var(--color-muted)" }}>
              Alerte si ODI ≥ {form.odi_threshold}%
            </div>
          </div>

          <div className="field">
            <label>Adhérence minimale (%)</label>
            <input
              type="number"
              min={0}
              max={100}
              value={form.adherence_min_pct ?? "50"}
              onChange={(e) =>
                setForm({ ...form, adherence_min_pct: e.target.value })
              }
            />
          </div>

          <div className="field">
            <label>Fenêtre d'adhérence (jours)</label>
            <input
              type="number"
              min={1}
              max={30}
              value={form.adherence_window_days ?? 7}
              onChange={(e) =>
                setForm({
                  ...form,
                  adherence_window_days: Number(e.target.value),
                })
              }
            />
          </div>

          <div className="field" style={{ marginBottom: "1.25rem" }}>
            <label style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
              <input
                type="checkbox"
                checked={form.active ?? true}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                style={{ width: "auto" }}
              />
              Règle active
            </label>
          </div>

          {upsert.error && (
            <div className="alert alert-error">{upsert.error.message}</div>
          )}

          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={upsert.isPending}
          >
            {upsert.isPending ? "Enregistrement…" : "Sauvegarder les seuils"}
          </button>
        </div>

        {/* ── Alert events list ─────────────────────────────────────────── */}
        <div>
          <div className="section-title">Événements d'alerte</div>

          {isLoading && <div className="spinner" />}

          {!isLoading && (!alerts || alerts.length === 0) && (
            <div className="alert alert-info">Aucune alerte déclenchée.</div>
          )}

          {alerts && alerts.length > 0 && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: ".75rem",
              }}
            >
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  style={{
                    background: "var(--color-surface)",
                    border: `1px solid ${
                      alert.status === "NEW"
                        ? "var(--color-danger)"
                        : "var(--color-border)"
                    }`,
                    borderRadius: "var(--radius)",
                    padding: "1rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: ".5rem",
                    }}
                  >
                    <div>
                      <span
                        style={{
                          fontWeight: 600,
                          fontSize: ".9rem",
                          marginRight: ".5rem",
                        }}
                      >
                        {REASON_LABELS[alert.reason] ?? alert.reason}
                      </span>
                      <span className={`badge ${STATUS_BADGE[alert.status] ?? "badge-neutral"}`}>
                        {alert.status}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: ".75rem",
                        color: "var(--color-muted)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {new Date(alert.triggered_at).toLocaleString("fr-FR")}
                    </span>
                  </div>

                  {/* Details */}
                  <div
                    style={{
                      display: "flex",
                      gap: ".5rem",
                      flexWrap: "wrap",
                      fontSize: ".78rem",
                    }}
                  >
                    {Object.entries(alert.details).map(([k, v]) => (
                      <span
                        key={k}
                        style={{
                          background: "var(--color-bg)",
                          borderRadius: "4px",
                          padding: ".15rem .4rem",
                          color: "var(--color-muted)",
                        }}
                      >
                        {k}: <strong>{String(v)}</strong>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
