import { expect, it } from "vitest";
import { checksum } from "../src/checksum";
import { MigrationError } from "../src/errors";
import { loadSeed, openDb, runSql, sqlCode } from "../src/db";

it("checksums a file's exact text with SHA-256", () => {
  expect(checksum("")).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  expect(checksum("SELECT 1;")).not.toBe(checksum("SELECT 1;\n"));
});

it("turns foreign keys on for every connection", () => {
  expect(runSql(openDb(), "PRAGMA foreign_keys")).toEqual([{ foreign_keys: 1 }]);
});

it("spots a file with only comments", () => {
  expect(sqlCode("-- later\n/* maybe */\n")).toBe("");
  expect(sqlCode("-- add it\nALTER TABLE t ADD COLUMN c;")).toBe("ALTER TABLE t ADD COLUMN c;");
});

it("keeps the reason and version on a MigrationError", () => {
  const error = new MigrationError("checksum", 3, "0003 changed after it was applied");
  expect(error).toBeInstanceOf(Error);
  expect([error.reason, error.version, error.message]).toEqual([
    "checksum",
    3,
    "0003 changed after it was applied",
  ]);
});

it("the seed rows fit the first three migrations", () => {
  const db = openDb();
  db.exec(`CREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT, email TEXT, country TEXT);
    CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER, ordered_at TEXT, total_cents INTEGER, note TEXT)`);
  loadSeed(db);
  expect(runSql(db, "SELECT COUNT(*) AS n FROM orders")).toEqual([{ n: 6 }]);
});
