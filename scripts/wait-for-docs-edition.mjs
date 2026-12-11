import { setTimeout as wait } from "node:timers/promises";
import { assertDeployedEdition, requireCommit } from "./discourse-docs-lib.mjs";

const revision = requireCommit(process.argv[2]);
let confirmed = false;
for (let attempt = 1; attempt <= 30; attempt++) {
  try { await assertDeployedEdition(revision); confirmed = true; break; }
  catch { console.log(`Waiting for exact clean docs deployment (${attempt}/30).`); }
  if (attempt < 30) await wait(10000);
}
if (!confirmed) throw new Error("Exact docs deployment was not confirmed; no forum publication.");
console.log(`Confirmed live docs edition ${revision}.`);
