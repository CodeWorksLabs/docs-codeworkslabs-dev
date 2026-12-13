import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cp, copyFile, mkdir, mkdtemp, readFile, readdir, rm, unlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";

import { rewriteLinks } from "../scripts/analytics-docs-links.mjs";

const siteRoot = process.cwd();
const verifier = path.join(siteRoot, "scripts/sync-analytics-for-astro-docs.mjs");
const manifestName = "analytics-docs-source.json";
const generatedDirectory = "src/content/docs/analytics-for-astro";

const hash = (value) => createHash("sha256").update(value).digest("hex");

async function fixture() {
  const root = await mkdtemp(path.join(os.tmpdir(), "analytics-docs-test-"));
  await mkdir(path.join(root, "src/content/docs"), { recursive: true });
  await cp(path.join(siteRoot, generatedDirectory), path.join(root, generatedDirectory), { recursive: true });
  await copyFile(path.join(siteRoot, manifestName), path.join(root, manifestName));
  return root;
}

function verify(root) {
  return spawnSync(process.execPath, [verifier, "--root", root], {
    cwd: siteRoot,
    encoding: "utf8",
  });
}

async function expectRejected(mutator, pattern) {
  const root = await fixture();
  try {
    await mutator(root);
    const result = verify(root);
    assert.notEqual(result.status, 0, `verifier unexpectedly succeeded:\n${result.stdout}`);
    assert.match(`${result.stdout}\n${result.stderr}`, pattern);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

test("ordinary Analytics documentation verification is read-only", async () => {
  const manifest = JSON.parse(await readFile(path.join(siteRoot, manifestName), "utf8"));
  const paths = [manifestName, ...manifest.files.map(({ path: filePath }) => filePath)];
  const before = Object.fromEntries(await Promise.all(paths.map(async (filePath) => [
    filePath,
    hash(await readFile(path.join(siteRoot, filePath))),
  ])));
  const result = verify(siteRoot);
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  const after = Object.fromEntries(await Promise.all(paths.map(async (filePath) => [
    filePath,
    hash(await readFile(path.join(siteRoot, filePath))),
  ])));
  assert.deepEqual(after, before);
});

test("verifier rejects extra, missing, tampered, reordered, mismatched, and malformed members", async (t) => {
  await t.test("extra generated page", () => expectRejected(
    (root) => writeFile(path.join(root, generatedDirectory, "unmanifested.md"), "# Extra\n"),
    /generated page set is invalid/,
  ));
  await t.test("missing generated page", () => expectRejected(
    (root) => unlink(path.join(root, generatedDirectory, "events.md")),
    /generated page set is invalid/,
  ));
  await t.test("missing guide frontmatter", () => expectRejected(
    (root) => writeFile(path.join(root, generatedDirectory, "events.md"), "# Tampered\n"),
    /documentation edit URL is invalid/,
  ));
  await t.test("reordered manifest members", () => expectRejected(async (root) => {
    const manifestPath = path.join(root, manifestName);
    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    [manifest.files[0], manifest.files[1]] = [manifest.files[1], manifest.files[0]];
    await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  }, /manifest file entry is invalid/));
  await t.test("path-mismatched manifest member", () => expectRejected(async (root) => {
    const manifestPath = path.join(root, manifestName);
    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    manifest.files[0].path = manifest.files[1].path;
    await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  }, /manifest file entry is invalid/));
  await t.test("malformed manifest", () => expectRejected(
    (root) => writeFile(path.join(root, manifestName), "{}\n"),
    /manifest identity is invalid/,
  ));
});

test("fixture contains exactly the twelve generated files claimed by the manifest", async () => {
  const manifest = JSON.parse(await readFile(path.join(siteRoot, manifestName), "utf8"));
  const names = (await readdir(path.join(siteRoot, generatedDirectory))).sort();
  const claimed = manifest.files.map(({ path: filePath }) => path.basename(filePath)).sort();
  assert.equal(names.length, 12);
  assert.deepEqual(names, claimed);
});

test("every maintained page declares its exact CWL Edit page URL", async () => {
  const manifest = JSON.parse(await readFile(path.join(siteRoot, manifestName), "utf8"));
  assert.equal(manifest.maintenanceMode, "docs-repository");
  assert.equal(manifest.authoringRepository, "CodeWorksLabs/docs-codeworkslabs-dev");
  for (const { path: sourcePath } of manifest.files) {
    const filename = path.basename(sourcePath);
    const page = await readFile(path.join(siteRoot, generatedDirectory, filename), "utf8");
    const header = /^---\n([\s\S]*?)\n---\n/u.exec(page);
    assert.ok(header, filename);
    assert.deepEqual(header[1].split("\n").filter((line) => /^\s*editUrl\s*:/u.test(line)), [
      `editUrl: https://github.com/CodeWorksLabs/docs-codeworkslabs-dev/edit/main/${sourcePath}`,
    ], filename);
  }
});

test("maintained body edits do not rewrite or invalidate historical import hashes", async () => {
  const root = await fixture();
  try {
    const manifestPath = path.join(root, manifestName);
    const before = await readFile(manifestPath, "utf8");
    const pagePath = path.join(root, generatedDirectory, "events.md");
    const updated = `${await readFile(pagePath, "utf8")}\n## Maintained clarification\n\nA docs-repository wording change.\n`;
    await writeFile(pagePath, updated);
    const result = verify(root);
    assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
    assert.equal(await readFile(manifestPath, "utf8"), before);
    assert.equal(await readFile(pagePath, "utf8"), updated);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("maintained mode rejects product imports before changing any guide", async () => {
  const root = await fixture();
  try {
    const manifest = JSON.parse(await readFile(path.join(root, manifestName), "utf8"));
    const paths = [manifestName, ...manifest.files.map(({ path: filePath }) => filePath)];
    const before = await Promise.all(paths.map(async (file) => hash(await readFile(path.join(root, file)))));
    const result = spawnSync(process.execPath, [verifier, "unused-product-checkout"], { cwd: root, encoding: "utf8" });
    assert.notEqual(result.status, 0);
    assert.match(`${result.stdout}\n${result.stderr}`, /product re-import requires separately authorized source reconciliation/);
    assert.deepEqual(await Promise.all(paths.map(async (file) => hash(await readFile(path.join(root, file))))), before);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("maintained mode rejects unknown mode and authoring identities", async (t) => {
  for (const [field, value, pattern] of [
    ["maintenanceMode", "another-master", /maintenance mode is invalid/],
    ["authoringRepository", "CodeWorksLabs/astro-analytics", /authoring repository is invalid/],
  ]) {
    await t.test(field, () => expectRejected(async (root) => {
      const manifestPath = path.join(root, manifestName);
      const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
      manifest[field] = value;
      await writeFile(manifestPath, JSON.stringify(manifest));
    }, pattern));
  }
});

test("legacy import mode still rejects body drift against its manifest", async () => {
  const root = await fixture();
  try {
    const manifestPath = path.join(root, manifestName);
    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    delete manifest.maintenanceMode;
    delete manifest.authoringRepository;
    for (const file of manifest.files) {
      const filename = path.basename(file.path);
      const sourcePath = filename === "index.md" ? "docs/README.md"
        : filename === "release-notes.md" ? "CHANGELOG.md" : `docs/${filename}`;
      const pagePath = path.join(root, file.path);
      const page = (await readFile(pagePath, "utf8")).replace(/^editUrl: .*$/mu,
        `editUrl: https://github.com/CodeWorksLabs/astro-analytics/edit/main/${sourcePath}`);
      await writeFile(pagePath, page);
      file.sha256 = hash(page);
    }
    await writeFile(manifestPath, JSON.stringify(manifest));
    assert.equal(verify(root).status, 0);
    const pagePath = path.join(root, generatedDirectory, "events.md");
    await writeFile(pagePath, `${await readFile(pagePath, "utf8")}\nUnapproved legacy drift.\n`);
    const result = verify(root);
    assert.notEqual(result.status, 0);
    assert.match(`${result.stdout}\n${result.stderr}`, /documentation drift/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("verifier rejects wrong edit destinations even with matching manifest hashes", async (t) => {
  for (const [name, replacement] of [
    ["disabled editing", "editUrl: false"],
    ["wrong repository", "editUrl: https://github.com/CodeWorksLabs/brand-navigation/edit/main/docs/README.md"],
    ["wrong source filename", "editUrl: https://github.com/CodeWorksLabs/docs-codeworkslabs-dev/edit/main/src/content/docs/analytics-for-astro/overview.md"],
    ["pinned non-editable source view", "editUrl: https://github.com/CodeWorksLabs/docs-codeworkslabs-dev/blob/main/src/content/docs/analytics-for-astro/index.md"],
    ["missing edit field", ""],
    ["duplicate edit field", "editUrl: https://github.com/CodeWorksLabs/docs-codeworkslabs-dev/edit/main/src/content/docs/analytics-for-astro/index.md\neditUrl: false"],
  ]) {
    await t.test(name, () => expectRejected(async (root) => {
      const pagePath = path.join(root, generatedDirectory, "index.md");
      const page = (await readFile(pagePath, "utf8")).replace(/^editUrl: .*$/mu, replacement);
      await writeFile(pagePath, page);
      const manifestPath = path.join(root, manifestName);
      const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
      manifest.files[0].sha256 = hash(page);
      await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
    }, /documentation edit URL is invalid/));
  }
});

test("published links retain task-guide anchors and source-relative routes", () => {
  assert.equal(rewriteLinks("[Install](getting-started.md#1-install-the-package)"), "[Install](/analytics-for-astro/getting-started/#1-install-the-package)");
  assert.equal(rewriteLinks("[Versions](docs/versioning-and-releases.md)"), "[Versions](/analytics-for-astro/versioning-and-releases/)");
  assert.equal(rewriteLinks("[Changes](../CHANGELOG.md#earlier-alpha-development)"), "[Changes](/analytics-for-astro/release-notes/#earlier-alpha-development)");
  assert.equal(rewriteLinks("[Build](build-updates.md)"), "[Build](/analytics-for-astro/build-updates/)");
  assert.equal(rewriteLinks("[External](https://example.com/guide.md#intro)"), "[External](https://example.com/guide.md#intro)");
});
