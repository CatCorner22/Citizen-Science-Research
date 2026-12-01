import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { asc, eq } from "drizzle-orm";
import * as schema from "./schema";

const optInt = z.number().int().min(0).max(10000).nullable().optional();
const dateStr = z.string().max(10).default("");

const participantShape = z.object({
  anonId: z.string().max(40),
  ageBand: z.string().max(10),
  maltreatment: z.string().max(3),
  baselineItqPtsd: z.number().int().min(0).max(24).nullable(),
  baselineItqDso: z.number().int().min(0).max(24).nullable(),
  baselineDes: z.number().min(0).max(100).nullable(),
  phaseA: z.string().max(6),
  phaseC: z.string().max(6),
  indexFocus: z.string().max(300),
  safetyPlan: z.string().max(2000),
  grounding: z.string().max(1000),
  screenNote: z.string().max(1000),
  soughtCare: z.string().max(3),
});

const sessionShape = z.object({
  id: z.number(),
  sessionCode: z.string(),
  date: z.string(),
  minWritten: z.number().nullable(),
  distressPre: z.number().nullable(),
  distressPost: z.number().nullable(),
  stopRule: z.boolean(),
  desPost: z.number().nullable(),
  notesProcessOnly: z.string(),
});

const followupShape = z.object({
  id: z.number(),
  timepoint: z.string(),
  date: z.string(),
  itqPtsd: z.number().nullable(),
  itqDso: z.number().nullable(),
  globalDistress: z.number().nullable(),
});

const itqShape = z.object({
  id: z.number(),
  timepoint: z.string(),
  date: z.string(),
  answers: z.array(z.number()),
  ptsdScore: z.number(),
  dsoScore: z.number(),
  result: z.string(),
  createdAt: z.string(),
});

const stateResponse = z.object({
  participant: participantShape.nullable(),
  sessions: z.array(sessionShape),
  followups: z.array(followupShape),
  itqAssessments: z.array(itqShape),
});

type State = z.infer<typeof stateResponse>;

export const Actions = {
  getState: defineAction({
    description: "Returns the participant profile, session logs, follow-ups, and ITQ assessments.",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<State> {
      const db = ctx.db<typeof schema>();
      const pRows = await db.select().from(schema.participant).limit(1);
      const sRows = await db.select().from(schema.sessionLogs).orderBy(asc(schema.sessionLogs.id));
      const fRows = await db.select().from(schema.followups).orderBy(asc(schema.followups.id));
      const iRows = await db
        .select()
        .from(schema.itqAssessments)
        .orderBy(asc(schema.itqAssessments.id));
      const p = pRows[0];
      return {
        participant: p
          ? {
              anonId: p.anonId,
              ageBand: p.ageBand,
              maltreatment: p.maltreatment,
              baselineItqPtsd: p.baselineItqPtsd,
              baselineItqDso: p.baselineItqDso,
              baselineDes: p.baselineDes,
              phaseA: p.phaseA,
              phaseC: p.phaseC,
              indexFocus: p.indexFocus,
              safetyPlan: p.safetyPlan,
              grounding: p.grounding,
              screenNote: p.screenNote,
              soughtCare: p.soughtCare,
            }
          : null,
        sessions: sRows.map((r) => ({
          id: r.id,
          sessionCode: r.sessionCode,
          date: r.date,
          minWritten: r.minWritten,
          distressPre: r.distressPre,
          distressPost: r.distressPost,
          stopRule: r.stopRule === 1,
          desPost: r.desPost,
          notesProcessOnly: r.notesProcessOnly,
        })),
        followups: fRows.map((r) => ({
          id: r.id,
          timepoint: r.timepoint,
          date: r.date,
          itqPtsd: r.itqPtsd,
          itqDso: r.itqDso,
          globalDistress: r.globalDistress,
        })),
        itqAssessments: iRows.map((r) => ({
          id: r.id,
          timepoint: r.timepoint,
          date: r.date,
          answers: JSON.parse(r.answers) as number[],
          ptsdScore: r.ptsdScore,
          dsoScore: r.dsoScore,
          result: r.result,
          createdAt: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  saveParticipant: defineAction({
    description: "Saves the singleton participant metadata profile from the data sheet.",
    request: participantShape,
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      await db
        .insert(schema.participant)
        .values({ id: 1, ...args, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: schema.participant.id,
          set: { ...args, updatedAt: new Date() },
        });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  saveSession: defineAction({
    description: "Saves one per-session process log row (B1-B5 or C1-C2). Process metrics only.",
    request: z.object({
      sessionCode: z.enum(["B1", "B2", "B3", "B4", "B5", "C1", "C2"]),
      date: dateStr,
      minWritten: optInt,
      distressPre: z.number().int().min(0).max(10).nullable().optional(),
      distressPost: z.number().int().min(0).max(10).nullable().optional(),
      stopRule: z.boolean().default(false),
      desPost: z.number().min(0).max(100).nullable().optional(),
      notesProcessOnly: z.string().max(500).default(""),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      const values = {
        sessionCode: args.sessionCode,
        date: args.date ?? "",
        minWritten: args.minWritten ?? null,
        distressPre: args.distressPre ?? null,
        distressPost: args.distressPost ?? null,
        stopRule: args.stopRule ? 1 : 0,
        desPost: args.desPost ?? null,
        notesProcessOnly: args.notesProcessOnly ?? "",
        updatedAt: new Date(),
      };
      await db
        .insert(schema.sessionLogs)
        .values(values)
        .onConflictDoUpdate({ target: schema.sessionLogs.sessionCode, set: values });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  clearSession: defineAction({
    description: "Deletes one session log row by session code.",
    request: z.object({ sessionCode: z.string().max(4) }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.sessionLogs).where(eq(schema.sessionLogs.sessionCode, args.sessionCode));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  saveFollowup: defineAction({
    description: "Saves one follow-up ITQ row (Week 0, Week 6, or Week 12).",
    request: z.object({
      timepoint: z.enum(["Week 0", "Week 6", "Week 12"]),
      date: dateStr,
      itqPtsd: z.number().int().min(0).max(24).nullable().optional(),
      itqDso: z.number().int().min(0).max(24).nullable().optional(),
      globalDistress: z.number().int().min(0).max(10).nullable().optional(),
    }),
    response: z.object({ ok: z.literal(true) }),
    async handler(ctx, args): Promise<{ ok: true }> {
      const db = ctx.db<typeof schema>();
      const values = {
        timepoint: args.timepoint,
        date: args.date ?? "",
        itqPtsd: args.itqPtsd ?? null,
        itqDso: args.itqDso ?? null,
        globalDistress: args.globalDistress ?? null,
        updatedAt: new Date(),
      };
      await db
        .insert(schema.followups)
        .values(values)
        .onConflictDoUpdate({ target: schema.followups.timepoint, set: values });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  saveItq: defineAction({
    description:
      "Scores an 18-item ITQ submission with the ICD-11 algorithm, stores it, and syncs the matching follow-up row and baseline fields.",
    request: z.object({
      timepoint: z.enum(["Baseline", "Week 0", "Week 6", "Week 12"]),
      date: dateStr,
      answers: z.array(z.number().int().min(0).max(4)).length(18),
      globalDistress: z.number().int().min(0).max(10).nullable().optional(),
    }),
    response: z.object({
      ptsdScore: z.number(),
      dsoScore: z.number(),
      result: z.string(),
      ptsdMet: z.boolean(),
      dsoMet: z.boolean(),
    }),
    async handler(ctx, args) {
      const a = args.answers;
      const endorsed = (i: number) => (a[i] ?? 0) >= 2;
      const cluster = (x: number, y: number) => endorsed(x) || endorsed(y);
      const ptsdClusters = cluster(0, 1) && cluster(2, 3) && cluster(4, 5);
      const ptsdImpair = endorsed(6) || endorsed(7) || endorsed(8);
      const dsoClusters = cluster(9, 10) && cluster(11, 12) && cluster(13, 14);
      const dsoImpair = endorsed(15) || endorsed(16) || endorsed(17);
      const ptsdMet = ptsdClusters && ptsdImpair;
      const dsoMet = dsoClusters && dsoImpair;
      const result = ptsdMet && dsoMet ? "CPTSD pattern" : ptsdMet ? "PTSD pattern" : "Neither pattern";
      const ptsdScore = [0, 1, 2, 3, 4, 5].reduce((s, i) => s + (a[i] ?? 0), 0);
      const dsoScore = [9, 10, 11, 12, 13, 14].reduce((s, i) => s + (a[i] ?? 0), 0);
      const db = ctx.db<typeof schema>();
      await db.insert(schema.itqAssessments).values({
        timepoint: args.timepoint,
        date: args.date ?? "",
        answers: JSON.stringify(a),
        ptsdScore,
        dsoScore,
        result,
      });
      const followupTimepoint = args.timepoint === "Baseline" ? "Week 0" : args.timepoint;
      await db
        .insert(schema.followups)
        .values({
          timepoint: followupTimepoint,
          date: args.date ?? "",
          itqPtsd: ptsdScore,
          itqDso: dsoScore,
          globalDistress: args.globalDistress ?? null,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: schema.followups.timepoint,
          set: {
            date: args.date ?? "",
            itqPtsd: ptsdScore,
            itqDso: dsoScore,
            globalDistress: args.globalDistress ?? null,
            updatedAt: new Date(),
          },
        });
      if (args.timepoint === "Baseline" || args.timepoint === "Week 0") {
        await db
          .insert(schema.participant)
          .values({
            id: 1,
            baselineItqPtsd: ptsdScore,
            baselineItqDso: dsoScore,
            updatedAt: new Date(),
          })
          .onConflictDoUpdate({
            target: schema.participant.id,
            set: { baselineItqPtsd: ptsdScore, baselineItqDso: dsoScore, updatedAt: new Date() },
          });
      }
      ctx.invalidateQueries();
      return { ptsdScore, dsoScore, result, ptsdMet, dsoMet };
    },
  }),

  exportCsv: defineAction({
    description: "Builds the completed data sheet as CSV matching the uploaded DATA-SHEET.md columns exactly. No narrative content.",
    request: z.object({}),
    response: z.object({ csv: z.string(), filename: z.string() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const pRows = await db.select().from(schema.participant).limit(1);
      const sRows = await db.select().from(schema.sessionLogs).orderBy(asc(schema.sessionLogs.id));
      const fRows = await db.select().from(schema.followups).orderBy(asc(schema.followups.id));
      const p = pRows[0];
      const esc = (v: string | number | null | undefined) => {
        const s = v == null ? "" : String(v);
        return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      };
      const lines: string[] = [];
      lines.push("WET-CPTSD Citizen Science Data Sheet");
      lines.push("");
      lines.push("Participant metadata");
      lines.push("Field,Value");
      const meta: Array<[string, string | number | null | undefined]> = [
        ["Anonymous ID", p?.anonId ?? ""],
        ["Age band", p?.ageBand ?? ""],
        ["Self-reported childhood maltreatment (Y/N)", p?.maltreatment ?? ""],
        ["Baseline ITQ PTSD score", p?.baselineItqPtsd],
        ["Baseline ITQ DSO score", p?.baselineItqDso],
        ["Baseline DES-II mean (optional)", p?.baselineDes],
        ["Phase A completed (Y/N/Skip)", p?.phaseA ?? ""],
        ["Phase C completed (Y/N/NA)", p?.phaseC ?? ""],
      ];
      for (const [k, v] of meta) lines.push(`${esc(k)},${esc(v)}`);
      lines.push("");
      lines.push("Per-session log");
      lines.push("session_id,date,min_written,distress_pre,distress_post,stop_rule,des_post (opt),notes_process_only");
      const byCode = new Map(sRows.map((r) => [r.sessionCode, r]));
      for (const code of ["B1", "B2", "B3", "B4", "B5", "C1", "C2"]) {
        const r = byCode.get(code);
        lines.push(
          [
            code,
            esc(r?.date ?? ""),
            esc(r?.minWritten),
            esc(r?.distressPre),
            esc(r?.distressPost),
            r ? (r.stopRule === 1 ? "Y" : "N") : "",
            esc(r?.desPost),
            esc(r?.notesProcessOnly ?? ""),
          ].join(","),
        );
      }
      lines.push("");
      lines.push("Follow-up ITQ");
      lines.push("timepoint,date,ITQ PTSD,ITQ DSO,global distress 0-10");
      const byTp = new Map(fRows.map((r) => [r.timepoint, r]));
      for (const tp of ["Week 0", "Week 6", "Week 12"]) {
        const r = byTp.get(tp);
        lines.push([tp, esc(r?.date ?? ""), esc(r?.itqPtsd), esc(r?.itqDso), esc(r?.globalDistress)].join(","));
      }
      lines.push("");
      lines.push("Outcome summary");
      lines.push("Field,Value");
      const bDone = ["B1", "B2", "B3", "B4", "B5"].filter((c) => byCode.has(c)).length;
      const firstMissing = ["B1", "B2", "B3", "B4", "B5"].find((c) => !byCode.has(c)) ?? "";
      const w0 = byTp.get("Week 0");
      const w12 = byTp.get("Week 12");
      const ptsdChange =
        w0?.itqPtsd != null && w12?.itqPtsd != null ? w12.itqPtsd - w0.itqPtsd : null;
      const dsoChange = w0?.itqDso != null && w12?.itqDso != null ? w12.itqDso - w0.itqDso : null;
      const anyStop = sRows.some((r) => r.stopRule === 1) ? "Y" : "N";
      const outcome: Array<[string, string | number | null | undefined]> = [
        ["Completed Phase B (5/5 sessions)", bDone === 5 ? "Y" : `N (${bDone}/5)`],
        ["Early discontinuation session", bDone === 5 ? "" : firstMissing],
        ["ITQ PTSD change (W12 - W0)", ptsdChange],
        ["ITQ DSO change (W12 - W0)", dsoChange],
        ["Any stop-rule during protocol", anyStop],
        ["Sought professional care during protocol", p?.soughtCare ?? ""],
      ];
      for (const [k, v] of outcome) lines.push(`${esc(k)},${esc(v)}`);
      return { csv: lines.join("\n"), filename: "wet-cptsd-data-sheet.csv" };
    },
  }),
} satisfies ActionsModule;
