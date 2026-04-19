"use client";

import { useState } from "react";
import {
  useClinicians,
  useCreateClinician,
  useUpdateClinician,
} from "@/hooks/queries";

export default function CliniciansPage() {
  const { data: clinicians, isLoading, error } = useClinicians();
  const create = useCreateClinician();
  const update = useUpdateClinician();

  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ username: "", password: "" });
  const [createError, setCreateError] = useState("");

  // Reset-password state per clinician
  const [resettingId, setResettingId] = useState<number | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const handleCreate = () => {
    setCreateError("");
    if (form.password.length < 12) {
      setCreateError("Mot de passe : 12 caractères minimum.");
      return;
    }
    create.mutate(form, {
      onSuccess: () => {
        setShowCreate(false);
        setForm({ username: "", password: "" });
      },
      onError: (e) => setCreateError(e.message),
    });
  };

  const handleToggleActive = (id: number, currentActive: boolean) => {
    update.mutate({ userId: id, payload: { is_active: !currentActive } });
  };

  const handleResetPassword = (id: number) => {
    if (newPassword.length < 12) return;
    update.mutate(
      { userId: id, payload: { is_active: true, password: newPassword } },
      {
        onSuccess: () => {
          setResettingId(null);
          setNewPassword("");
        },
      }
    );
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
        }}
      >
        <h1 style={{ fontSize: "1.8rem" }}>Comptes cliniciens</h1>
        <button
          className="btn btn-primary"
          style={{ width: "auto" }}
          onClick={() => setShowCreate(!showCreate)}
        >
          {showCreate ? "Annuler" : "+ Nouveau clinicien"}
        </button>
      </div>

      {/* Create form */}
      {showCreate && (
        <div
          className="card"
          style={{
            maxWidth: 480,
            marginBottom: "2rem",
            border: "1px solid var(--color-accent)",
          }}
        >
          <h2 style={{ fontSize: "1.1rem", marginBottom: "1.25rem" }}>
            Créer un compte clinicien
          </h2>
          {createError && (
            <div className="alert alert-error">{createError}</div>
          )}
          <div className="field">
            <label>Identifiant</label>
            <input
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="Nom d'utilisateur clinicien"
            />
          </div>
          <div className="field">
            <label>Mot de passe initial</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="12 caractères minimum"
            />
          </div>
          <button
            className="btn btn-primary"
            onClick={handleCreate}
            disabled={create.isPending}
          >
            {create.isPending ? "Création…" : "Créer le compte"}
          </button>
        </div>
      )}

      {isLoading && <div className="spinner" />}
      {error && <div className="alert alert-error">{error.message}</div>}

      {clinicians && (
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
                <th>ID</th>
                <th>Identifiant</th>
                <th>Statut</th>
                <th>Créé le</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {clinicians.map((c) => (
                <>
                  <tr key={c.id}>
                    <td style={{ color: "var(--color-muted)", fontSize: ".8rem" }}>
                      #{c.id}
                    </td>
                    <td style={{ fontWeight: 500 }}>{c.username}</td>
                    <td>
                      <span
                        className={`badge ${
                          c.is_active ? "badge-ok" : "badge-neutral"
                        }`}
                      >
                        {c.is_active ? "Actif" : "Désactivé"}
                      </span>
                    </td>
                    <td style={{ color: "var(--color-muted)", fontSize: ".825rem" }}>
                      {new Date(c.date_joined).toLocaleDateString("fr-FR")}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: ".5rem" }}>
                        <button
                          className={`btn ${c.is_active ? "btn-outline" : "btn-primary"}`}
                          style={{
                            width: "auto",
                            padding: ".35rem .75rem",
                            fontSize: ".78rem",
                            ...(c.is_active
                              ? {
                                  borderColor: "var(--color-danger)",
                                  color: "var(--color-danger)",
                                }
                              : {}),
                          }}
                          onClick={() => handleToggleActive(c.id, c.is_active)}
                          disabled={update.isPending}
                        >
                          {c.is_active ? "Désactiver" : "Réactiver"}
                        </button>
                        <button
                          className="btn btn-ghost"
                          style={{
                            width: "auto",
                            padding: ".35rem .75rem",
                            fontSize: ".78rem",
                          }}
                          onClick={() =>
                            setResettingId(resettingId === c.id ? null : c.id)
                          }
                        >
                          Réinitialiser MdP
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Inline password reset row */}
                  {resettingId === c.id && (
                    <tr key={`${c.id}-reset`}>
                      <td colSpan={5} style={{ background: "var(--color-bg)" }}>
                        <div
                          style={{
                            display: "flex",
                            gap: ".5rem",
                            alignItems: "center",
                            padding: ".25rem 0",
                          }}
                        >
                          <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Nouveau mot de passe (12 car. min)"
                            style={{ flex: 1, maxWidth: 320 }}
                            className="field input"
                          />
                          <button
                            className="btn btn-primary"
                            style={{ width: "auto" }}
                            onClick={() => handleResetPassword(c.id)}
                            disabled={
                              newPassword.length < 12 || update.isPending
                            }
                          >
                            Confirmer
                          </button>
                          <button
                            className="btn btn-ghost"
                            style={{ width: "auto" }}
                            onClick={() => {
                              setResettingId(null);
                              setNewPassword("");
                            }}
                          >
                            Annuler
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
