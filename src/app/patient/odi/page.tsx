"use client";

import { useState } from "react";
import { useRecordODI } from "@/hooks/queries";

// Standard ODI sections with 6 options each (0–5)
const ODI_SECTIONS = [
  {
    title: "Section 1 — Intensité de la douleur",
    options: [
      "Je n'ai aucune douleur en ce moment",
      "La douleur est très légère en ce moment",
      "La douleur est modérée en ce moment",
      "La douleur est plutôt sévère en ce moment",
      "La douleur est très sévère en ce moment",
      "La douleur est la pire qu'on puisse imaginer en ce moment",
    ],
  },
  {
    title: "Section 2 — Soins personnels",
    options: [
      "Je me lave et m'habille normalement sans douleur supplémentaire",
      "Je me lave et m'habille normalement mais cela provoque une douleur supplémentaire",
      "Me laver et m'habiller est douloureux et je suis lent(e) et soigneux(se)",
      "Normalement j'ai besoin d'aide mais je me débrouille la plupart du temps seul(e)",
      "J'ai besoin d'aide chaque jour pour la plupart des aspects des soins personnels",
      "Je ne m'habille pas, je me lave avec difficulté et reste au lit",
    ],
  },
  {
    title: "Section 3 — Soulever des charges",
    options: [
      "Je peux soulever de lourdes charges sans douleur supplémentaire",
      "Je peux soulever de lourdes charges mais cela provoque une douleur supplémentaire",
      "La douleur m'empêche de soulever de lourdes charges depuis le sol, mais je peux me débrouiller si elles sont posées à un endroit pratique",
      "La douleur m'empêche de soulever de lourdes charges mais je peux soulever des charges légères à modérées si elles sont posées à un endroit pratique",
      "Je ne peux soulever que des charges très légères",
      "Je ne peux rien soulever du tout",
    ],
  },
  {
    title: "Section 4 — Marche",
    options: [
      "La douleur ne m'empêche pas de marcher quelle que soit la distance",
      "La douleur m'empêche de marcher plus d'un ou deux kilomètres",
      "La douleur m'empêche de marcher plus d'un kilomètre",
      "La douleur m'empêche de marcher plus de 500 mètres",
      "Je ne peux marcher qu'en utilisant une canne ou des béquilles",
      "Je suis au lit la plupart du temps et dois ramper pour atteindre les toilettes",
    ],
  },
  {
    title: "Section 5 — Position assise",
    options: [
      "Je peux m'asseoir sur n'importe quelle chaise aussi longtemps que je le veux",
      "Je peux m'asseoir sur ma chaise préférée aussi longtemps que je le veux",
      "La douleur m'empêche de rester assis(e) plus d'une heure",
      "La douleur m'empêche de rester assis(e) plus de 30 minutes",
      "La douleur m'empêche de rester assis(e) plus de 10 minutes",
      "La douleur m'empêche de m'asseoir",
    ],
  },
  {
    title: "Section 6 — Position debout",
    options: [
      "Je peux me tenir debout aussi longtemps que je le veux sans douleur supplémentaire",
      "Je peux me tenir debout aussi longtemps que je le veux mais cela provoque une douleur supplémentaire",
      "La douleur m'empêche de rester debout plus d'une heure",
      "La douleur m'empêche de rester debout plus de 30 minutes",
      "La douleur m'empêche de rester debout plus de 10 minutes",
      "La douleur m'empêche de rester debout",
    ],
  },
  {
    title: "Section 7 — Sommeil",
    options: [
      "Mon sommeil n'est jamais perturbé par la douleur",
      "Mon sommeil est occasionnellement perturbé par la douleur",
      "En raison de la douleur je dors moins de 6 heures",
      "En raison de la douleur je dors moins de 4 heures",
      "En raison de la douleur je dors moins de 2 heures",
      "La douleur m'empêche de dormir",
    ],
  },
  {
    title: "Section 8 — Vie sexuelle",
    options: [
      "Ma vie sexuelle est normale et ne provoque aucune douleur supplémentaire",
      "Ma vie sexuelle est normale mais provoque des douleurs supplémentaires",
      "Ma vie sexuelle est presque normale mais est très douloureuse",
      "Ma vie sexuelle est sévèrement limitée par la douleur",
      "Ma vie sexuelle est pratiquement absente en raison de la douleur",
      "La douleur empêche toute vie sexuelle",
    ],
  },
  {
    title: "Section 9 — Vie sociale",
    options: [
      "Ma vie sociale est normale et ne provoque aucune douleur supplémentaire",
      "Ma vie sociale est normale mais augmente le niveau de douleur",
      "La douleur n'a pas d'effet significatif sur ma vie sociale à l'exception de la limitation de mes activités les plus énergiques telles que la danse, etc.",
      "La douleur a réduit ma vie sociale et je ne sors pas aussi souvent",
      "La douleur a réduit ma vie sociale à ma maison",
      "Je n'ai pas de vie sociale en raison de la douleur",
    ],
  },
  {
    title: "Section 10 — Voyages",
    options: [
      "Je peux voyager n'importe où sans douleur supplémentaire",
      "Je peux voyager n'importe où mais cela provoque une douleur supplémentaire",
      "La douleur est sévère mais je peux faire des voyages de plus de 2 heures",
      "La douleur me restreint à des voyages de moins d'une heure",
      "La douleur me restreint à des trajets courts nécessaires de moins de 30 minutes",
      "La douleur m'empêche de voyager, sauf pour me faire soigner",
    ],
  },
];

export default function ODIPage() {
  const recordODI = useRecordODI();
  const [answers, setAnswers] = useState<number[]>(Array(10).fill(0));
  const [submitted, setSubmitted] = useState<number | null>(null);
  const [currentSection, setCurrentSection] = useState(0);

  const rawScore = answers.reduce((a, b) => a + b, 0);
  const pct = ((rawScore / 50) * 100).toFixed(1);

  const handleSubmit = () => {
    recordODI.mutate(
      { answers },
      { onSuccess: (data) => setSubmitted(parseFloat(data.total_score)) }
    );
  };

  if (submitted !== null) {
    const level =
      submitted < 21
        ? { label: "Incapacité minimale", cls: "badge-ok", color: "var(--color-ok)" }
        : submitted < 41
        ? { label: "Incapacité modérée", cls: "badge-warn", color: "var(--color-warn)" }
        : submitted < 61
        ? { label: "Incapacité sévère", cls: "badge-danger", color: "var(--color-danger)" }
        : { label: "Très sévère / alitement", cls: "badge-danger", color: "var(--color-danger)" };

    return (
      <div style={{ maxWidth: 520 }}>
        <div className="stat-card" style={{ textAlign: "center" }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: "4rem", color: level.color }}>
            {submitted.toFixed(1)}%
          </div>
          <span className={`badge ${level.cls}`} style={{ fontSize: ".9rem", padding: ".35rem .8rem" }}>
            {level.label}
          </span>
          <div className="alert alert-success" style={{ marginTop: "1.5rem" }}>
            ODI enregistré avec succès ✓
          </div>
          <button
            className="btn btn-outline"
            style={{ marginTop: "1rem" }}
            onClick={() => {
              setSubmitted(null);
              setAnswers(Array(10).fill(0));
              setCurrentSection(0);
            }}
          >
            Nouveau questionnaire
          </button>
        </div>
      </div>
    );
  }

  const section = ODI_SECTIONS[currentSection];
  const isLast = currentSection === 9;
  const isFirst = currentSection === 0;

  return (
    <div style={{ maxWidth: 620 }}>
      <h1 style={{ fontSize: "1.8rem", marginBottom: ".25rem" }}>
        Questionnaire ODI
      </h1>
      <p style={{ color: "var(--color-muted)", marginBottom: "1.5rem", fontSize: ".875rem" }}>
        Oswestry Disability Index — 10 sections, 1 question chacune
      </p>

      {/* Progress bar */}
      <div
        style={{
          background: "var(--color-border)",
          borderRadius: "99px",
          height: 6,
          marginBottom: "1.5rem",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            background: "var(--color-accent)",
            width: `${((currentSection + 1) / 10) * 100}%`,
            transition: "width .3s ease",
            borderRadius: "99px",
          }}
        />
      </div>

      <div
        style={{
          fontSize: ".78rem",
          color: "var(--color-muted)",
          marginBottom: "1.25rem",
          textAlign: "right",
        }}
      >
        Section {currentSection + 1} / 10
      </div>

      {/* Section card */}
      <div className="stat-card" style={{ marginBottom: "1.5rem" }}>
        <div
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "1rem",
            marginBottom: "1.25rem",
            color: "var(--color-heading)",
          }}
        >
          {section.title}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: ".5rem" }}>
          {section.options.map((opt, i) => (
            <label
              key={i}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: ".75rem",
                padding: ".75rem",
                borderRadius: "var(--radius)",
                border: `1.5px solid ${
                  answers[currentSection] === i
                    ? "var(--color-accent)"
                    : "var(--color-border)"
                }`,
                background:
                  answers[currentSection] === i
                    ? "var(--color-accent-light)"
                    : "transparent",
                cursor: "pointer",
                transition: "all .15s",
              }}
            >
              <input
                type="radio"
                name={`section-${currentSection}`}
                value={i}
                checked={answers[currentSection] === i}
                onChange={() => {
                  const next = [...answers];
                  next[currentSection] = i;
                  setAnswers(next);
                }}
                style={{ marginTop: ".15rem", accentColor: "var(--color-accent)" }}
              />
              <span style={{ fontSize: ".875rem", lineHeight: 1.5 }}>
                <span
                  style={{
                    fontWeight: 600,
                    color:
                      answers[currentSection] === i
                        ? "var(--color-accent)"
                        : "var(--color-muted)",
                    marginRight: ".4rem",
                  }}
                >
                  {i} —
                </span>
                {opt}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "1rem",
        }}
      >
        <button
          className="btn btn-ghost"
          style={{ width: "auto" }}
          onClick={() => setCurrentSection((s) => s - 1)}
          disabled={isFirst}
        >
          ← Précédent
        </button>

        {/* Running score */}
        <div style={{ textAlign: "center", fontSize: ".8rem", color: "var(--color-muted)" }}>
          Score provisoire :{" "}
          <strong style={{ color: "var(--color-body)" }}>{pct}%</strong>
        </div>

        {isLast ? (
          <button
            className="btn btn-primary"
            style={{ width: "auto" }}
            onClick={handleSubmit}
            disabled={recordODI.isPending}
          >
            {recordODI.isPending ? "Envoi…" : "Soumettre l'ODI"}
          </button>
        ) : (
          <button
            className="btn btn-primary"
            style={{ width: "auto" }}
            onClick={() => setCurrentSection((s) => s + 1)}
          >
            Suivant →
          </button>
        )}
      </div>

      {recordODI.error && (
        <div className="alert alert-error" style={{ marginTop: "1rem" }}>
          {recordODI.error.message}
        </div>
      )}
    </div>
  );
}
