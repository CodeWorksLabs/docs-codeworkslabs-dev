import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const docsEditBase = "https://github.com/CodeWorksLabs/docs-codeworkslabs-dev/edit/main/";
const { sourceCommit } = JSON.parse(await readFile(new URL(
  "../src/content/docs/brand-navigation/source/brand-navigation-docs-source.json",
  import.meta.url,
), "utf8"));

async function builtPage(route) {
  return readFile(new URL(`../dist/${route}index.html`, import.meta.url), "utf8");
}

function editLinks(html) {
  return [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gu)]
    .filter(([, , contents]) => contents.replace(/<[^>]*>/gu, "").trim() === "Edit page")
    .map(([, href]) => href);
}

for (const [route, sourcePath] of [
  ["analytics-trial/", "src/content/docs/analytics-trial.mdx"],
  ["analytics-trial/next/", "src/content/docs/analytics-trial/next.md"],
  ["brand-navigation/", "src/content/docs/brand-navigation/index.md"],
  ["astro-bluesky-comments/", "src/content/docs/astro-bluesky-comments.md"],
  ["astro-bluesky-comments/availability/", "src/content/docs/astro-bluesky-comments/availability.md"],
  ["astro-bluesky-comments/configuration/", "src/content/docs/astro-bluesky-comments/configuration.md"],
  ["astro-bluesky-comments/getting-started/", "src/content/docs/astro-bluesky-comments/getting-started.md"],
  ["astro-bluesky-comments/operator-guide/", "src/content/docs/astro-bluesky-comments/operator-guide.md"],
  ["astro-bluesky-comments/starlight/", "src/content/docs/astro-bluesky-comments/starlight.md"],
  ["astro-bluesky-comments/troubleshooting/", "src/content/docs/astro-bluesky-comments/troubleshooting.md"],
]) {
  test(`${route} edits the exact local docs source`, async () => {
    assert.deepEqual(editLinks(await builtPage(route)), [docsEditBase + sourcePath]);
  });
}

// Current v4 copies are maintained in the docs repository. Their imported
// source notices retain the upstream paths, including renamed/root files.
for (const [slug, upstreamPath] of [
  ["administrator-guide", "docs/USER_GUIDE.md"],
  ["product-scope", "docs/SCOPE.md"],
  ["architecture", "docs/ARCHITECTURE.md"],
  ["testing-record", "docs/TESTING.md"],
  ["migration-record", "docs/MIGRATION.md"],
  ["complete-changelog", "CHANGELOG.md"],
  ["security-policy", "SECURITY.md"],
  ["attribution", "docs/ATTRIBUTION.md"],
  ["provenance", "docs/PROVENANCE.md"],
]) {
  test(`Brand Navigation ${slug} preserves its edit and provenance destinations`, async () => {
    const html = await builtPage(`brand-navigation/source/${slug}/`);
    assert.deepEqual(editLinks(html), [
      `${docsEditBase}src/content/docs/brand-navigation/source/${slug}.md`,
    ]);
    assert.ok(html.includes(`href="https://github.com/CodeWorksLabs/brand-navigation/blob/${sourceCommit}/${upstreamPath}"`));
  });
}

for (const route of [
  "",
  "astro-analytics/",
]) {
  test(`${route || "/"} keeps editing disabled by frontmatter`, async () => {
    assert.deepEqual(editLinks(await builtPage(route)), []);
  });
}

for (const [slug, sourcePath] of [
  ["", "index.md"],
  ["getting-started", "getting-started.md"],
  ["configuration", "configuration.md"],
  ["api-reference", "api-reference.md"],
  ["events", "events.md"],
  ["verification-and-troubleshooting", "verification-and-troubleshooting.md"],
  ["starlight", "starlight.md"],
  ["runtime-and-safety", "runtime-and-safety.md"],
  ["development", "development.md"],
  ["versioning-and-releases", "versioning-and-releases.md"],
  ["build-updates", "build-updates.md"],
  ["release-notes", "release-notes.md"],
]) {
  const route = `analytics-for-astro/${slug ? `${slug}/` : ""}`;
  test(`${route} edits its exact local Analytics source`, async () => {
    assert.deepEqual(editLinks(await builtPage(route)), [
      `${docsEditBase}src/content/docs/analytics-for-astro/${sourcePath}`,
    ]);
  });
}
