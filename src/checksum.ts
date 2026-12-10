import { createHash } from "node:crypto";

/** The SHA-256 of a migration file's exact text, as 64 lower-case hex characters. */
export function checksum(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}
