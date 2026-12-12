// Every unit test file is in `npm test`: node --test skips a listed file
// that doesn't exist without failing, and a file missing from the list
// never runs.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";

test("suite: npm test lists every unit test file, and each exists", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url)));
  const listed = pkg.scripts.test.match(/tests\/[\w-]+\.test\.mjs/g);
  for (const f of listed) assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), `${f} is listed but missing`);
  const files = readdirSync(new URL(".", import.meta.url)).filter((f) => f.endsWith(".test.mjs"));
  for (const f of files) assert.ok(listed.includes(`tests/${f}`), `tests/${f} isn't in npm test`);
});
