// The database helpers. You don't need to change this file.
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

export type Row = Record<string, string | number | null>;

/**
 * Opens a database (in memory unless you give a file path). SQLite only enforces foreign keys
 * when the connection turns them on, and the setting isn't saved in the file, so this does it
 * for every connection it opens.
 */
export function openDb(path = ":memory:"): DatabaseSync {
  const db = new DatabaseSync(path);
  db.exec("PRAGMA foreign_keys = ON");
  return db;
}

/** Runs one SQL statement and returns its rows as plain objects. */
export function runSql(db: DatabaseSync, sql: string, ...params: (string | number)[]): Row[] {
  return db
    .prepare(sql)
    .all(...params)
    .map((row) => ({ ...row }) as Row);
}

/** Inserts the made-up customers and orders from data/seed.sql. */
export function loadSeed(db: DatabaseSync): void {
  db.exec(readFileSync(new URL("../data/seed.sql", import.meta.url), "utf8"));
}

/** The SQL with its comments removed and trimmed: "" means there's nothing to run. */
export function sqlCode(sql: string): string {
  return sql
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/--.*$/gm, "")
    .trim();
}
