// v2: full rewrite. Validates the line against the gate, writes it to the output
// directory (MAKEFUN_OUTPUT_DIR locally, /output at make.fun's runs), reads it
// back and refuses to report success unless the bytes on disk are exactly the line.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { LINE } from "./excuse.ts";

const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const file = `${out}/entry.txt`;

function fail(msg: string): never {
  console.error(`refused: ${msg}`);
  process.exit(1);
}

const chars = Array.from(LINE);
if (chars.length < 1 || chars.length > 140) fail(`length ${chars.length} outside 1..140`);
if (/^\s+$/.test(LINE)) fail("the line is only white space");
if (/[\u0000-\u001f\u007f]/.test(LINE)) fail("the line holds a control character");

mkdirSync(out, { recursive: true });
writeFileSync(file, LINE, "utf8");

const back = readFileSync(file, "utf8");
if (back !== LINE) fail("the read-back text differs from the line");

const sha = createHash("sha256").update(LINE, "utf8").digest("hex");
console.log(`wrote ${file}: ${chars.length} chars, sha256 ${sha}`);