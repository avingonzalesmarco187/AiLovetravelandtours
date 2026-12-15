/*
  Changes the manager PIN for the Management only area of the AiLove System.

  Usage: npm run pin:set

  The script asks for the new 6-digit PIN twice without showing it, then writes only the hashed
  value to ailovebookingforecast/src/lib/managementPin.ts. The PIN itself is never stored.
*/
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const FILE = fileURLToPath(
  new URL("../ailovebookingforecast/src/lib/managementPin.ts", import.meta.url),
);

/* Lines typed so far, and the prompt waiting for the next one. */
const lines = [];
let typed = "";
let waiting = null;
let lastChar = "";

function onData(chunk) {
  for (const char of chunk.toString("utf8")) {
    const previous = lastChar;
    lastChar = char;
    if (char === "\u0003") {
      process.stdout.write("\nCancelled. The PIN was not changed.\n");
      process.exit(1);
    }
    if (char === "\r" || char === "\n") {
      /* Windows sends Enter as \r\n, which should count as one line. */
      if (char === "\n" && previous === "\r") continue;
      process.stdout.write("\n");
      lines.push(typed);
      typed = "";
      if (waiting) {
        const resolve = waiting;
        waiting = null;
        resolve(lines.shift());
      }
      continue;
    }
    if (char === "\u007f" || char === "\b") {
      if (typed) {
        typed = typed.slice(0, -1);
        process.stdout.write("\b \b");
      }
      continue;
    }
    typed += char;
    process.stdout.write("•");
  }
}

/* Prompts for an answer and reads it without echoing the digits. */
function askHidden(question) {
  process.stdout.write(question);
  if (lines.length > 0) return Promise.resolve(lines.shift());
  return new Promise((resolve) => {
    waiting = resolve;
  });
}

if (process.stdin.isTTY) process.stdin.setRawMode(true);
process.stdin.on("data", onData);

const pin = await askHidden("New 6-digit manager PIN: ");
if (!/^\d{6}$/.test(pin)) {
  console.error("The PIN must be exactly 6 digits. The PIN was not changed.");
  process.exit(1);
}
const again = await askHidden("Type it again: ");
if (again !== pin) {
  console.error("The two PINs don't match. The PIN was not changed.");
  process.exit(1);
}

const hash = createHash("sha256").update(`ailove-sales:${pin}`).digest("hex");
const source = readFileSync(FILE, "utf8");
const pattern = /(export const MANAGEMENT_PIN_HASH =\s*")[^"]*(")/;
if (!pattern.test(source)) {
  console.error("Couldn't find MANAGEMENT_PIN_HASH in managementPin.ts. The PIN was not changed.");
  process.exit(1);
}
writeFileSync(
  FILE,
  source.replace(pattern, (_, start, end) => `${start}${hash}${end}`),
);
if (process.stdin.isTTY) process.stdin.setRawMode(false);
process.stdin.pause();
console.log("Manager PIN changed. Refresh the AiLove System and use the new PIN.");
