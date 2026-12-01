import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { api, type ApiResponse } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { btnGhost, btnPrimary, cardCls, inputCls, labelCls } from "./components";

const FIELDS = actionFields<typeof Actions>();

type State = ApiResponse<typeof api, "getState">;
type Participant = NonNullable<State["participant"]>;
type SessionRow = State["sessions"][number];
type FollowRow = State["followups"][number];

const numOrNull = (s: string) => (s.trim() === "" ? null : Number(s));

function ParticipantForm({ initial }: { initial: Participant | null }) {
  const queryClient = useQueryClient();
  const [f, setF] = useState({
    anonId: initial?.anonId ?? "",
    ageBand: initial?.ageBand ?? "",
    maltreatment: initial?.maltreatment ?? "",
    baselineItqPtsd: initial?.baselineItqPtsd != null ? String(initial.baselineItqPtsd) : "",
    baselineItqDso: initial?.baselineItqDso != null ? String(initial.baselineItqDso) : "",
    baselineDes: initial?.baselineDes != null ? String(initial.baselineDes) : "",
    phaseA: initial?.phaseA ?? "",
    phaseC: initial?.phaseC ?? "",
    indexFocus: initial?.indexFocus ?? "",
    safetyPlan: initial?.safetyPlan ?? "",
    grounding: initial?.grounding ?? "",
    screenNote: initial?.screenNote ?? "",
    soughtCare: initial?.soughtCare ?? "",
  });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) =>
    setF((v) => ({ ...v, [k]: e.target.value }));

  const save = useMutation({
    mutationFn: async () =>
      await api.saveParticipant({
        anonId: f.anonId,
        ageBand: f.ageBand,
        maltreatment: f.maltreatment,
        baselineItqPtsd: numOrNull(f.baselineItqPtsd),
        baselineItqDso: numOrNull(f.baselineItqDso),
        baselineDes: numOrNull(f.baselineDes),
        phaseA: f.phaseA,
        phaseC: f.phaseC,
        indexFocus: f.indexFocus,
        safetyPlan: f.safetyPlan,
        grounding: f.grounding,
        screenNote: f.screenNote,
        soughtCare: f.soughtCare,
      }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["state"] }),
    onError: () => undefined,
  });

  const sel = (id: string, label: string, value: string, onChange: (v: string) => void, opts: string[]) => (
    <div>
      <label className={labelCls} htmlFor={id}>{label}</label>
      <select id={id} aria-label={label} className={inputCls} style={{ borderRadius: "var(--radius)" }}
        value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">—</option>
        {opts.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );

  return (
    <form
      className="grid gap-3 sm:grid-cols-2"
      onSubmit={(e) => { e.preventDefault(); save.mutate(); }}
    >
      <div>
        <label className={labelCls} htmlFor="anonId">Anonymous ID (example: CS-0001)</label>
        <input id="anonId" aria-label="Anonymous ID" className={inputCls} style={{ borderRadius: "var(--radius)" }}
          {...FIELDS.saveParticipant.anonId} value={f.anonId} onChange={set("anonId")} />
      </div>
      {sel("ageBand", "Age band", f.ageBand, (v) => setF((s) => ({ ...s, ageBand: v })), ["18-25", "26-40", "41-60", "60+"])}
      {sel("maltreatment", "Self-reported childhood maltreatment", f.maltreatment, (v) => setF((s) => ({ ...s, maltreatment: v })), ["Y", "N"])}
      <div>
        <label className={labelCls} htmlFor="basePtsd">Baseline ITQ PTSD score (0 to 24)</label>
        <input id="basePtsd" aria-label="Baseline ITQ PTSD score" type="number" {...FIELDS.saveParticipant.baselineItqPtsd}
          className={inputCls} style={{ borderRadius: "var(--radius)" }}
          value={f.baselineItqPtsd} onChange={set("baselineItqPtsd")} />
      </div>
      <div>
        <label className={labelCls} htmlFor="baseDso">Baseline ITQ DSO score (0 to 24)</label>
        <input id="baseDso" aria-label="Baseline ITQ DSO score" type="number" {...FIELDS.saveParticipant.baselineItqDso}
          className={inputCls} style={{ borderRadius: "var(--radius)" }}
          value={f.baselineItqDso} onChange={set("baselineItqDso")} />
      </div>
      <div>
        <label className={labelCls} htmlFor="baseDes">Baseline DES-II mean (optional)</label>
        <input id="baseDes" aria-label="Baseline DES-II mean, optional" type="number" step="0.1" {...FIELDS.saveParticipant.baselineDes}
          className={inputCls} style={{ borderRadius: "var(--radius)" }}
          value={f.baselineDes} onChange={set("baselineDes")} />
      </div>
      {sel("phaseA", "Phase A completed", f.phaseA, (v) => setF((s) => ({ ...s, phaseA: v })), ["Y", "N", "Skip"])}
      {sel("phaseC", "Phase C completed", f.phaseC, (v) => setF((s) => ({ ...s, phaseC: v })), ["Y", "N", "NA"])}
      {sel("soughtCare", "Sought professional care during protocol", f.soughtCare, (v) => setF((s) => ({ ...s, soughtCare: v })), ["Y", "N"])}
      <div className="sm:col-span-2">
        <label className={labelCls} htmlFor="indexFocus">
          Index-event focus — a short label only, not a narrative (for example: “the 2019 incident”)
        </label>
        <input id="indexFocus" aria-label="Index event focus, short label only" className={inputCls}
          style={{ borderRadius: "var(--radius)" }} {...FIELDS.saveParticipant.indexFocus}
          value={f.indexFocus} onChange={set("indexFocus")} />
      </div>
      <div className="sm:col-span-2">
        <label className={labelCls} htmlFor="safetyPlan">Safety and stop-rule plan</label>
        <textarea id="safetyPlan" aria-label="Safety and stop-rule plan" className={inputCls}
          style={{ borderRadius: "var(--radius)" }} rows={3} {...FIELDS.saveParticipant.safetyPlan}
          value={f.safetyPlan} onChange={set("safetyPlan")}
          placeholder="Your stop signal, who you contact, where you go, and what settling looks like." />
      </div>
      <div className="sm:col-span-2">
        <label className={labelCls} htmlFor="grounding">Grounding skills that work for you</label>
        <textarea id="grounding" aria-label="Grounding skills" className={inputCls}
          style={{ borderRadius: "var(--radius)" }} rows={2} {...FIELDS.saveParticipant.grounding}
          value={f.grounding} onChange={set("grounding")} />
      </div>
      <div className="sm:col-span-2">
        <label className={labelCls} htmlFor="screenNote">
          Medical and cognitive screen note (process only — for example: “TBI screen booked”)
        </label>
        <textarea id="screenNote" aria-label="Medical and cognitive screen note" className={inputCls}
          style={{ borderRadius: "var(--radius)" }} rows={2} {...FIELDS.saveParticipant.screenNote}
          value={f.screenNote} onChange={set("screenNote")} />
      </div>
      <div className="sm:col-span-2">
        <button type="submit" className={btnPrimary} style={{ borderRadius: "var(--radius)" }} disabled={save.isPending}>
          {save.isPending ? "Saving…" : "Save participant profile"}
        </button>
        {save.isSuccess && <span className="ml-3 text-sm text-[var(--accent)]">Saved.</span>}
        {save.isError && (
          <span className="ml-3 text-sm text-[var(--warn)]">{String(save.error?.message ?? "Save failed")}</span>
        )}
      </div>
    </form>
  );
}

const CODES = ["B1", "B2", "B3", "B4", "B5", "C1", "C2"] as const;

function SessionRowEditor({ code, row }: { code: string; row: SessionRow | undefined }) {
  const queryClient = useQueryClient();
  const [date, setDate] = useState(row?.date ?? "");
  const [min, setMin] = useState(row?.minWritten != null ? String(row.minWritten) : "");
  const [pre, setPre] = useState(row?.distressPre != null ? String(row.distressPre) : "");
  const [post, setPost] = useState(row?.distressPost != null ? String(row.distressPost) : "");
  const [stop, setStop] = useState(row?.stopRule ?? false);
  const [des, setDes] = useState(row?.desPost != null ? String(row.desPost) : "");
  const [notes, setNotes] = useState(row?.notesProcessOnly ?? "");

  const save = useMutation({
    mutationFn: async () =>
      await api.saveSession({
        sessionCode: code as "B1",
        date,
        minWritten: numOrNull(min),
        distressPre: numOrNull(pre),
        distressPost: numOrNull(post),
        stopRule: stop,
        desPost: numOrNull(des),
        notesProcessOnly: notes,
      }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["state"] }),
    onError: () => undefined,
  });
  const clear = useMutation({
    mutationFn: async () => await api.clearSession({ sessionCode: code }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["state"] }),
    onError: () => undefined,
  });

  const num = (
    id: string,
    label: string,
    value: string,
    onChange: (v: string) => void,
    fieldProps: Record<string, unknown>,
  ) => (
    <div>
      <label className={labelCls} htmlFor={id}>{label}</label>
      <input id={id} aria-label={label} type="number" {...fieldProps}
        className={inputCls} style={{ borderRadius: "var(--radius)" }}
        value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );

  return (
    <div className="border border-[var(--border)] p-3" style={{ borderRadius: "var(--radius)" }}>
      <p className="font-head font-bold text-[var(--text)]">
        Session {code} {row ? <span className="text-xs font-normal text-[var(--accent)]">— logged</span> : <span className="text-xs font-normal text-[var(--dim)]">— not logged</span>}
      </p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <div>
          <label className={labelCls} htmlFor={`d-${code}`}>Date</label>
          <input id={`d-${code}`} aria-label={`Session ${code} date`} type="date"
            className={inputCls} style={{ borderRadius: "var(--radius)" }}
            value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        {num(`min-${code}`, "Minutes written", min, setMin, FIELDS.saveSession.minWritten)}
        {num(`pre-${code}`, "Distress pre (0-10)", pre, setPre, FIELDS.saveSession.distressPre)}
        {num(`post-${code}`, "Distress post (0-10)", post, setPost, FIELDS.saveSession.distressPost)}
        {num(`des-${code}`, "DES post (optional)", des, setDes, FIELDS.saveSession.desPost)}
        <label className="flex min-h-11 items-end gap-2 pb-1 text-sm text-[var(--text)]">
          <input type="checkbox" className="h-5 w-5" checked={stop}
            aria-label={`Session ${code} stop rule used`}
            onChange={(e) => setStop(e.target.checked)} />
          Stop rule used
        </label>
      </div>
      <div className="mt-2">
        <label className={labelCls} htmlFor={`n-${code}`}>Process notes only — no narrative</label>
        <input id={`n-${code}`} aria-label={`Session ${code} process notes`} className={inputCls}
          style={{ borderRadius: "var(--radius)" }} {...FIELDS.saveSession.notesProcessOnly}
          value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <div className="mt-2 flex gap-2">
        <button type="button" className={btnPrimary} style={{ borderRadius: "var(--radius)" }}
          disabled={save.isPending} onClick={() => save.mutate()}>
          Save {code}
        </button>
        {row && (
          <button type="button" className={btnGhost} style={{ borderRadius: "var(--radius)" }}
            disabled={clear.isPending} onClick={() => clear.mutate()}>
            Clear {code}
          </button>
        )}
        {save.isError && <span className="self-center text-sm text-[var(--warn)]">{String(save.error?.message ?? "Save failed")}</span>}
      </div>
    </div>
  );
}

const ITQ_ITEMS: Array<{ code: string; text: string; group: string }> = [
  { code: "P1", group: "Re-experiencing", text: "Having powerful images or memories that sometimes come into your mind in which you feel the event is actually happening again here and now" },
  { code: "P2", group: "Re-experiencing", text: "Having powerful nightmares related to the event" },
  { code: "P3", group: "Avoidance", text: "Avoiding internal reminders of the event (for example, thoughts, feelings, or physical sensations)" },
  { code: "P4", group: "Avoidance", text: "Avoiding external reminders of the event (for example, people, places, conversations, objects, activities, or situations)" },
  { code: "P5", group: "Sense of threat", text: "Being super-alert, watchful, or on guard" },
  { code: "P6", group: "Sense of threat", text: "Feeling jumpy or easily startled" },
  { code: "P7", group: "PTSD impairment", text: "The PTSD symptoms above affected your relationships or social life" },
  { code: "P8", group: "PTSD impairment", text: "The PTSD symptoms above affected your work or ability to work" },
  { code: "P9", group: "PTSD impairment", text: "The PTSD symptoms above affected other important parts of your life" },
  { code: "C1", group: "Affect dysregulation", text: "When I am upset, it takes me a long time to calm down" },
  { code: "C2", group: "Affect dysregulation", text: "I feel numb or emotionally shut down" },
  { code: "C3", group: "Negative self-concept", text: "I feel like a failure" },
  { code: "C4", group: "Negative self-concept", text: "I feel worthless" },
  { code: "C5", group: "Disturbed relationships", text: "I feel distant or cut off from people" },
  { code: "C6", group: "Disturbed relationships", text: "I find it hard to stay emotionally close to people" },
  { code: "C7", group: "DSO impairment", text: "The DSO symptoms above affected your relationships or social life" },
  { code: "C8", group: "DSO impairment", text: "The DSO symptoms above affected your work or ability to work" },
  { code: "C9", group: "DSO impairment", text: "The DSO symptoms above affected other important parts of your life" },
];
const SCALE = ["Not at all", "A little bit", "Moderately", "Quite a bit", "Extremely"];

function ItqScorer() {
  const queryClient = useQueryClient();
  const [answers, setAnswers] = useState<Array<number | null>>(Array(18).fill(null));
  const [timepoint, setTimepoint] = useState<"Baseline" | "Week 0" | "Week 6" | "Week 12">("Baseline");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [globalDistress, setGlobalDistress] = useState("");
  const [result, setResult] = useState<{ ptsdScore: number; dsoScore: number; result: string } | null>(null);

  const save = useMutation({
    mutationFn: async () =>
      await api.saveItq({
        timepoint,
        date,
        answers: answers.map((a) => a ?? 0),
        globalDistress: numOrNull(globalDistress),
      }),
    onSuccess: (r) => {
      setResult(r);
      void queryClient.invalidateQueries({ queryKey: ["state"] });
    },
    onError: () => undefined,
  });
  const complete = answers.every((a) => a != null);

  return (
    <div className="space-y-3">
      <p className="text-sm leading-6 text-[var(--text)]">
        Think of the event you identified, and rate how much each problem has bothered you in the
        past month. Scoring uses the ICD-11 algorithm from A3: an item is endorsed at 2
        (Moderately) or higher; PTSD needs 1 or more endorsed item in each of Re-experiencing,
        Avoidance, and Sense of Threat, plus impairment; CPTSD adds 1 or more in each DSO cluster,
        plus DSO impairment. DSO alone gives no diagnosis. Dimensional scores: PTSD = P1 to P6
        (0 to 24), DSO = C1 to C6 (0 to 24); impairment items are not in the totals.
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className={labelCls} htmlFor="itq-tp">Timepoint</label>
          <select id="itq-tp" aria-label="ITQ timepoint" className={inputCls} style={{ borderRadius: "var(--radius)" }}
            value={timepoint} onChange={(e) => setTimepoint(e.target.value as typeof timepoint)}>
            {["Baseline", "Week 0", "Week 6", "Week 12"].map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="itq-date">Date</label>
          <input id="itq-date" aria-label="ITQ date" type="date" className={inputCls}
            style={{ borderRadius: "var(--radius)" }} value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div>
          <label className={labelCls} htmlFor="itq-gd">Global distress (0 to 10, optional)</label>
          <input id="itq-gd" aria-label="Global distress, optional" type="number" {...FIELDS.saveItq.globalDistress}
            className={inputCls} style={{ borderRadius: "var(--radius)" }}
            value={globalDistress} onChange={(e) => setGlobalDistress(e.target.value)} />
        </div>
      </div>
      <div className="space-y-3">
        {ITQ_ITEMS.map((item, i) => (
          <fieldset key={item.code} className="border border-[var(--border)] p-3" style={{ borderRadius: "var(--radius)" }}>
            <legend className="px-1 text-sm font-semibold text-[var(--text)]">
              {item.code} — {item.group}
            </legend>
            <p className="text-sm leading-6 text-[var(--text)]">{item.text}</p>
            <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={`${item.code} rating`}>
              {SCALE.map((label, v) => (
                <button key={label} type="button" role="radio" aria-checked={answers[i] === v}
                  aria-label={`${item.code}: ${v} — ${label}`}
                  className="border px-3 py-2 text-sm"
                  style={{
                    borderRadius: "999px",
                    borderColor: answers[i] === v ? "var(--accent)" : "var(--border)",
                    color: answers[i] === v ? "var(--accent)" : "var(--text)",
                    background: "var(--surface)",
                  }}
                  onClick={() => setAnswers((a) => a.map((x, j) => (j === i ? v : x)))}>
                  {v} · {label}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <button type="button" className={btnPrimary} style={{ borderRadius: "var(--radius)" }}
        disabled={!complete || save.isPending} onClick={() => save.mutate()}>
        {save.isPending ? "Scoring…" : "Score and save ITQ"}
      </button>
      {!complete && <p className="text-sm text-[var(--dim)]">Rate all 18 items to score.</p>}
      {save.isError && <p className="text-sm text-[var(--warn)]">{String(save.error?.message ?? "Save failed")}</p>}
      {result && (
        <div className="border border-[var(--accent)] p-4" style={{ borderRadius: "var(--radius)" }} role="status">
          <p className="font-head text-lg font-bold text-[var(--text)]">
            {result.result} — PTSD {result.ptsdScore} of 24 · DSO {result.dsoScore} of 24
          </p>
          <p className="mt-1 text-sm leading-6 text-[var(--text)]">
            Provisional self-report, not a diagnosis. The ITQ is a screening measure; only the
            algorithm result is shown, and a clinician interview (the ITI) is the diagnostic
            instrument. This score has been saved to the {timepoint === "Baseline" ? "Week 0" : timepoint}{" "}
            follow-up row and, at baseline, to the participant fields.
          </p>
        </div>
      )}
    </div>
  );
}

function FollowRowEditor({ tp, row }: { tp: string; row: FollowRow | undefined }) {
  const queryClient = useQueryClient();
  const [date, setDate] = useState(row?.date ?? "");
  const [ptsd, setPtsd] = useState(row?.itqPtsd != null ? String(row.itqPtsd) : "");
  const [dso, setDso] = useState(row?.itqDso != null ? String(row.itqDso) : "");
  const [gd, setGd] = useState(row?.globalDistress != null ? String(row.globalDistress) : "");
  const save = useMutation({
    mutationFn: async () =>
      await api.saveFollowup({
        timepoint: tp as "Week 0",
        date,
        itqPtsd: numOrNull(ptsd),
        itqDso: numOrNull(dso),
        globalDistress: numOrNull(gd),
      }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["state"] }),
    onError: () => undefined,
  });
  return (
    <div className="grid grid-cols-2 gap-2 border border-[var(--border)] p-3 sm:grid-cols-5" style={{ borderRadius: "var(--radius)" }}>
      <p className="col-span-2 font-head font-bold text-[var(--text)] sm:col-span-1 sm:self-center">{tp}</p>
      <div>
        <label className={labelCls} htmlFor={`f-date-${tp}`}>Date</label>
        <input id={`f-date-${tp}`} aria-label={`${tp} date`} type="date" className={inputCls}
          style={{ borderRadius: "var(--radius)" }} value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div>
        <label className={labelCls} htmlFor={`f-ptsd-${tp}`}>ITQ PTSD</label>
        <input id={`f-ptsd-${tp}`} aria-label={`${tp} ITQ PTSD`} type="number" {...FIELDS.saveFollowup.itqPtsd} className={inputCls}
          style={{ borderRadius: "var(--radius)" }} value={ptsd} onChange={(e) => setPtsd(e.target.value)} />
      </div>
      <div>
        <label className={labelCls} htmlFor={`f-dso-${tp}`}>ITQ DSO</label>
        <input id={`f-dso-${tp}`} aria-label={`${tp} ITQ DSO`} type="number" {...FIELDS.saveFollowup.itqDso} className={inputCls}
          style={{ borderRadius: "var(--radius)" }} value={dso} onChange={(e) => setDso(e.target.value)} />
      </div>
      <div>
        <label className={labelCls} htmlFor={`f-gd-${tp}`}>Distress 0-10</label>
        <input id={`f-gd-${tp}`} aria-label={`${tp} global distress`} type="number" {...FIELDS.saveFollowup.globalDistress} className={inputCls}
          style={{ borderRadius: "var(--radius)" }} value={gd} onChange={(e) => setGd(e.target.value)} />
      </div>
      <div className="col-span-2 sm:col-span-5">
        <button type="button" className={btnGhost} style={{ borderRadius: "var(--radius)" }}
          disabled={save.isPending} onClick={() => save.mutate()}>
          Save {tp}
        </button>
        {save.isError && <span className="ml-2 text-sm text-[var(--warn)]">{String(save.error?.message ?? "Save failed")}</span>}
      </div>
    </div>
  );
}

export function Tracker({ state }: { state: State }) {
  const byCode = useMemo(() => new Map(state.sessions.map((s) => [s.sessionCode, s])), [state.sessions]);
  const byTp = useMemo(() => new Map(state.followups.map((f) => [f.timepoint, f])), [state.followups]);

  const distressData = CODES.map((c) => {
    const r = byCode.get(c);
    return { session: c, Pre: r?.distressPre ?? null, Post: r?.distressPost ?? null };
  }).filter((d) => d.Pre != null || d.Post != null);

  const itqData = ["Week 0", "Week 6", "Week 12"].map((tp) => {
    const r = byTp.get(tp);
    return { timepoint: tp, PTSD: r?.itqPtsd ?? null, DSO: r?.itqDso ?? null };
  }).filter((d) => d.PTSD != null || d.DSO != null);

  const bDone = ["B1", "B2", "B3", "B4", "B5"].filter((c) => byCode.has(c)).length;
  const firstMissing = ["B1", "B2", "B3", "B4", "B5"].find((c) => !byCode.has(c));
  const w0 = byTp.get("Week 0");
  const w12 = byTp.get("Week 12");
  const ptsdChange = w0?.itqPtsd != null && w12?.itqPtsd != null ? w12.itqPtsd - w0.itqPtsd : null;
  const dsoChange = w0?.itqDso != null && w12?.itqDso != null ? w12.itqDso - w0.itqDso : null;
  const anyStop = state.sessions.some((s) => s.stopRule);

  const exportMut = useMutation({
    mutationFn: async () => await api.exportCsv({}),
    onSuccess: (r) => {
      const blob = new Blob([r.csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = r.filename;
      a.click();
      URL.revokeObjectURL(url);
    },
    onError: () => undefined,
  });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-head text-2xl font-bold text-[var(--text)]">Citizen-science data sheet</h2>
        <p className="mt-1 text-sm leading-6 text-[var(--dim)]">
          The uploaded DATA-SHEET.md, implemented exactly. Anonymous session log — process metrics
          only. Narrative content is never recorded anywhere in this app.
        </p>
      </div>

      <section className={cardCls} style={{ borderRadius: "var(--radius)" }} aria-label="Participant metadata">
        <h3 className="font-head text-lg font-bold text-[var(--text)]">I. Participant metadata (once)</h3>
        <div className="mt-3">
          <ParticipantForm
            key={state.participant ? `p-${state.participant.anonId}-${state.participant.phaseA}-${state.participant.phaseC}` : "new"}
            initial={state.participant}
          />
        </div>
      </section>

      <section className={cardCls} style={{ borderRadius: "var(--radius)" }} aria-label="ITQ scorer">
        <h3 className="font-head text-lg font-bold text-[var(--text)]">II. ITQ self-scorer (18 items)</h3>
        <div className="mt-3">
          <ItqScorer />
        </div>
        {state.itqAssessments.length > 0 && (
          <div className="mt-4 space-y-1 text-sm text-[var(--text)]">
            <p className="font-semibold">Saved ITQ assessments</p>
            {state.itqAssessments.map((a) => (
              <p key={a.id}>
                {a.timepoint} · {a.date || "no date"} · PTSD {a.ptsdScore} · DSO {a.dsoScore} · {a.result}
                {" "}<span className="text-[var(--dim)]">(provisional self-report, not a diagnosis)</span>
              </p>
            ))}
          </div>
        )}
      </section>

      <section className={cardCls} style={{ borderRadius: "var(--radius)" }} aria-label="Session log">
        <h3 className="font-head text-lg font-bold text-[var(--text)]">III. Per-session log — B1 to B5 and C1 to C2</h3>
        <div className="mt-3 space-y-3">
          {CODES.map((c) => (
            <SessionRowEditor
              key={`${c}-${byCode.get(c)?.id ?? "none"}-${byCode.get(c)?.distressPost ?? ""}`}
              code={c}
              row={byCode.get(c)}
            />
          ))}
        </div>
        {distressData.length > 0 ? (
          <div className="mt-4" aria-label="Distress before and after each session chart">
            <p className="mb-2 text-sm font-semibold text-[var(--text)]">Distress before and after, by session (0 to 10)</p>
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={distressData} margin={{ top: 5, right: 12, left: -18, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="session" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 10]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="Pre" stroke="#b45309" strokeWidth={2} connectNulls />
                <Line type="monotone" dataKey="Post" stroke="#0f766e" strokeWidth={2} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="mt-4 text-sm text-[var(--dim)]">Log distress ratings to see the pre and post chart.</p>
        )}
      </section>

      <section className={cardCls} style={{ borderRadius: "var(--radius)" }} aria-label="Follow-up ITQ">
        <h3 className="font-head text-lg font-bold text-[var(--text)]">IV. Follow-up ITQ — Week 0, Week 6, Week 12</h3>
        <div className="mt-3 space-y-3">
          {["Week 0", "Week 6", "Week 12"].map((tp) => (
            <FollowRowEditor key={`${tp}-${byTp.get(tp)?.id ?? "none"}`} tp={tp} row={byTp.get(tp)} />
          ))}
        </div>
        {itqData.length > 0 && (
          <div className="mt-4" aria-label="ITQ change chart">
            <p className="mb-2 text-sm font-semibold text-[var(--text)]">ITQ PTSD and DSO over time (0 to 24)</p>
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={itqData} margin={{ top: 5, right: 12, left: -18, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="timepoint" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 24]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="PTSD" stroke="#1c2b3a" strokeWidth={2} connectNulls />
                <Line type="monotone" dataKey="DSO" stroke="#b45309" strokeWidth={2} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className={cardCls} style={{ borderRadius: "var(--radius)" }} aria-label="Outcome summary">
        <h3 className="font-head text-lg font-bold text-[var(--text)]">V. Outcome summary (for aggregation)</h3>
        <dl className="mt-3 space-y-2 text-sm leading-6 text-[var(--text)]">
          <div className="flex justify-between gap-4 border-b border-[var(--border)] pb-1">
            <dt>Completed Phase B (5 of 5 sessions)</dt>
            <dd className="font-semibold">{bDone === 5 ? "Y — 5 of 5" : `N — ${bDone} of 5`}</dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-[var(--border)] pb-1">
            <dt>Early discontinuation session</dt>
            <dd className="font-semibold">{bDone === 5 ? "—" : (firstMissing ?? "—")}</dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-[var(--border)] pb-1">
            <dt>ITQ PTSD change (Week 12 − Week 0)</dt>
            <dd className="font-semibold">{ptsdChange == null ? "needs Week 0 and Week 12" : ptsdChange}</dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-[var(--border)] pb-1">
            <dt>ITQ DSO change (Week 12 − Week 0)</dt>
            <dd className="font-semibold">{dsoChange == null ? "needs Week 0 and Week 12" : dsoChange}</dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-[var(--border)] pb-1">
            <dt>Any stop-rule during protocol</dt>
            <dd className="font-semibold">{state.sessions.length === 0 ? "no sessions logged" : anyStop ? "Y" : "N"}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Sought professional care during protocol</dt>
            <dd className="font-semibold">{state.participant?.soughtCare || "not recorded"}</dd>
          </div>
        </dl>
      </section>

      <section className={cardCls} style={{ borderRadius: "var(--radius)" }} aria-label="Export">
        <h3 className="font-head text-lg font-bold text-[var(--text)]">VI. Export for aggregation</h3>
        <p className="mt-1 text-sm leading-6 text-[var(--text)]">
          Downloads the completed data sheet as CSV with the data-sheet columns exactly — metadata,
          per-session log, follow-up ITQ, and outcome summary. No narrative content exists in this
          app, so none can appear in the export.
        </p>
        <button type="button" className={`${btnPrimary} mt-3`} style={{ borderRadius: "var(--radius)" }}
          disabled={exportMut.isPending} onClick={() => exportMut.mutate()}>
          {exportMut.isPending ? "Building CSV…" : "Download data sheet CSV"}
        </button>
        {exportMut.isError && (
          <p className="mt-2 text-sm text-[var(--warn)]">{String(exportMut.error?.message ?? "Export failed")}</p>
        )}
      </section>
    </div>
  );
}
