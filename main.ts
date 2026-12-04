// The Router's Alibi — make.fun entry (program/v1, Node 22+).
// Writes one original one-line excuse, in the router's own voice, to
// /output/entry.txt (or $MAKEFUN_OUTPUT). The gate, per the kit's
// RULES.txt: UTF-8 text, 1 to 140 characters, not only whitespace.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

// The line, written fresh for this bounty. The joke's turn: the router
// does not blame the weather, the microwave or the ISP — it confesses
// it dropped the call out of stage fright, because after five years of
// silently serving the household, nobody has ever once asked the router
// a question of its own.
const ALIBI =
  "I cut out during your job interview because I panicked \u2014 five years in your living room and nobody's ever asked me a question.";

const GATE = { minChars: 1, maxChars: 140 } as const;
const DEFAULT_OUTPUT = "/output/entry.txt";

// Returns every gate problem found in `text`, or an empty list when it
// passes. Characters are counted as code points, so an astral-plane
// character counts once, matching how the gate measures the file.
function gateProblems(text: string): string[] {
  const problems: string[] = [];
  const chars = [...text];
  if (chars.length < GATE.minChars) problems.push("entry is empty");
  if (chars.length > GATE.maxChars) {
    problems.push(`entry is ${chars.length} characters, over the ${GATE.maxChars} limit`);
  }
  if (text.trim().length === 0) problems.push("entry is only whitespace");
  if (text.includes("\n") || text.includes("\r")) {
    problems.push("entry must be a single line");
  }
  // No control characters: the file is meant to be read aloud by a judge.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(text)) {
    problems.push("entry contains control characters");
  }
  return problems;
}

// Where the entry goes. MAKEFUN_OUTPUT names the file itself when it
// ends in .txt, otherwise the directory holding entry.txt;
// MAKEFUN_OUTPUT_DIR names that directory directly and wins over a
// directory-style MAKEFUN_OUTPUT. Without either, the grader's
// /output/entry.txt is used.
function outputPath(): string {
  const dirOverride = process.env.MAKEFUN_OUTPUT_DIR;
  if (dirOverride) return resolve(join(dirOverride, "entry.txt"));
  const override = process.env.MAKEFUN_OUTPUT;
  if (!override) return DEFAULT_OUTPUT;
  return override.endsWith(".txt") ? resolve(override) : resolve(join(override, "entry.txt"));
}

function main(): void {
  const problems = gateProblems(ALIBI);
  if (problems.length > 0) {
    for (const problem of problems) console.error(`gate failed: ${problem}`);
    process.exit(1);
  }
  const path = outputPath();
  mkdirSync(dirname(path), { recursive: true });
  // Exactly the line: UTF-8, no trailing newline.
  writeFileSync(path, ALIBI, "utf8");
  // Read it back and confirm the bytes on disk are the line, so a
  // silent encoding or newline change fails here, not at grading.
  // Compare bytes, not just the decoded string, so a UTF-8 encoding
  // difference (e.g. a normalised dash) is caught too.
  const onDisk = readFileSync(path);
  const expected = Buffer.from(ALIBI, "utf8");
  if (!onDisk.equals(expected)) {
    console.error("gate failed: written file does not match the entry line");
    process.exit(1);
  }
  const roundTripped = gateProblems(onDisk.toString("utf8"));
  if (roundTripped.length > 0) {
    for (const problem of roundTripped) console.error(`gate failed: ${problem}`);
    process.exit(1);
  }
  console.log(`wrote ${path} (${[...ALIBI].length} chars)`);
}

main();
