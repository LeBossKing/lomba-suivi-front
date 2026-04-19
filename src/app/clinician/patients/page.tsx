"use client";

import Link from "next/link";
import { useState } from "react";
import { useLinkedPatients } from "@/hooks/queries";

export default function PatientsListPage() {
  const { data: patients, isLoading, error } = useLinkedPatients();
  const [search, setSearch] = useState("");

  const filtered = patients?.filter(
    (p) =>
      p.ppid.toLowerCase().includes(search.toLowerCase()) ||
      p.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h1 style={{ fontSize: "1.8rem", marginBottom: "1.5rem" }}>Mes patients</h1>

      <div className="field" style={{ maxWidth: 320, marginBottom: "1.5rem" }}>
        <input
          type="search"
          placeholder="Rechercher par PPID ou identifiant…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading && <div className="spinner" />}
      {error && <div className="alert alert-error">{error.message}</div>}

      {filtered && filtered.length === 0 && (
        <div className="alert alert-info">
          {search ? "Aucun patient trouvé pour cette recherche." : "Aucun patient lié."}
        </div>
      )}

      {filtered && filtered.length > 0 && (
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
                <th>PPID</th>
                <th>Identifiant</th>
                <th>Lié le</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.ppid}>
                  <td>
                    <code
                      style={{
                        background: "var(--color-accent-light)",
                        color: "var(--color-accent)",
                        padding: ".15rem .4rem",
                        borderRadius: "4px",
                        fontSize: ".8rem",
                      }}
                    >
                      {p.ppid}
                    </code>
                  </td>
                  <td>{p.username}</td>
                  <td style={{ color: "var(--color-muted)", fontSize: ".825rem" }}>
                    {new Date(p.linked_at).toLocaleDateString("fr-FR")}
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: ".5rem" }}>
                      <Link
                        href={`/clinician/patients/${p.ppid}`}
                        style={{ fontSize: ".825rem", color: "var(--color-accent)" }}
                      >
                        Dossier
                      </Link>
                      <span style={{ color: "var(--color-border)" }}>|</span>
                      <Link
                        href={`/clinician/patients/${p.ppid}/alerts`}
                        style={{ fontSize: ".825rem", color: "var(--color-warn)" }}
                      >
                        Alertes
                      </Link>
                    </div>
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
