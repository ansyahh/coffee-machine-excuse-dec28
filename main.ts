// The coffee machine explains itself: this program writes its one-line
// Monday excuse to /output/entry.txt for the make.fun bounty gate
// (UTF-8 text, 1-160 characters, a single line, nothing else).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_CHARS = 160;

// The excuse is built from the machine's own parts, in the order the
// morning hits them: the beans organise, the grinder stalls on the
// paperwork, and the espresso the human is waiting for is the casualty.
// Review pass: the first draft opened with a filler "Sorry" and left
// Monday only implied by the weekend; naming Monday up front ties the
// excuse to the brief's first judging criterion.
const SETUP = "It's Monday, the beans unionized over the weekend";
const STALL = "my grinder is still counting the ballots";
const PAYOFF = "and your espresso is pending ratification";

function composeExcuse(): string {
  return `${SETUP}, ${STALL}, ${PAYOFF}.`;
}

function checkExcuse(line: string): void {
  const problems: string[] = [];
  const length = [...line].length;
  if (length < 1 || length > MAX_CHARS) {
    problems.push(`length ${length} outside 1-${MAX_CHARS}`);
  }
  if (/[\r\n]/.test(line)) {
    problems.push("line contains a line break");
  }
  if (line.trim() !== line || line.includes("  ")) {
    problems.push("line is padded or double-spaced");
  }
  // The judge brief wants the machine's own voice, not an office
  // worker's: at least two of its working parts must be named.
  const parts = ["beans", "grinder", "espresso", "steam", "drip"];
  const named = parts.filter((part) => line.includes(part));
  if (named.length < 2) {
    problems.push(`only ${named.length} machine parts named`);
  }
  // The bounty is specifically a Monday excuse, so Monday must be
  // named explicitly rather than merely implied by the weekend.
  if (!line.includes("Monday")) {
    problems.push('line does not mention "Monday" explicitly');
  }
  // The entry is one sentence, so it must end with exactly one
  // full stop as its sole terminator: no missing, doubled, or
  // earlier full stops that would split it into multiple sentences.
  const fullStops = [...line].filter((char) => char === ".").length;
  if (!line.endsWith(".") || fullStops !== 1) {
    problems.push(
      `line must end with exactly one full stop, found ${fullStops}`,
    );
  }
  if (problems.length > 0) {
    throw new Error(`invalid coffee machine excuse: ${problems.join("; ")}`);
  }
}

function main(): void {
  const line = composeExcuse();
  checkExcuse(line);
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, line, "utf8");
  const written = readFileSync(OUTPUT_PATH, "utf8");
  if (written !== line) {
    throw new Error("written entry does not match the composed excuse");
  }
  console.log(`wrote ${[...line].length} characters to ${OUTPUT_PATH}`);
}

main();
