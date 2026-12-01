export function AccuracyBanner({ compact = false }: { compact?: boolean }) {
  return (
    <section
      aria-label="Critical accuracy limits"
      className="border-2 border-[var(--warn)] bg-[var(--warn-bg)] p-4"
      style={{ borderRadius: "var(--radius)" }}
    >
      <h2 className="font-head text-lg font-bold text-[var(--text)]">
        Read first — what the evidence does and does not show
      </h2>
      <ol className="mt-2 space-y-2 text-sm leading-6 text-[var(--text)]">
        <li>
          <strong>I.</strong> No study has tested WET in people diagnosed with ICD-11 CPTSD, in
          partner-violence survivors, or against a credible active or placebo-like control.
          WET for CPTSD is <strong>UNPROVEN</strong> — extrapolation only.
        </li>
        <li>
          <strong>II.</strong> Standard WET is validated for PTSD only: 5 sessions, developer-led
          trials, mostly veteran, military, or mixed samples, noninferior within a 10-point CAPS-5
          margin to CPT and PE. Noninferior does not prove equal, better, or better than nothing.
        </li>
        <li>
          <strong>III.</strong> Self-administered or unguided WET has NO trial support. The manual
          states WET is not a self-help resource and should be delivered by licensed, WET-trained
          clinicians or supervised trainees. This app is educational and citizen-science tracking
          to use alongside professional care — never a replacement for it.
        </li>
        {!compact && (
          <li>
            <strong>IV.</strong> The original protocol has NO homework and NO separate
            stabilization or consolidation phase. Phases A and C in this app are citizen-science
            adaptations, labeled as such wherever they appear.
          </li>
        )}
      </ol>
    </section>
  );
}

export function CrisisResources() {
  return (
    <section
      aria-label="Crisis and safety resources"
      className="border border-[var(--border)] bg-[var(--surface)] p-4"
      style={{ borderRadius: "var(--radius)" }}
    >
      <h2 className="font-head text-base font-bold text-[var(--text)]">If you need help now</h2>
      <ul className="mt-2 space-y-1 text-sm leading-6 text-[var(--text)]">
        <li>
          <strong>988 Suicide and Crisis Lifeline (US):</strong> call or text{" "}
          <a className="underline" href="tel:988">988</a>
        </li>
        <li>
          <strong>Crisis Text Line:</strong> text <strong>HOME</strong> to{" "}
          <a className="underline" href="sms:741741">741741</a>
        </li>
        <li>
          <strong>Veterans Crisis Line:</strong> call <a className="underline" href="tel:988">988</a>,
          then press 1
        </li>
        <li>
          <strong>Emergency:</strong> call <a className="underline" href="tel:911">911</a>
        </li>
      </ul>
      <p className="mt-2 text-sm text-[var(--dim)]">
        This is educational safety information. If a session leaves you at peak distress or highly
        dissociated, stop, use your grounding plan, and contact a licensed clinician or one of the
        lines above.
      </p>
    </section>
  );
}

export function GradeChip({ grade }: { grade: string }) {
  const strong = grade === "Strong";
  const unproven = grade === "Unproven" || grade === "Shown not to work";
  return (
    <span
      className="inline-block px-2 py-0.5 text-xs font-semibold"
      style={{
        borderRadius: "999px",
        color: strong ? "var(--accent)" : unproven ? "var(--warn)" : "var(--dim)",
        border: `1px solid ${strong ? "var(--accent)" : unproven ? "var(--warn)" : "var(--border)"}`,
      }}
    >
      Evidence: {grade}
    </span>
  );
}

export const inputCls =
  "w-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]";
export const labelCls = "block text-sm font-medium text-[var(--text)]";
export const btnPrimary =
  "bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50";
export const btnGhost =
  "border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] disabled:opacity-50";
export const cardCls = "border border-[var(--border)] bg-[var(--surface)] p-4";
