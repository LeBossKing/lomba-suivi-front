"use client";

import { useState } from "react";
import {
  useCurrentProgram,
  useConsumeInvitation,
  useRecordNRS,
  useRecordODI,
  useRecordAdherence,
} from "@/hooks/queries";
import { useAuthStore } from "@/store/authStore";

// ─── ODI section labels (10 items per standard) ─────────────────────────────
const ODI_SECTIONS = [
  "Intensité de la douleur",
  "Soins personnels",
  "Soulever des charges",
  "Marche",
  "Position assise",
  "Position debout",
  "Sommeil",
  "Vie sexuelle",
  "Vie sociale",
  "Voyages",
];

export default function PatientDashboardPage() {
  const ppid = useAuthStore((s) => s.user?.ppid);

  const { data: program, isLoading: progLoading } = useCurrentProgram();
  const recordNRS = useRecordNRS();
  const recordODI = useRecordODI();
  const recordAdherence = useRecordAdherence();
  const consumeInvitation = useConsumeInvitation();

  // NRS state
  const [nrsValue, setNrsValue] = useState(5);
  const [nrsDone, setNrsDone] = useState(false);

  // ODI state
  const [odiAnswers, setOdiAnswers] = useState<number[]>(Array(10).fill(0));
  const [odiDone, setOdiDone] = useState(false);
  const [showOdi, setShowOdi] = useState(false);

  // Adherence state
  const [adherenceDate, setAdherenceDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [adherenceDone, setAdherenceDone] = useState(false);

  // Invitation state
  const [inviteCode, setInviteCode] = useState("");
  const [showInviteForm, setShowInviteForm] = useState(false);

  const handleNRS = () => {
    recordNRS.mutate(
      { value: nrsValue },
      { onSuccess: () => setNrsDone(true) }
    );
  };

  const handleODI = () => {
    recordODI.mutate(
      { answers: odiAnswers },
      { onSuccess: () => { setOdiDone(true); setShowOdi(false); } }
    );
  };

  const handleAdherence = () => {
    recordAdherence.mutate(
      { session_date: adherenceDate },
      { onSuccess: () => setAdherenceDone(true) }
    );
  };

  const handleInvitation = () => {
    consumeInvitation.mutate({ code: inviteCode });
  };

  const nrsColor = (v: number) =>
    v <= 3 ? "var(--color-ok)" : v <= 6 ? "var(--color-warn)" : "var(--color-danger)";

  return (
    <div>
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "1.8rem", marginBottom: ".25rem" }}>
          Mon tableau de bord
        </h1>
        {ppid && (
          <p style={{ color: "var(--color-muted)", fontSize: ".875rem" }}>
            PPID :{" "}
            <span
              style={{
                fontFamily: "monospace",
                background: "var(--color-accent-light)",
                color: "var(--color-accent)",
                padding: ".1rem .4rem",
                borderRadius: "4px",
              }}
            >
              {ppid}
            </span>
          </p>
        )}
      </div>

      <div className="grid-2" style={{ gap: "1.5rem" }}>
        {/* ── NRS Quick Entry ───────────────────────────────────────────── */}
        <div className="stat-card">
          <div className="section-title" style={{ fontSize: "1rem" }}>
            Douleur NRS (0–10)
          </div>
          {nrsDone ? (
            <div className="alert alert-success">
              Score enregistré : <strong>{nrsValue}/10</strong>
            </div>
          ) : (
            <>
              <div
                style={{
                  fontSize: "3rem",
                  fontFamily: "var(--font-display)",
                  color: nrsColor(nrsValue),
                  textAlign: "center",
                  marginBottom: ".5rem",
                }}
              >
                {nrsValue}
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={nrsValue}
                onChange={(e) => setNrsValue(Number(e.target.value))}
                className="nrs-slider"
                style={{ marginBottom: "1rem" }}
              />
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: ".75rem",
                  color: "var(--color-muted)",
                  marginBottom: "1rem",
                }}
              >
                <span>Pas de douleur</span>
                <span>Douleur max</span>
              </div>
              {recordNRS.error && (
                <div className="alert alert-error">{recordNRS.error.message}</div>
              )}
              <button
                className="btn btn-primary"
                onClick={handleNRS}
                disabled={recordNRS.isPending}
              >
                {recordNRS.isPending ? "Enregistrement…" : "Enregistrer"}
              </button>
            </>
          )}
        </div>

        {/* ── ODI Quick Entry ───────────────────────────────────────────── */}
        <div className="stat-card">
          <div className="section-title" style={{ fontSize: "1rem" }}>
            Questionnaire ODI
          </div>
          {odiDone ? (
            <div className="alert alert-success">
              ODI enregistré ✓
            </div>
          ) : showOdi ? (
            <>
              {ODI_SECTIONS.map((label, i) => (
                <div key={i} style={{ marginBottom: ".75rem" }}>
                  <div
                    style={{
                      fontSize: ".78rem",
                      color: "var(--color-muted)",
                      marginBottom: ".25rem",
                    }}
                  >
                    {i + 1}. {label}
                  </div>
                  <div style={{ display: "flex", gap: ".4rem" }}>
                    {[0, 1, 2, 3, 4, 5].map((v) => (
                      <button
                        key={v}
                        onClick={() => {
                          const next = [...odiAnswers];
                          next[i] = v;
                          setOdiAnswers(next);
                        }}
                        style={{
                          flex: 1,
                          padding: ".25rem 0",
                          border: `1.5px solid ${
                            odiAnswers[i] === v
                              ? "var(--color-accent)"
                              : "var(--color-border)"
                          }`,
                          borderRadius: "4px",
                          background:
                            odiAnswers[i] === v
                              ? "var(--color-accent-light)"
                              : "transparent",
                          color:
                            odiAnswers[i] === v
                              ? "var(--color-accent)"
                              : "var(--color-muted)",
                          cursor: "pointer",
                          fontSize: ".8rem",
                          fontWeight: 500,
                        }}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {recordODI.error && (
                <div className="alert alert-error">{recordODI.error.message}</div>
              )}
              <div style={{ display: "flex", gap: ".75rem", marginTop: ".5rem" }}>
                <button
                  className="btn btn-outline"
                  onClick={() => setShowOdi(false)}
                >
                  Annuler
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleODI}
                  disabled={recordODI.isPending}
                  style={{ flex: 1 }}
                >
                  {recordODI.isPending ? "Envoi…" : "Soumettre ODI"}
                </button>
              </div>
            </>
          ) : (
            <button
              className="btn btn-outline"
              style={{ width: "100%" }}
              onClick={() => setShowOdi(true)}
            >
              Compléter le questionnaire ODI →
            </button>
          )}
        </div>

        {/* ── Adherence Declaration ─────────────────────────────────────── */}
        <div className="stat-card">
          <div className="section-title" style={{ fontSize: "1rem" }}>
            Déclarer une séance
          </div>
          {adherenceDone ? (
            <div className="alert alert-success">Séance enregistrée ✓</div>
          ) : (
            <>
              <div className="field">
                <label>Date de la séance</label>
                <input
                  type="date"
                  value={adherenceDate}
                  max={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setAdherenceDate(e.target.value)}
                />
              </div>
              {recordAdherence.error && (
                <div className="alert alert-error">
                  {recordAdherence.error.message}
                </div>
              )}
              <button
                className="btn btn-primary"
                onClick={handleAdherence}
                disabled={recordAdherence.isPending}
              >
                {recordAdherence.isPending ? "Enregistrement…" : "Séance réalisée ✓"}
              </button>
            </>
          )}
        </div>

        {/* ── Programme prescrit ────────────────────────────────────────── */}
        <div className="stat-card">
          <div className="section-title" style={{ fontSize: "1rem" }}>
            Programme prescrit
          </div>
          {progLoading ? (
            <div className="spinner" />
          ) : program ? (
            <div>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.1rem",
                  marginBottom: ".5rem",
                }}
              >
                {program.title}
              </div>
              <div
                style={{
                  display: "flex",
                  gap: "1rem",
                  marginBottom: ".75rem",
                  flexWrap: "wrap",
                }}
              >
                <span className="badge badge-ok">
                  {program.frequency_per_week}×/semaine
                </span>
                {program.duration_minutes && (
                  <span className="badge badge-neutral">
                    {program.duration_minutes} min
                  </span>
                )}
                {program.repetitions && (
                  <span className="badge badge-neutral">
                    {program.repetitions}
                  </span>
                )}
              </div>
              {program.progression_notes && (
                <p
                  style={{
                    fontSize: ".825rem",
                    color: "var(--color-muted)",
                    lineHeight: 1.5,
                  }}
                >
                  {program.progression_notes}
                </p>
              )}
            </div>
          ) : (
            <p style={{ color: "var(--color-muted)", fontSize: ".875rem" }}>
              Aucun programme actif. Demandez à votre clinicien de vous en
              prescrire un.
            </p>
          )}
        </div>
      </div>

      {/* ── Link to Clinician ────────────────────────────────────────────── */}
      <div
        className="stat-card"
        style={{ marginTop: "1.5rem" }}
      >
        <div className="section-title" style={{ fontSize: "1rem" }}>
          Lier un clinicien
        </div>
        <p style={{ fontSize: ".875rem", color: "var(--color-muted)", marginBottom: "1rem" }}>
          Entrez le code d'invitation fourni par votre clinicien hors de la
          plateforme.
        </p>
        {!showInviteForm ? (
          <button
            className="btn btn-outline"
            onClick={() => setShowInviteForm(true)}
          >
            Entrer un code d'invitation →
          </button>
        ) : (
          <div style={{ display: "flex", gap: ".75rem", alignItems: "flex-end" }}>
            <div className="field" style={{ flex: 1, marginBottom: 0 }}>
              <label>Code d'invitation (12 lettres)</label>
              <input
                type="text"
                value={inviteCode}
                onChange={(e) =>
                  setInviteCode(e.target.value.toUpperCase().trim())
                }
                placeholder="ABCDEFGHIJKL"
                maxLength={12}
                style={{ fontFamily: "monospace", letterSpacing: ".1em" }}
              />
            </div>
            <button
              className="btn btn-primary"
              onClick={handleInvitation}
              disabled={inviteCode.length !== 12 || consumeInvitation.isPending}
              style={{ width: "auto", whiteSpace: "nowrap" }}
            >
              {consumeInvitation.isPending ? "…" : "Valider"}
            </button>
          </div>
        )}
        {consumeInvitation.error && (
          <div className="alert alert-error" style={{ marginTop: ".75rem" }}>
            {consumeInvitation.error.message}
          </div>
        )}
      </div>
    </div>
  );
}
