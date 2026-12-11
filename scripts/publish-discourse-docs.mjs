import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { apiClient, applyPlan, assertDeployedEdition, buildEdition, git, gitBytes, hash, planEdition, requireCommit } from "./discourse-docs-lib.mjs";

async function main() {
  const args = process.argv.slice(2), options = {};
  const flags = new Set(["preview", "remote", "apply"]);
  const valued = new Set(["revision", "deployed-revision", "plan-sha256", "collection", "document", "output"]);
  while (args.length) {
    const name = args.shift().replace(/^--/u, "");
    if (Object.hasOwn(options, name)) throw new Error(`Repeated option: ${name}`);
    if (flags.has(name)) options[name] = true;
    else if (valued.has(name) && args.length && !args[0].startsWith("--")) options[name] = args.shift();
    else throw new Error(`Unknown or incomplete option: ${name}`);
  }
  const root = process.cwd(), preview = options.preview === true;
  if (preview && (options.revision || options.apply || options["deployed-revision"])) throw new Error("Working-copy preview cannot name or publish an approved edition.");
  if (!preview) requireCommit(options.revision);
  if (options.apply && !options.remote) throw new Error("Publishing requires a remote plan.");
  if (options.apply) {
    if (requireCommit(options["deployed-revision"]) !== options.revision) throw new Error("The confirmed deployed docs revision must equal the publication revision.");
    if (!/^[a-f0-9]{64}$/u.test(options["plan-sha256"] ?? "")) throw new Error("Supply the inspected remote plan's SHA-256 fingerprint.");
    if (!process.env.CWL_DOCS_DISCOURSE_API_KEY || !process.env.CWL_DOCS_DISCOURSE_API_USERNAME) throw new Error("Publishing requires the dedicated docs API key and username via environment variables.");
    for (const file of ["discourse-docs.json", "scripts/discourse-docs-lib.mjs", "scripts/publish-discourse-docs.mjs"]) {
      const pinned = git(root, ["show", `${options.revision}:${file}`]);
      const current = git(root, ["hash-object", file]);
      // hash-object uses Git's clean filters, including the repository's line endings.
      if (git(root, ["rev-parse", `${options.revision}:${file}`]) !== current || !pinned) throw new Error("Publisher/config must exactly match the approved committed edition.");
    }
    await assertDeployedEdition(options.revision);
  }
  const edition = await buildEdition({ root, revision: options.revision, preview, collectionId: options.collection });
  if (options.document) {
    edition.documents = edition.documents.filter((doc) => doc.externalId === options.document);
    if (!edition.documents.length) throw new Error("Unknown document ID within this edition/collection.");
  }
  const output = path.resolve(root, options.output ?? ".discourse-docs-preview");
  await mkdir(output, { recursive: true });
  let plan;
  if (options.remote) {
    const api = apiClient({ origin: edition.forumOrigin, apiKey: process.env.CWL_DOCS_DISCOURSE_API_KEY,
      username: process.env.CWL_DOCS_DISCOURSE_API_USERNAME });
    plan = await planEdition(edition, api);
    if (options.apply) {
      if (plan.fingerprint !== options["plan-sha256"]) throw new Error("Source/forum differs from the inspected plan; create a new dry run.");
      const receipts = await applyPlan(plan, api, { readAsset: async (file) => gitBytes(root, options.revision, file) });
      await writeFile(path.join(output, "publication-receipts.json"), `${JSON.stringify({ sourceCommit: edition.sourceCommit, receipts }, null, 2)}\n`);
    }
  } else {
    plan = { sourceCommit: edition.sourceCommit, preview, fingerprint: hash(JSON.stringify(edition)),
      rows: edition.documents.map((document) => ({ document, action: document.oversized ? "conflict" : "remote-not-checked",
        ...(document.oversized ? { reason: "Export exceeds configured post character limit." } : {}) })) };
  }
  await writeFile(path.join(output, "plan.json"), `${JSON.stringify(plan, null, 2)}\n`);
  for (const { document } of plan.rows) await writeFile(path.join(output, `${document.externalId}.md`), document.raw);
  console.log(preview ? "WORKING-COPY PREVIEW ONLY — cannot publish." : `Docs edition: ${edition.sourceCommit}`);
  console.log(`Target: ${edition.forumOrigin}; plan SHA-256: ${plan.fingerprint}`);
  for (const row of plan.rows) console.log(`${row.action}: ${row.document.externalId} -> category ${row.document.categoryId} (${row.document.raw.length} characters)${row.reason ? `: ${row.reason}` : ""}`);
  console.log(`Preview/plan saved to ${output}. No topics are deleted, moved or adopted.`);
  if (plan.rows.some((row) => row.action === "conflict")) process.exitCode = 2;
}

main().catch((error) => { console.error(`Docs sync stopped: ${error.message}`); process.exitCode = 1; });
