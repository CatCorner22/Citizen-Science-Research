import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { api } from "./api";
import { AccuracyBanner, CrisisResources, cardCls } from "./components";
import { Knowledge } from "./Knowledge";
import { Protocol } from "./SessionRunner";
import { Tracker } from "./Tracker";

type Tab = "home" | "protocol" | "knowledge" | "data";

const TABS: Array<{ key: Tab; label: string }> = [
  { key: "home", label: "Home" },
  { key: "protocol", label: "Protocol" },
  { key: "knowledge", label: "Knowledge Base" },
  { key: "data", label: "Data & Export" },
];

export function App() {
  const [tab, setTab] = useState<Tab>("home");
  const state = useQuery({ queryKey: ["state"], queryFn: () => api.getState({}) });

  const sessions = state.data?.sessions ?? [];
  const bDone = ["B1", "B2", "B3", "B4", "B5"].filter((c) =>
    sessions.some((s) => s.sessionCode === c),
  ).length;
  const cDone = ["C1", "C2"].filter((c) => sessions.some((s) => s.sessionCode === c)).length;

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main className="mx-auto w-full max-w-3xl px-4 pb-10 pt-4">
        <header className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--dim)]">
            Citizen-science education and tracking
          </p>
          <h1 className="font-head mt-1 text-3xl font-bold text-[var(--text)]">
            Written Exposure Therapy — the protocol, the evidence, and your data
          </h1>
          <p className="mt-2 text-sm leading-6 text-[var(--dim)]">
            Built for personal edification and citizen-scientist research from the November 2026
            evidence review of complex PTSD and WET, and from your uploaded data sheet. It teaches
            and tracks; it does not treat.
          </p>
        </header>

        <nav aria-label="Sections" className="sticky top-0 z-10 -mx-4 bg-[var(--bg)] px-4 py-2">
          <div className="flex gap-2 overflow-x-auto" role="tablist" aria-label="App sections">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                aria-label={t.label}
                className="whitespace-nowrap border px-4 py-2 text-sm font-semibold"
                style={{
                  borderRadius: "999px",
                  borderColor: tab === t.key ? "var(--accent)" : "var(--border)",
                  color: tab === t.key ? "var(--accent)" : "var(--text)",
                  background: "var(--surface)",
                }}
                onClick={() => setTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </nav>

        {state.isPending && <p className="py-8 text-sm text-[var(--dim)]">Loading your data…</p>}
        {state.isError && (
          <p className="py-8 text-sm text-[var(--warn)]">
            Your saved data could not be loaded. Reload to try again.
          </p>
        )}

        {state.data && tab === "home" && (
          <div className="space-y-5">
            <AccuracyBanner />
            <section className={cardCls} style={{ borderRadius: "var(--radius)" }} aria-label="Protocol progress">
              <h2 className="font-head text-lg font-bold text-[var(--text)]">Where you are</h2>
              <ol className="mt-3 space-y-3 text-sm leading-6 text-[var(--text)]">
                <li>
                  <strong>I. Phase A — optional preparation.</strong>{" "}
                  {state.data.participant?.phaseA
                    ? `Recorded as ${state.data.participant.phaseA}.`
                    : "Not recorded yet."}{" "}
                  <span className="text-[var(--dim)]">
                    Citizen-science adaptation — not part of original WET.
                  </span>
                </li>
                <li>
                  <strong>II. Phase B — core WET.</strong> {bDone} of 5 sessions logged (B1 to B5).
                </li>
                <li>
                  <strong>III. Phase C — optional consolidation.</strong> {cDone} of 2 sessions
                  logged (C1 to C2).{" "}
                  <span className="text-[var(--dim)]">
                    Citizen-science adaptation — not part of original WET.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                className="mt-4 bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
                style={{ borderRadius: "var(--radius)" }}
                onClick={() => setTab("protocol")}
              >
                Open the protocol flow
              </button>
            </section>

            <section className={cardCls} style={{ borderRadius: "var(--radius)" }} aria-label="How this app is framed">
              <h2 className="font-head text-lg font-bold text-[var(--text)]">How to use this honestly</h2>
              <ol className="mt-2 space-y-2 text-sm leading-6 text-[var(--text)]">
                <li>
                  <strong>I.</strong> Learn from the Knowledge Base first — including B9 and B10:
                  unguided WET has no trial support, and the manual reserves delivery to licensed,
                  WET-trained clinicians or supervised trainees.
                </li>
                <li>
                  <strong>II.</strong> Use the protocol flow alongside professional care. Bring the
                  C7 clinician questions and your ITQ scores to that conversation.
                </li>
                <li>
                  <strong>III.</strong> Track like a citizen scientist: the data sheet records
                  process only. The writing surface is ephemeral — your narrative is never saved,
                  stored, or exported.
                </li>
                <li>
                  <strong>IV.</strong> Respect the stop rule. Stopping is part of the design, and
                  the log records it as data.
                </li>
              </ol>
            </section>

            <CrisisResources />
          </div>
        )}

        {state.data && tab === "protocol" && <Protocol state={state.data} />}
        {tab === "knowledge" && (
          <div className="space-y-5">
            <AccuracyBanner compact />
            <Knowledge />
          </div>
        )}
        {state.data && tab === "data" && <Tracker state={state.data} />}
      </main>
    </div>
  );
}
