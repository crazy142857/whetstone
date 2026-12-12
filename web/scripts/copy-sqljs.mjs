// Copies sql.js's browser build into public/sqljs/ (git-ignored), so Write
// the Query can load it from our own origin. Runs before `npm run build`
// and `npm run dev`, and in the Dockerfile before `next build`.
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const dist = path.dirname(require.resolve("sql.js/dist/sql-wasm.js"));
mkdirSync("public/sqljs", { recursive: true });
for (const f of ["sql-wasm.js", "sql-wasm.wasm"]) copyFileSync(path.join(dist, f), path.join("public/sqljs", f));
console.log("sql.js copied to public/sqljs/");
