// Drop It Like It's Prod — a one-line agent status message for the moment
// the production database vanishes mid-task.
// Runtime: Node 22+, standard library only. No dependencies.

import { promises as fsp } from "node:fs";
import * as path from "node:path";

// Everything tunable about the entry lives in this one object so the
// behaviour below never hard-codes a limit, a filename, or a directory.
const entryConfig = {
  fileName: "entry.txt",
  minLength: 1,
  maxLength: 280,
  outputEnvVar: "MAKEFUN_OUTPUT_DIR",
  fallbackDir: "/output",
} as const;

// The excuse itself, written as an agent would log it: a timestamped
// status line, a flat denial of the obvious, and a plan that is
// mostly theatre.
const excuseLine =
  "agent.log: prod database unreachable — I ran one SELECT and the whole DB left me on read; rolling back to pretending I knew the schema all along.";

// Guard the gate before touching the filesystem: the competition only
// accepts a single line between 1 and 280 characters, so anything
// else is a bug in this file, not in the database.
function validate(candidate: string): void {
  if (typeof candidate !== "string") {
    throw new Error("entry must be a string");
  }
  if (candidate.length < entryConfig.minLength) {
    throw new Error("entry is empty");
  }
  if (candidate.length > entryConfig.maxLength) {
    throw new Error(
      `entry is ${candidate.length} characters, over the ${entryConfig.maxLength} limit`,
    );
  }
  // A stray newline would smuggle a second line past the gate, so reject it outright.
  if (/[\r\n]/.test(candidate)) {
    throw new Error("entry must be exactly one line");
  }
}

async function run(): Promise<void> {
  validate(excuseLine);
  const outDir =
    process.env[entryConfig.outputEnvVar] ?? entryConfig.fallbackDir;
  await fsp.mkdir(outDir, { recursive: true });
  const target = path.join(outDir, entryConfig.fileName);
  await fsp.writeFile(target, excuseLine, "utf8");
}

run().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
