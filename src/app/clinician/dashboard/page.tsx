"use client";

import Link from "next/link";
import { useLinkedPatients } from "@/hooks/queries";

export default function ClinicianDashboardPage() {
  const { data: patients, isLoading, error } = useLinkedPatients();

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "2rem",
        }}
      >
        <div>
          <h1 style={{ fontSize: "1.8rem", marginBottom: ".25rem" }}>
            Tableau de bord clinicien
          </h1>
          <p style={{ color: "var(--color-muted)", fontSize: ".875rem" }}>
            {patients ? `${patients.length} patient(s) lié(s)` : ""}
          </p>
        </div>
        <Link href="/clinician/invitations" className="btn btn-primary" style={{ width: "auto" }}>
          + Inviter un patient
        </Link>
      </div>

      {isLoading && <div className="spinner" />}
      {error && <div className="alert alert-error">{error.message}</div>}

      {patients && patients.length === 0 && (
        <div
          style={{
            textAlign: "center",
            padding: "3rem",
            background: "var(--color-surface)",
            borderRadius: "var(--radius-lg)",
            border: "1px dashed var(--color-border)",
          }}
        >
          <p style={{ color: "var(--color-muted)", marginBottom: "1rem" }}>
            Aucun patient lié pour le moment.
          </p>
          <Link href="/clinician/invitations" className="btn btn-outline" style={{ width: "auto" }}>
            Générer un code d'invitation →
          </Link>
        </div>
      )}

      {patients && patients.length > 0 && (
        <div
          style={{
            background: "var(--color-surface)",
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--color-border)",
            overflow: "hidden",
          }}
        >
          <table className="data-table">
            <thead>
              <tr>
                <th>PPID</th>
                <th>Identifiant</th>
                <th>Lié le</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p.ppid}>
                  <td>
                    <span
                      style={{
                        fontFamily: "monospace",
                        fontSize: ".8rem",
                        background: "var(--color-accent-light)",
                        color: "var(--color-accent)",
                        padding: ".15rem .4rem",
                        borderRadius: "4px",
                      }}
                    >
                      {p.ppid}
                    </span>
                  </td>
                  <td style={{ color: "var(--color-body)" }}>
                    {p.username}
                  </td>
                  <td style={{ color: "var(--color-muted)", fontSize: ".825rem" }}>
                    {new Date(p.linked_at).toLocaleDateString("fr-FR")}
                  </td>
                  <td>
                    <Link
                      href={`/clinician/patients/${p.ppid}`}
                      style={{
                        fontSize: ".8rem",
                        color: "var(--color-accent)",
                      }}
                    >
                      Voir le dossier →
                    </Link>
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
