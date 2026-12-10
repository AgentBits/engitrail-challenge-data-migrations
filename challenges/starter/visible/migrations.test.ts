import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { loadSeed, openDb, runSql } from "../../../src/db";
import { migrate } from "../../../src/migrate";

const dir = fileURLToPath(new URL("../../../migrations/", import.meta.url));
const clock = () => "2026-12-09T10:00:00.000Z";

it("applies the four migrations to an empty database, then has nothing left to do", () => {
  const db = openDb();
  expect(migrate(db, dir, { now: clock })).toEqual([1, 2, 3, 4]);
  expect(migrate(db, dir, { now: clock })).toEqual([]);
  expect(runSql(db, "SELECT version, name FROM schema_migrations ORDER BY version")).toEqual([
    { version: 1, name: "0001_create_customers.sql" },
    { version: 2, name: "0002_create_orders.sql" },
    { version: 3, name: "0003_add_order_note.sql" },
    { version: 4, name: "0004_add_order_currency.sql" },
  ]);
});

it("0004 fills in the currency of every existing order", () => {
  const db = openDb();
  for (const name of ["0001_create_customers", "0002_create_orders", "0003_add_order_note"])
    db.exec(readFileSync(`${dir}/${name}.sql`, "utf8"));
  loadSeed(db);
  db.exec(readFileSync(`${dir}/0004_add_order_currency.sql`, "utf8"));
  expect(runSql(db, "SELECT order_id, currency FROM orders ORDER BY order_id")).toEqual([
    { order_id: 1, currency: "GBP" },
    { order_id: 2, currency: "USD" },
    { order_id: 3, currency: "EUR" },
    { order_id: 4, currency: "GBP" },
    { order_id: 5, currency: "EUR" },
    { order_id: 6, currency: "USD" },
  ]);
});
