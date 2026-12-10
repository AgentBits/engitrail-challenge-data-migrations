// Reads the migration files from a folder. The README has the naming rules.
import { checksum } from "./checksum.ts";
import { MigrationError } from "./errors.ts";
import { sqlCode } from "./db.ts";

export type MigrationFile = {
  /** The number before the first "_": 7 for "0007_add_index.sql". */
  version: number;
  /** The whole file name, such as "0007_add_index.sql". */
  name: string;
  /** The file's exact text. */
  sql: string;
  /** checksum(sql) */
  checksum: string;
};

/**
 * Every migration in `dir`, sorted by version number (2 before 10).
 * Files that don't end in .sql are ignored. Throws a MigrationError for a .sql file with a bad
 * name ("bad-name"), two files with the same version ("duplicate") or a file with no SQL in it
 * ("empty").
 */
export function readMigrations(dir: string): MigrationFile[] {
  // Hint: readdirSync(dir) lists the names; /^(\d+)_.+\.sql$/ matches a good one. Use
  // Number(...) on the digits so 0010 is 10, and sqlCode(sql) === "" spots an empty file.
  throw new Error("readMigrations isn't built yet");
}
