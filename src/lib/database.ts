import Database from "better-sqlite3";

import { env } from "../config/env.js";

const resolveSqlitePath = (databaseUrl: string) => {
  if (!databaseUrl.startsWith("file:")) {
    throw new Error("Only sqlite file: DATABASE_URL values are supported");
  }

  return databaseUrl.replace(/^file:/, "");
};

declare global {
  // eslint-disable-next-line no-var
  var __feedbackPortalDb__: Database.Database | undefined;
}

const initialiseSchema = (db: Database.Database) => {
  const ensureColumn = (table: string, column: string, definition: string) => {
    try {
      db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    } catch (error) {
      if (!(error instanceof Error) || !error.message.includes("duplicate column name")) {
        throw error;
      }
    }
  };

  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      firebase_uid TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL,
      display_name TEXT,
      role TEXT NOT NULL DEFAULT 'USER',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS feedback_targets (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT,
      category TEXT,
      team TEXT,
      max_rating INTEGER NOT NULL DEFAULT 5,
      long_description TEXT,
      highlights_json TEXT NOT NULL DEFAULT '[]',
      is_active INTEGER NOT NULL DEFAULT 1,
      rating_count INTEGER NOT NULL DEFAULT 0,
      average_rating REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS feedback_entries (
      id TEXT PRIMARY KEY,
      target_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (target_id) REFERENCES feedback_targets(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE (target_id, user_id)
    );

    CREATE INDEX IF NOT EXISTS idx_feedback_entries_target_created
      ON feedback_entries(target_id, created_at DESC, id DESC);
  `);

  ensureColumn("feedback_targets", "category", "TEXT");
  ensureColumn("feedback_targets", "team", "TEXT");
  ensureColumn("feedback_targets", "max_rating", "INTEGER NOT NULL DEFAULT 5");
  ensureColumn("feedback_targets", "long_description", "TEXT");
  ensureColumn("feedback_targets", "highlights_json", "TEXT NOT NULL DEFAULT '[]'");
};

const createDatabase = () => {
  const db = new Database(resolveSqlitePath(env.DATABASE_URL));
  initialiseSchema(db);
  return db;
};

export const database = globalThis.__feedbackPortalDb__ ?? createDatabase();

if (process.env.NODE_ENV !== "production") {
  globalThis.__feedbackPortalDb__ = database;
}
