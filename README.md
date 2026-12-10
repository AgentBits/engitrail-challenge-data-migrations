# EngiTrail data challenge: A safe migration runner

A practice challenge from the [EngiTrail](https://engitrail.com) data track. Level: **Intermediate**.
Interview type: **coding**.

## The problem

A small shop changes its database with SQL files in `migrations/`, and until now someone ran them
by hand. Last week a file was run twice, another was edited after it had already run in
production (so production and every new copy of the database now differ), and a half-finished
migration left a table created but its data never copied. The team wants a runner that makes
those mistakes impossible, and then needs one real migration written with it.

**Part 1: the runner.** Build `readMigrations` in `src/migration-files.ts` and `migrate` in
`src/migrate.ts`.

Files:

- A migration is a file in the folder named `<version>_<anything>.sql`, where `<version>` is
  digits: `0007_add_index.sql` is version 7. Leading zeros don't matter, and versions are sorted
  as **numbers**, so `2_b.sql` runs before `10_a.sql`.
- Files that don't end in `.sql` (a `README.md`, say) are ignored.
- A `.sql` file whose name doesn't match (`fix.sql`, `v2_fix.sql`) is a `bad-name` error.
- Two files with the same version number (`0002_a.sql` and `2_b.sql`) are a `duplicate` error.
- A file with no SQL in it, only comments or spaces, is an `empty` error.

The `schema_migrations` table (create it if it isn't there):

| Column       | Holds                                                                        |
| ------------ | ---------------------------------------------------------------------------- |
| `version`    | `INTEGER PRIMARY KEY`, the migration's version                               |
| `name`       | `TEXT NOT NULL`, the whole file name, such as `0007_add_index.sql`           |
| `checksum`   | `TEXT NOT NULL`, `checksum(text)` from `src/checksum.ts`: the file's SHA-256 |
| `applied_at` | `TEXT NOT NULL`, what `options.now()` returned when it was applied           |

What `migrate(db, dir, { now })` does:

1. **Check before running anything.** For every row already in `schema_migrations`: if no file has
   that version, refuse with `missing`; if the file's checksum differs from the recorded one (even
   by one space or newline), refuse with `checksum`. A file renamed with the same version and the
   same text is fine. If a version that hasn't been applied is lower than the highest applied
   version, refuse with `out-of-order`. Any problem with the files themselves (`bad-name`,
   `duplicate`, `empty`) also refuses. When it refuses, nothing is applied.
2. **Apply each pending migration in version order, each in its own transaction:** `BEGIN`, run the
   file, insert its row into `schema_migrations`, `COMMIT`.
3. **If a migration fails,** `ROLLBACK` so none of it stays (no half-made table, no half-changed
   data, no `schema_migrations` row), stop, and throw a `failed` error with that version. The
   migrations applied before it in the same run stay applied. Fix the file and run again: it
   carries on from the failed one.
4. **Return** the versions it applied in this run, in order. Nothing to do returns `[]` and changes
   nothing, so running it again is always safe.

Every refusal or failure throws a `MigrationError` (`src/errors.ts`) with its `reason` and, when it
is about one migration, its `version` (otherwise `null`).

**Part 2: the migration.** Finance now needs every order's currency. Write
`migrations/0004_add_order_currency.sql` to add `orders.currency` to a table that is already full:

- `currency` is `TEXT NOT NULL`, one of `GBP`, `USD`, `EUR`, with **no default**: an insert that
  leaves it out must fail, so no new order can forget it.
- Fill it in for every existing order from the customer's `country`: `GB` paid `GBP`, `US` paid
  `USD`, and every other country paid `EUR`.
- Everything else stays as it was: the same columns in the same order (`order_id`, `customer_id`,
  `ordered_at`, `total_cents`, `note`), then `currency` last; every order's values; the foreign key
  to `customers`; and an index on `orders(customer_id)`.

SQLite's `ALTER TABLE ... ADD COLUMN` can't add a `NOT NULL` column without a default. The usual
way round it is to build a new table, copy the rows across, drop the old table and rename the new
one, then create its indexes again. The runner runs the file inside its transaction, so don't put
`BEGIN` or `COMMIT` in it.

**Foreign keys:** SQLite only enforces `REFERENCES` when the connection runs
`PRAGMA foreign_keys = ON`, and the setting isn't saved in the database. `openDb()` in `src/db.ts`
turns it on for every connection.

## Constraints

- Use only Node's built-ins (`node:fs`, `node:path`, `node:sqlite`); no new packages.
- Don't change `src/db.ts`, `src/checksum.ts`, `src/errors.ts`, migrations 0001 to 0003 or the
  tests.
- Use the `now` you're given for `applied_at`, never the real clock when one is passed.
- Each migration runs in its own transaction; a failure undoes all of that migration and nothing
  before it.
- When the runner refuses, it applies nothing and records nothing.

## Done means

- Migrations run in version-number order, each recorded with its file name, checksum and time.
- Running again applies nothing; a new file is applied on the next run.
- A changed or missing applied file, a pending version older than an applied one, a bad name, a
  duplicate version and an empty file are each refused before anything runs.
- A failing migration is rolled back completely, the run stops, and a later run picks up from it.
- 0004 adds a `NOT NULL` currency with no default, filled in from each customer's country, and
  keeps every other column, value, the foreign key and the `customer_id` index.
- The starter tests and the template's own tests pass, and `npm run typecheck` is clean.

## Getting started

New to this? You need [Node.js](https://nodejs.org) 22.18 or newer. Then:

```sh
npm ci
npm test            # the starter tests fail until you build the runner and write 0004
npm run typecheck
```

1. On GitHub, click **Use this template** to make your own copy of this repository.
2. In EngiTrail, open the challenge and connect your copy.
3. Plan your approach on the challenge's Plan board, then build it on the branch EngiTrail
   creates and open a pull request.

When you submit, EngiTrail runs these tests plus extra checks of the same rules on the commit you
submit. Their code isn't shown, so build to the rules above rather than to the tests.
