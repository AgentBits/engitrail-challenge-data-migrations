/** Why the runner refused to go on. The README says when each one happens. */
export type MigrationFailure =
  "bad-name" | "duplicate" | "empty" | "missing" | "checksum" | "out-of-order" | "failed";

export class MigrationError extends Error {
  readonly reason: MigrationFailure;
  /** The migration's version, or null when the problem isn't about one version. */
  readonly version: number | null;

  constructor(reason: MigrationFailure, version: number | null, message: string) {
    super(message);
    this.name = "MigrationError";
    this.reason = reason;
    this.version = version;
  }
}
