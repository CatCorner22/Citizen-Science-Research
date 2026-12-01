import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { AccuracyBanner, CrisisResources, btnGhost, btnPrimary, cardCls, inputCls, labelCls } from "./components";

const FIELDS = actionFields<typeof Actions>();

type State = ApiResponse<typeof api, "getState">;
type Participant = NonNullable<State["participant"]>;

export const SESSION_META: Record<
  string,
  { phase: string; minutes: number; instruction: string; focus: string }
> = {
  B1: {
    phase: "Phase B — Core WET",
    minutes: 60,
    focus: "The event — detailed account, plus thoughts and feelings during and right after it.",
    instruction:
      "Write a detailed account of the event you have chosen. Include what happened, and the thoughts and feelings you had during the event and right after it. Write continuously for the full 30 minutes. If you run out, return to the most distressing part and write it again in more detail. Do not stop to edit.",
  },
  B2: {
    phase: "Phase B — Core WET",
    minutes: 40,
    focus: "The event — detailed account, plus thoughts and feelings during and right after it.",
    instruction:
      "Write again about the same event in detail. Include the thoughts and feelings you had during the event and right after it, including any part you did not reach last time. Write continuously for the full 30 minutes.",
  },
  B3: {
    phase: "Phase B — Core WET",
    minutes: 40,
    focus: "How the event has affected your life.",
    instruction:
      "Write about how the event has affected your life — how it has changed how you see yourself, other people, and the world, and how it shows up in your daily life now. Write continuously for the full 30 minutes.",
  },
  B4: {
    phase: "Phase B — Core WET",
    minutes: 40,
    focus: "How the event has affected your life.",
    instruction:
      "Write again about how the event has affected your life. Go to the effects that matter most and that you have written least about so far. Write continuously for the full 30 minutes.",
  },
  B5: {
    phase: "Phase B — Core WET",
    minutes: 40,
    focus: "What you have learned, and how it will carry forward.",
    instruction:
      "Write about what you have learned through this work and how it will carry forward — how you understand the event and its effects now, and what you take with you from here. Write continuously for the full 30 minutes.",
  },
  C1: {
    phase: "Phase C — Optional consolidation (adaptation)",
    minutes: 40,
    focus: "Review: ITQ change and what the numbers show.",
    instruction:
      "Citizen-science adaptation — not part of original WET. Retake the ITQ in the Data section, compare Week 0 with today, and use the process notes to record (without narrative) what changed, what did not, and whether a step-up option belongs in your next clinician conversation.",
  },
  C2: {
    phase: "Phase C — Optional consolidation (adaptation)",
    minutes: 40,
    focus: "Review: step-up decision if response is partial or absent.",
    instruction:
      "Citizen-science adaptation — not part of original WET. If response is partial, the review supports discussing added sessions or a switch to CPT, PE, or EMDR with your clinician. If there is no response, it supports reassessment and a CPTSD-adapted approach such as STAIR plus exposure or DBT-PTSD. Record the decision as process notes only.",
  },
};

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function Runner({ code, participant }: { code: string; participant: Participant | null }) {
  const meta = SESSION_META[code] ?? SESSION_META.B1!;
  const queryClient = useQueryClient();
  const [step, setStep] = useState<"ready" | "writing" | "post" | "done">("ready");
  const [checks, setChecks] = useState({ safe: false, plan: false, time: false });
  const [pre, setPre] = useState("");
  const [post, setPost] = useState("");
  const [des, setDes] = useState("");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [text, setText] = useState("");
  const [remaining, setRemaining] = useState(30 * 60);
  const [running, setRunning] = useState(false);
  const [stopRule, setStopRule] = useState(false);
  const [safetyAck, setSafetyAck] = useState(false);
  const elapsedRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      elapsedRef.current += 1;
      setRemaining((r) => {
        if (r <= 1) {
          setRunning(false);
          setStep("post");
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running]);

  // Discard narrative whenever the writing step is left.
  useEffect(() => {
    if (step !== "writing") setText("");
  }, [step]);

  const save = useMutation({
    mutationFn: async () =>
      await api.saveSession({
        sessionCode: code as "B1",
        date,
        minWritten: Math.max(1, Math.round(elapsedRef.current / 60)),
        distressPre: pre === "" ? null : Number(pre),
        distressPost: post === "" ? null : Number(post),
        stopRule,
        desPost: des === "" ? null : Number(des),
        notesProcessOnly: notes,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["state"] });
      setStep("done");
    },
    onError: () => undefined,
  });

  const postNum = post === "" ? null : Number(post);
  const desNum = des === "" ? null : Number(des);
  const gated = (postNum != null && postNum >= 10) || (desNum != null && desNum >= 70);
  const readyOk = checks.safe && checks.plan && checks.time && pre !== "";

  return (
    <div className="space-y-4">
      <p className="text-sm text-[var(--dim)]">
        {meta.phase} · about {meta.minutes} minutes total · writing block: 30 minutes · focus:{" "}
        {meta.focus}
      </p>

      {step === "ready" && (
        <div className="space-y-4">
          <fieldset className="space-y-2">
            <legend className="font-head text-base font-bold text-[var(--text)]">
              Pre-session readiness check
            </legend>
            {(
              [
                ["safe", "I am in a private, reasonably safe place for the next hour."],
                ["plan", "My stop rule and grounding plan are within reach (see Phase A)."],
                ["time", "I can stop at any point. Stopping is data, not failure — it is logged as a stop-rule use."],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex min-h-11 items-center gap-3 text-sm text-[var(--text)]">
                <input
                  type="checkbox"
                  className="h-5 w-5"
                  checked={checks[key]}
                  onChange={(e) => setChecks((c) => ({ ...c, [key]: e.target.checked }))}
                />
                {label}
              </label>
            ))}
          </fieldset>
          <div>
            <label className={labelCls} htmlFor={`pre-${code}`}>Distress before writing, 0 to 10</label>
            <input
              id={`pre-${code}`}
              aria-label="Distress before writing, 0 to 10"
              type="number" step={1} {...FIELDS.saveSession.distressPre}
              className={inputCls} style={{ borderRadius: "var(--radius)" }}
              value={pre} onChange={(e) => setPre(e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor={`date-${code}`}>Session date</label>
            <input
              id={`date-${code}`}
              aria-label="Session date"
              type="date"
              className={inputCls} style={{ borderRadius: "var(--radius)" }}
              value={date} onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="border border-[var(--border)] bg-[var(--surface-alt)] p-3 text-sm leading-6 text-[var(--text)]">
            <p className="font-semibold">Writing instruction for {code}</p>
            <p className="mt-1">{meta.instruction}</p>
          </div>
          <button
            type="button"
            className={btnPrimary}
            style={{ borderRadius: "var(--radius)" }}
            disabled={!readyOk}
            onClick={() => {
              elapsedRef.current = 0;
              setRemaining(30 * 60);
              setStopRule(false);
              setStep("writing");
              setRunning(true);
            }}
          >
            Start 30-minute writing timer
          </button>
          {!readyOk && (
            <p className="text-sm text-[var(--dim)]">
              Complete all 3 readiness checks and enter pre-writing distress to start.
            </p>
          )}
        </div>
      )}

      {step === "writing" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="font-head text-4xl font-bold text-[var(--text)]" role="timer" aria-label="Time remaining">
              {fmt(remaining)}
            </p>
            <p className="text-sm text-[var(--dim)]">{running ? "Writing — keep going" : "Paused"}</p>
          </div>
          <p className="text-sm leading-6 text-[var(--text)]">{meta.instruction}</p>
          <label className="block">
            <span className="sr-only">Writing space — never saved</span>
            <textarea
              aria-label="Writing space, never saved"
              className={`${inputCls} min-h-64 leading-7`}
              style={{ borderRadius: "var(--radius)" }}
              placeholder="Write here. This text is never saved, stored, or exported — it is discarded when the session ends."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </label>
          <p className="text-xs text-[var(--dim)]">
            Ephemeral by design, exactly as the data sheet requires: do not record narrative
            content. Only the process metrics on the next screen are saved.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnGhost} style={{ borderRadius: "var(--radius)" }}
              onClick={() => setRunning((r) => !r)}>
              {running ? "Pause timer" : "Resume timer"}
            </button>
            <button type="button" className={btnGhost} style={{ borderRadius: "var(--radius)" }}
              onClick={() => { setRunning(false); setStep("post"); }}>
              Finish writing early
            </button>
            <button
              type="button"
              aria-label="Stop session and use stop rule"
              className="border border-[var(--warn)] px-4 py-2 text-sm font-semibold text-[var(--warn)]"
              style={{ borderRadius: "var(--radius)" }}
              onClick={() => { setStopRule(true); setRunning(false); setStep("post"); }}
            >
              Stop — use my stop rule
            </button>
          </div>
          <Grounding />
        </div>
      )}

      {step === "post" && (
        <div className="space-y-4">
          <h3 className="font-head text-base font-bold text-[var(--text)]">
            Brief check-in — about the writing experience, not the event
          </h3>
          {stopRule && (
            <p className="border border-[var(--warn)] bg-[var(--warn-bg)] p-3 text-sm text-[var(--text)]">
              Stop rule used. That is the plan working. This session will be logged with
              stop_rule = Y. Settle first; log when ready.
            </p>
          )}
          <Grounding />
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor={`post-${code}`}>Distress after writing, 0 to 10</label>
              <input id={`post-${code}`} aria-label="Distress after writing, 0 to 10"
                type="number" step={1} {...FIELDS.saveSession.distressPost}
                className={inputCls} style={{ borderRadius: "var(--radius)" }}
                value={post} onChange={(e) => setPost(e.target.value)} />
            </div>
            <div>
              <label className={labelCls} htmlFor={`des-${code}`}>DES post score (optional, 0 to 100)</label>
              <input id={`des-${code}`} aria-label="DES post score, optional"
                type="number" step={1} {...FIELDS.saveSession.desPost}
                className={inputCls} style={{ borderRadius: "var(--radius)" }}
                value={des} onChange={(e) => setDes(e.target.value)} />
            </div>
          </div>
          <div>
            <label className={labelCls} htmlFor={`notes-${code}`}>
              Process notes only — no narrative (500 characters at most)
            </label>
            <textarea id={`notes-${code}`} aria-label="Process notes only, no narrative"
              className={inputCls} style={{ borderRadius: "var(--radius)" }} {...FIELDS.saveSession.notesProcessOnly}
              rows={3} value={notes} onChange={(e) => setNotes(e.target.value)}
              placeholder="Example: stopped at 18 minutes, used grounding, writing felt rushed." />
          </div>
          {gated && (
            <div className="space-y-3 border-2 border-[var(--warn)] bg-[var(--warn-bg)] p-4" style={{ borderRadius: "var(--radius)" }}>
              <p className="text-sm font-semibold text-[var(--text)]">
                Post-session settling check — do not advance yet
              </p>
              <p className="text-sm leading-6 text-[var(--text)]">
                Your post-writing distress is at the ceiling or dissociation is high. Review your
                safety plan before this session can be saved as complete.
              </p>
              {participant?.safetyPlan ? (
                <p className="whitespace-pre-wrap text-sm leading-6 text-[var(--text)]">
                  <strong>Your safety plan:</strong> {participant.safetyPlan}
                </p>
              ) : (
                <p className="text-sm text-[var(--text)]">
                  No safety plan is saved yet. Write one in Phase A before continuing this work,
                  and consider pausing the protocol until you have clinician support.
                </p>
              )}
              <CrisisResources />
              <label className="flex min-h-11 items-center gap-3 text-sm text-[var(--text)]">
                <input type="checkbox" className="h-5 w-5" checked={safetyAck}
                  onChange={(e) => setSafetyAck(e.target.checked)} />
                I have reviewed my safety plan and I am settled enough to log this session.
              </label>
            </div>
          )}
          <button type="button" className={btnPrimary} style={{ borderRadius: "var(--radius)" }}
            disabled={post === "" || (gated && !safetyAck) || save.isPending}
            onClick={() => save.mutate()}>
            {save.isPending ? "Saving…" : `Save session ${code} log`}
          </button>
          {save.isError && (
            <p className="text-sm text-[var(--warn)]">Save failed: {String(save.error?.message ?? "try again")}</p>
          )}
        </div>
      )}

      {step === "done" && (
        <div className="space-y-3">
          <p className="text-sm leading-6 text-[var(--text)]">
            Session {code} logged. The writing itself was discarded and exists nowhere in this
            app. Between sessions the original protocol assigns no homework — you are only asked
            not to avoid trauma-related thoughts and feelings that come up on their own.
          </p>
          <button type="button" className={btnGhost} style={{ borderRadius: "var(--radius)" }}
            onClick={() => { setStep("ready"); setPre(""); setPost(""); setDes(""); setNotes(""); setSafetyAck(false); }}>
            Run {code} again
          </button>
        </div>
      )}
    </div>
  );
}

function Grounding() {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button type="button" className={btnGhost} style={{ borderRadius: "var(--radius)" }}
        aria-expanded={false} onClick={() => setOpen(true)}>
        Open grounding exercise (5-4-3-2-1)
      </button>
    );
  }
  const steps = [
    "Name 5 things you can see in the room, slowly.",
    "Name 4 things you can touch or feel — the chair, your feet on the floor.",
    "Name 3 things you can hear.",
    "Name 2 things you can smell, or 2 smells you like.",
    "Name 1 slow breath out, longer than the breath in. You are here, in the present, and the writing is over or paused.",
  ];
  return (
    <div className="border border-[var(--border)] bg-[var(--surface-alt)] p-3">
      <p className="font-semibold text-sm text-[var(--text)]">Grounding — 5-4-3-2-1</p>
      <ol className="mt-2 space-y-1 text-sm leading-6 text-[var(--text)]">
        {steps.map((s, i) => (
          <li key={s}><strong>{ROMAN[i]}.</strong> {s}</li>
        ))}
      </ol>
      <button type="button" className={`${btnGhost} mt-2`} style={{ borderRadius: "var(--radius)" }}
        onClick={() => setOpen(false)}>
        Close grounding exercise
      </button>
    </div>
  );
}

export function Protocol({ state }: { state: State }) {
  const participant = state.participant;
  const [active, setActive] = useState<string>("B1");
  const doneCodes = new Set(state.sessions.map((s) => s.sessionCode));
  const codes = ["B1", "B2", "B3", "B4", "B5", "C1", "C2"];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-head text-2xl font-bold text-[var(--text)]">Protocol flow</h2>
        <p className="mt-1 text-sm leading-6 text-[var(--dim)]">
          Weekly sessions. Phase B is the original WET protocol. Phases A and C are optional
          citizen-science adaptations and are labeled as such — the original protocol has no
          preparation or consolidation phase and no homework.
        </p>
      </div>

      <AccuracyBanner compact />

      <section className={cardCls} style={{ borderRadius: "var(--radius)" }} aria-label="Clinician questions">
        <h3 className="font-head text-lg font-bold text-[var(--text)]">
          Questions to ask a WET clinician (from C7)
        </h3>
        <ol className="mt-2 space-y-1 text-sm leading-6 text-[var(--text)]">
          {[
            "How were you trained in WET, and do you follow the scripted protocol?",
            "Which measure will you use each session?",
            "How will you choose the index event when there are many?",
            "How do you handle telehealth writing and sharing?",
            "What happens after session 5 if improvement is partial?",
            "Should a cognitive or brain-injury screen come first?",
            "How will you coordinate with my other care (for example a ketamine clinic or endocrinologist, where relevant)?",
          ].map((q, i) => (
            <li key={q}><strong>{ROMAN[i]}.</strong> {q}</li>
          ))}
        </ol>
      </section>

      <section className={cardCls} style={{ borderRadius: "var(--radius)" }} aria-label="Phase A">
        <h3 className="font-head text-lg font-bold text-[var(--text)]">
          Phase A — Optional preparation
        </h3>
        <p className="mt-1 inline-block bg-[var(--warn-bg)] px-2 py-0.5 text-xs font-semibold text-[var(--warn)]">
          Citizen-science adaptation — not part of original WET
        </p>
        <ol className="mt-3 space-y-2 text-sm leading-6 text-[var(--text)]">
          <li><strong>I.</strong> Baseline ITQ — score it in the Data section; it fills the Week 0 row and the baseline fields.</li>
          <li>
            <strong>II.</strong> Index-event selection — the event most related to your current
            symptoms and causing the most distress. Current focus on file:{" "}
            <em>{participant?.indexFocus ? participant.indexFocus : "not set yet — set it in the Data section, Participant form."}</em>
          </li>
          <li>
            <strong>III.</strong> Safety and stop-rule plan — your saved plan:{" "}
            <em>{participant?.safetyPlan ? participant.safetyPlan : "not set yet — write it in the Data section before session B1."}</em>
          </li>
          <li><strong>IV.</strong> Grounding skills — the 5-4-3-2-1 exercise is built into every session, and your own grounding notes live in the Participant form.</li>
          <li>
            <strong>V.</strong> Medical and cognitive screen prompt — where strangulation or head
            injury is part of the history, the review found no study on how brain injury changes
            WET response and supports a screen first. Your screen note:{" "}
            <em>{participant?.screenNote ? participant.screenNote : "not recorded."}</em>
          </li>
        </ol>
        <p className="mt-3 text-sm text-[var(--dim)]">
          Phase A status on file: {participant?.phaseA ? participant.phaseA : "not recorded"} —
          set it in the Participant form (Y, N, or Skip).
        </p>
      </section>

      <section className={cardCls} style={{ borderRadius: "var(--radius)" }} aria-label="Session runner">
        <h3 className="font-head text-lg font-bold text-[var(--text)]">Session runner</h3>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Choose a session">
          {codes.map((c) => (
            <button key={c} type="button" aria-pressed={active === c}
              aria-label={`Session ${c}${doneCodes.has(c) ? ", logged" : ""}`}
              className="border px-4 py-2 text-sm font-semibold"
              style={{
                borderRadius: "999px",
                borderColor: active === c ? "var(--accent)" : "var(--border)",
                color: active === c ? "var(--accent)" : "var(--text)",
                background: "var(--surface)",
              }}
              onClick={() => setActive(c)}>
              {c}{doneCodes.has(c) ? " ✓" : ""}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-[var(--dim)]">
          {active.startsWith("C")
            ? "Phase C — citizen-science adaptation, not part of original WET."
            : "Phase B — core WET, as described in B3 of the evidence review."}
        </p>
        <div className="mt-4 border-t border-[var(--border)] pt-4">
          <Runner key={active} code={active} participant={participant} />
        </div>
      </section>

      <section className={cardCls} style={{ borderRadius: "var(--radius)" }} aria-label="Phase C">
        <h3 className="font-head text-lg font-bold text-[var(--text)]">
          Phase C — Optional consolidation and review
        </h3>
        <p className="mt-1 inline-block bg-[var(--warn-bg)] px-2 py-0.5 text-xs font-semibold text-[var(--warn)]">
          Citizen-science adaptation — not part of original WET
        </p>
        <ol className="mt-3 space-y-2 text-sm leading-6 text-[var(--text)]">
          <li><strong>I.</strong> Review ITQ change — Week 0 against Week 6 and Week 12 in the Data section, including the change chart.</li>
          <li><strong>II.</strong> If response is partial — discuss added sessions or a switch to CPT, PE, or EMDR with your clinician.</li>
          <li><strong>III.</strong> If there is no response — reassess diagnosis and comorbidity, and consider a CPTSD-adapted approach such as STAIR plus exposure or DBT-PTSD.</li>
        </ol>
        <p className="mt-3 text-sm text-[var(--dim)]">
          Phase C status on file: {participant?.phaseC ? participant.phaseC : "not recorded"} —
          set it in the Participant form (Y, N, or NA). Sessions C1 and C2 run in the session
          runner above.
        </p>
      </section>

      <CrisisResources />
    </div>
  );
}
