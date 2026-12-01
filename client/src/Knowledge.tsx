import { useMemo, useState } from "react";
import { CONTRADICTIONS, CPTSD_TRIALS, GLOSSARY, KB, WET_TRIALS, type Grade, type KbEntry } from "./kb";
import { GradeChip, cardCls, inputCls } from "./components";

const GRADES: Array<"All" | Grade> = ["All", "Strong", "Moderate", "Weak", "Unproven", "Shown not to work"];
const PARTS = [
  { key: "All", label: "All parts" },
  { key: "A", label: "Part A — Complex PTSD" },
  { key: "B", label: "Part B — Written Exposure Therapy" },
  { key: "C", label: "Part C — Where CPTSD and WET meet" },
] as const;

function EntryCard({ entry }: { entry: KbEntry }) {
  const [open, setOpen] = useState(false);
  return (
    <article className={cardCls} style={{ borderRadius: "var(--radius)" }}>
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${entry.id} ${entry.title}`}
        className="flex w-full items-start justify-between gap-3 text-left"
        onClick={() => setOpen((v) => !v)}
      >
        <span>
          <span className="font-head text-base font-bold text-[var(--text)]">
            {entry.id}. {entry.title}
          </span>
          <span className="mt-1 block">
            <GradeChip grade={entry.grade} />
          </span>
        </span>
        <span aria-hidden className="text-lg text-[var(--dim)]">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="mt-3 space-y-3 text-sm leading-6 text-[var(--text)]">
          <p>{entry.summary}</p>
          {entry.id === "A8" && <TrialsTable rows={CPTSD_TRIALS} kind="cptsd" />}
          {entry.id === "B4" && <TrialsTable rows={WET_TRIALS} kind="wet" />}
          <dl className="space-y-2">
            <div>
              <dt className="font-semibold text-[var(--accent)]">Established</dt>
              <dd>{entry.established}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--warn)]">Disputed</dt>
              <dd>{entry.disputed}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[var(--dim)]">Unknown</dt>
              <dd>{entry.unknown}</dd>
            </div>
          </dl>
          <p className="text-xs text-[var(--dim)]">Sources: {entry.sources}</p>
        </div>
      )}
    </article>
  );
}

function TrialsTable({
  rows,
  kind,
}: {
  rows: typeof CPTSD_TRIALS | typeof WET_TRIALS;
  kind: "cptsd" | "wet";
}) {
  return (
    <div className="space-y-3">
      {rows.map((r) => (
        <div key={r.trial} className="border border-[var(--border)] bg-[var(--surface-alt)] p-3">
          <p className="font-semibold">{r.trial}</p>
          <p className="mt-1">
            <span className="text-[var(--dim)]">Sample: </span>
            {r.sample}
          </p>
          {"design" in r && (
            <p>
              <span className="text-[var(--dim)]">Design: </span>
              {r.design}
            </p>
          )}
          <p>
            <span className="text-[var(--dim)]">Comparison: </span>
            {r.comparison}
          </p>
          <p>
            <span className="text-[var(--dim)]">Result: </span>
            {r.result}
          </p>
          <p>
            <span className="text-[var(--dim)]">Dropout: </span>
            {r.dropout}
          </p>
        </div>
      ))}
      <p className="text-xs text-[var(--dim)]">
        {kind === "wet"
          ? "Headline dropout: Sloan 2018 — 6% (WET) vs 39% (CPT); Sloan 2022 — 24% vs 45% (CPT); Sloan 2023 — 12.5% vs 35.6% (PE)."
          : "Master CPTSD-relevant trial table from the evidence review."}
      </p>
    </div>
  );
}

export function Knowledge() {
  const [query, setQuery] = useState("");
  const [part, setPart] = useState<(typeof PARTS)[number]["key"]>("All");
  const [grade, setGrade] = useState<(typeof GRADES)[number]>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return KB.filter((e) => {
      if (part !== "All" && e.part !== part) return false;
      if (grade !== "All" && e.grade !== grade) return false;
      if (!q) return true;
      return [e.id, e.title, e.summary, e.established, e.disputed, e.unknown, e.sources]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [query, part, grade]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-head text-2xl font-bold text-[var(--text)]">Knowledge Base</h2>
        <p className="mt-1 text-sm leading-6 text-[var(--dim)]">
          Built from <em>Complex PTSD and Written Exposure Therapy: Evidence Review Through
          November 2026</em>. Every entry carries its summary, what is Established, Disputed, and
          Unknown, an evidence grade, and its named sources. Grades: Strong means several
          independent randomized trials agree; Moderate means randomized evidence with limits;
          Weak means small or uncontrolled studies; Unproven means no adequate test.
        </p>
      </div>

      <div className="space-y-2">
        <label className="block">
          <span className="sr-only">Search the knowledge base</span>
          <input
            aria-label="Search the knowledge base"
            className={inputCls}
            style={{ borderRadius: "var(--radius)" }}
            placeholder="Search entries, sources, topics…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by part">
          {PARTS.map((p) => (
            <button
              key={p.key}
              type="button"
              aria-pressed={part === p.key}
              className="border px-3 py-2 text-sm"
              style={{
                borderRadius: "999px",
                borderColor: part === p.key ? "var(--accent)" : "var(--border)",
                color: part === p.key ? "var(--accent)" : "var(--text)",
                background: "var(--surface)",
              }}
              onClick={() => setPart(p.key)}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by evidence grade">
          {GRADES.map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={grade === g}
              className="border px-3 py-2 text-sm"
              style={{
                borderRadius: "999px",
                borderColor: grade === g ? "var(--accent)" : "var(--border)",
                color: grade === g ? "var(--accent)" : "var(--text)",
                background: "var(--surface)",
              }}
              onClick={() => setGrade(g)}
            >
              {g === "All" ? "All grades" : g}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-[var(--dim)]" role="status">
        {filtered.length} of {KB.length} entries shown. Tap an entry to expand it.
      </p>
      <div className="space-y-3">
        {filtered.map((e) => (
          <EntryCard key={e.id} entry={e} />
        ))}
        {filtered.length === 0 && (
          <p className="text-sm text-[var(--dim)]">No entries match that search and filter set.</p>
        )}
      </div>

      <section className={cardCls} style={{ borderRadius: "var(--radius)" }} aria-label="Contradictions">
        <h3 className="font-head text-lg font-bold text-[var(--text)]">
          Points where good sources contradict each other
        </h3>
        <ol className="mt-2 space-y-3 text-sm leading-6 text-[var(--text)]">
          {CONTRADICTIONS.map((c, i) => (
            <li key={c.topic}>
              <strong>{["I", "II", "III", "IV"][i]}. {c.topic}.</strong> {c.detail}
            </li>
          ))}
        </ol>
      </section>

      <section className={cardCls} style={{ borderRadius: "var(--radius)" }} aria-label="Glossary">
        <h3 className="font-head text-lg font-bold text-[var(--text)]">Glossary</h3>
        <dl className="mt-2 space-y-3 text-sm leading-6 text-[var(--text)]">
          {GLOSSARY.map((g) => (
            <div key={g.term}>
              <dt className="font-semibold">{g.term}</dt>
              <dd>{g.def}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
