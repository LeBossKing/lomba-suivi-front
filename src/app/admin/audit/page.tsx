"use client";

import { useState } from "react";
import { useAuditEvents } from "@/hooks/queries";

const EVENT_TYPES = [
  "LOGIN_SUCCEEDED",
  "LOGIN_FAILED",
  "LOGIN_LOCKED",
  "ACCOUNT_CREATED",
  "CONSENT_ACCEPTED",
  "CONSENT_REJECTED",
  "INVITATION_CREATED",
  "INVITATION_CONSUMED",
  "INVITATION_FAILED",
  "PATIENT_LINKED",
  "PPID_ACCESSED",
  "NRS_RECORDED",
  "ODI_RECORDED",
  "ADHERENCE_RECORDED",
  "PROGRAM_UPDATED",
  "ALERT_RULE_CHANGED",
  "ALERT_TRIGGERED",
  "REPORT_REQUESTED",
  "REPORT_GENERATED",
  "REPORT_DOWNLOADED",
  "ADMIN_CLINICIAN_CREATED",
  "ADMIN_CLINICIAN_UPDATED",
  "ACCESS_DENIED",
];

const STATUS_BADGE: Record<string, string> = {
  SUCCEEDED: "badge-ok",
  FAILED: "badge-danger",
  BLOCKED: "badge-warn",
};

export default function AuditPage() {
  const [eventTypeFilter, setEventTypeFilter] = useState("");

  const params = eventTypeFilter ? { event_type: eventTypeFilter } : {};
  const { data: events, isLoading, error } = useAuditEvents(params);

  return (
    <div>
      <h1 style={{ fontSize: "1.8rem", marginBottom: "1.5rem" }}>
        Journal d'audit
      </h1>

      {/* Filters */}
      <div
        style={{
          display: "flex",
          gap: "1rem",
          marginBottom: "1.5rem",
          flexWrap: "wrap",
        }}
      >
        <div className="field" style={{ marginBottom: 0, minWidth: 240 }}>
          <select
            value={eventTypeFilter}
            onChange={(e) => setEventTypeFilter(e.target.value)}
          >
            <option value="">— Tous les événements —</option>
            {EVENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        {eventTypeFilter && (
          <button
            className="btn btn-ghost"
            style={{ width: "auto" }}
            onClick={() => setEventTypeFilter("")}
          >
            Réinitialiser
          </button>
        )}
      </div>

      {isLoading && <div className="spinner" />}
      {error && <div className="alert alert-error">{error.message}</div>}

      {events && events.length === 0 && (
        <div className="alert alert-info">Aucun événement trouvé.</div>
      )}

      {events && events.length > 0 && (
        <div
          style={{
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-lg)",
            overflow: "hidden",
          }}
        >
          <table className="data-table">
            <thead>
              <tr>
                <th>Horodatage</th>
                <th>Événement</th>
                <th>Statut</th>
                <th>Acteur</th>
                <th>PPID cible</th>
                <th>IP</th>
                <th>Détails</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev.id}>
                  <td style={{ color: "var(--color-muted)", fontSize: ".78rem", whiteSpace: "nowrap" }}>
                    {new Date(ev.created_at).toLocaleString("fr-FR")}
                  </td>
                  <td>
                    <code
                      style={{
                        fontSize: ".75rem",
                        background: "var(--color-bg)",
                        padding: ".15rem .35rem",
                        borderRadius: "4px",
                      }}
                    >
                      {ev.event_type}
                    </code>
                  </td>
                  <td>
                    <span className={`badge ${STATUS_BADGE[ev.status] ?? "badge-neutral"}`}>
                      {ev.status}
                    </span>
                  </td>
                  <td style={{ fontSize: ".825rem" }}>
                    {ev.actor_id ? `#${ev.actor_id}` : <span style={{ color: "var(--color-muted)" }}>système</span>}
                  </td>
                  <td>
                    {ev.target_ppid ? (
                      <code
                        style={{
                          fontSize: ".75rem",
                          background: "var(--color-accent-light)",
                          color: "var(--color-accent)",
                          padding: ".1rem .3rem",
                          borderRadius: "4px",
                        }}
                      >
                        {ev.target_ppid}
                      </code>
                    ) : (
                      <span style={{ color: "var(--color-muted)", fontSize: ".8rem" }}>—</span>
                    )}
                  </td>
                  <td style={{ fontSize: ".78rem", color: "var(--color-muted)" }}>
                    {ev.ip_address ?? "—"}
                  </td>
                  <td>
                    {Object.keys(ev.metadata ?? {}).length > 0 && (
                      <details style={{ fontSize: ".75rem" }}>
                        <summary
                          style={{
                            cursor: "pointer",
                            color: "var(--color-accent)",
                          }}
                        >
                          Voir
                        </summary>
                        <pre
                          style={{
                            marginTop: ".35rem",
                            background: "var(--color-bg)",
                            padding: ".4rem",
                            borderRadius: "4px",
                            fontSize: ".7rem",
                            overflow: "auto",
                            maxWidth: 240,
                          }}
                        >
                          {JSON.stringify(ev.metadata, null, 2)}
                        </pre>
                      </details>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div
            style={{
              padding: ".75rem 1rem",
              fontSize: ".78rem",
              color: "var(--color-muted)",
              borderTop: "1px solid var(--color-border)",
            }}
          >
            Affichage limité aux 200 derniers événements (tri décroissant).
          </div>
        </div>
      )}
    </div>
  );
}
