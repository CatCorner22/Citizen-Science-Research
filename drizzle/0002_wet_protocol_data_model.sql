DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE participant (
  id INTEGER PRIMARY KEY,
  anon_id TEXT NOT NULL DEFAULT '',
  age_band TEXT NOT NULL DEFAULT '',
  maltreatment TEXT NOT NULL DEFAULT '',
  baseline_itq_ptsd INTEGER,
  baseline_itq_dso INTEGER,
  baseline_des REAL,
  phase_a TEXT NOT NULL DEFAULT '',
  phase_c TEXT NOT NULL DEFAULT '',
  index_focus TEXT NOT NULL DEFAULT '',
  safety_plan TEXT NOT NULL DEFAULT '',
  grounding TEXT NOT NULL DEFAULT '',
  screen_note TEXT NOT NULL DEFAULT '',
  sought_care TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE session_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_code TEXT NOT NULL UNIQUE,
  date TEXT NOT NULL DEFAULT '',
  min_written INTEGER,
  distress_pre INTEGER,
  distress_post INTEGER,
  stop_rule INTEGER NOT NULL DEFAULT 0,
  des_post REAL,
  notes_process_only TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE followups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  timepoint TEXT NOT NULL UNIQUE,
  date TEXT NOT NULL DEFAULT '',
  itq_ptsd INTEGER,
  itq_dso INTEGER,
  global_distress INTEGER,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE itq_assessments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  timepoint TEXT NOT NULL,
  date TEXT NOT NULL DEFAULT '',
  answers TEXT NOT NULL DEFAULT '[]',
  ptsd_score INTEGER NOT NULL DEFAULT 0,
  dso_score INTEGER NOT NULL DEFAULT 0,
  result TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
