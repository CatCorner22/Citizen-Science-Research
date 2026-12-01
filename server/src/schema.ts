import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Singleton participant metadata row (id = 1), exactly per DATA-SHEET.md.
export const participant = sqliteTable("participant", {
  id: integer("id").primaryKey(),
  anonId: text("anon_id").notNull().default(""),
  ageBand: text("age_band").notNull().default(""),
  maltreatment: text("maltreatment").notNull().default(""),
  baselineItqPtsd: integer("baseline_itq_ptsd"),
  baselineItqDso: integer("baseline_itq_dso"),
  baselineDes: real("baseline_des"),
  phaseA: text("phase_a").notNull().default(""),
  phaseC: text("phase_c").notNull().default(""),
  indexFocus: text("index_focus").notNull().default(""),
  safetyPlan: text("safety_plan").notNull().default(""),
  grounding: text("grounding").notNull().default(""),
  screenNote: text("screen_note").notNull().default(""),
  soughtCare: text("sought_care").notNull().default(""),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Per-session process log. Process metrics only — narrative is never stored.
export const sessionLogs = sqliteTable("session_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sessionCode: text("session_code").notNull().unique(),
  date: text("date").notNull().default(""),
  minWritten: integer("min_written"),
  distressPre: integer("distress_pre"),
  distressPost: integer("distress_post"),
  stopRule: integer("stop_rule").notNull().default(0),
  desPost: real("des_post"),
  notesProcessOnly: text("notes_process_only").notNull().default(""),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Follow-up ITQ rows: Week 0, Week 6, Week 12.
export const followups = sqliteTable("followups", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  timepoint: text("timepoint").notNull().unique(),
  date: text("date").notNull().default(""),
  itqPtsd: integer("itq_ptsd"),
  itqDso: integer("itq_dso"),
  globalDistress: integer("global_distress"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Full ITQ self-scorer submissions (18 item ratings + computed scores).
// Ratings are process data, not narrative content.
export const itqAssessments = sqliteTable("itq_assessments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  timepoint: text("timepoint").notNull(),
  date: text("date").notNull().default(""),
  answers: text("answers").notNull().default("[]"),
  ptsdScore: integer("ptsd_score").notNull().default(0),
  dsoScore: integer("dso_score").notNull().default(0),
  result: text("result").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
