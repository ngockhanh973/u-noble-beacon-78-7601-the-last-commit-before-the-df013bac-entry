// The Last Commit Before the Lights Go Out — one line, one program.
//
// What this does: it reads the single commit line out of entry.txt
// (the file beside this one) and writes it, byte for byte, to the
// output directory the platform names, as entry.txt. The grader runs
// this twice; both runs must leave the same bytes behind.
//
// The gate the bounty seals is checked here before anything is
// written: the text must be UTF-8, 1 to 120 characters, and not only
// white space. A line that fails the gate fails loudly on stderr
// with exit code 1 instead of scoring silently as invalid.
//
// The words themselves live in entry.txt, not in this file, so the
// code only moves bytes and never invents the message.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The folder this file sits in, so entry.txt is found no matter which
// directory the grader starts the program from.
const here = dirname(fileURLToPath(import.meta.url));

// The grader reads everything left here. MAKEFUN_OUTPUT_DIR is set by
// the platform; locally it falls back to the conventional /output.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function main(): number {
  let raw: string;
  try {
    raw = readFileSync(join(here, "entry.txt"), "utf8");
  } catch (err) {
    console.error(`cannot read entry.txt: ${(err as Error).message}`);
    return 1;
  }

  // One line only: strip the trailing newline the text file carries,
  // and refuse anything that is not exactly one line of text.
  const text = raw.replace(/\r?\n$/, "");
  if (text.includes("\n") || text.includes("\r")) {
    console.error("entry.txt must hold exactly one line");
    return 1;
  }
  if (text.length < 1 || text.length > 120) {
    console.error(`entry is ${text.length} characters, need 1-120`);
    return 1;
  }
  if (text.trim().length === 0) {
    console.error("entry is only white space");
    return 1;
  }

  // No trailing newline on the delivered file, on purpose: the gate
  // counts characters, so the output is exactly the line's own 54,
  // nothing added by the file format.
  try {
    mkdirSync(outputDir, { recursive: true });
    writeFileSync(join(outputDir, "entry.txt"), text, "utf8");
  } catch (err) {
    console.error(`cannot write entry.txt: ${(err as Error).message}`);
    return 1;
  }

  // Read it back and confirm the delivered bytes are exactly the line
  // we validated, so a partial write can never pass quietly.
  const delivered = readFileSync(join(outputDir, "entry.txt"), "utf8");
  if (delivered !== text) {
    console.error("verify failed: output does not match the entry line");
    return 1;
  }

  console.log(`wrote entry.txt (${text.length} characters)`);
  return 0;
}

process.exit(main());
