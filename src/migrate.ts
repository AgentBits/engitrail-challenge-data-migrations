// The migration runner. The README has every rule.
import type { DatabaseSync } from "node:sqlite";
import { MigrationError } from "./errors.ts";
import { readMigrations } from "./migration-files.ts";

export type MigrateOptions = {
  /** The time recorded in applied_at. Tests pass their own clock. */
  now?: () => string;
};

/**
 * Applies every migration in `dir` that this database hasn't had yet, in version order, each in
 * its own transaction, and records it in schema_migrations. Returns the versions it applied in
 * this run ([] when there was nothing to do). Throws a MigrationError when it refuses to run or
 * a migration fails.
 */
export function migrate(db: DatabaseSync, dir: string, options: MigrateOptions = {}): number[] {
  const now = options.now ?? (() => new Date().toISOString());
  // Hint: create schema_migrations if it isn't there, read what it holds, check it against the
  // files before you run anything, then BEGIN / exec / record / COMMIT each pending one, with
  // ROLLBACK when something throws.
  throw new Error("migrate isn't built yet");
}
