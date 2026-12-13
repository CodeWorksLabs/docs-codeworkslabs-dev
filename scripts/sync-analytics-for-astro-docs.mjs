import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { rewriteLinks } from "./analytics-docs-links.mjs";

const sourceRef = "4ec87326317e46cd8e1b0f5059762f1336f8ca00";
const expectedCommit = "4ec87326317e46cd8e1b0f5059762f1336f8ca00";
const expectedVersion = "0.2.0";
const editBaseUrl = "https://github.com/CodeWorksLabs/astro-analytics/edit/main/";
const maintainedEditBaseUrl = "https://github.com/CodeWorksLabs/docs-codeworkslabs-dev/edit/main/";
const rootArgument = process.argv[2] === "--root" ? process.argv[3] : undefined;
if (process.argv[2] === "--root" && !rootArgument) throw new Error("Verification root is required.");
const siteRoot = rootArgument ?? process.cwd();
const suppliedSourceRoot = rootArgument ? undefined : process.argv[2];
const sourceManifestPath = join(siteRoot, "analytics-docs-source.json");
const currentManifest = JSON.parse(readFileSync(sourceManifestPath, "utf8"));
const maintained = currentManifest.maintenanceMode === "docs-repository";
if (currentManifest.maintenanceMode !== undefined && !maintained) {
  throw new Error("Analytics documentation maintenance mode is invalid.");
}
if (maintained && currentManifest.authoringRepository !== "CodeWorksLabs/docs-codeworkslabs-dev") {
  throw new Error("Analytics documentation authoring repository is invalid.");
}
if (maintained && suppliedSourceRoot) {
  throw new Error("Analytics guides are maintained in the CWL docs repository; product re-import requires separately authorized source reconciliation.");
}
const expectedPagePaths = [
  "src/content/docs/analytics-for-astro/index.md",
  "src/content/docs/analytics-for-astro/getting-started.md",
  "src/content/docs/analytics-for-astro/configuration.md",
  "src/content/docs/analytics-for-astro/api-reference.md",
  "src/content/docs/analytics-for-astro/events.md",
  "src/content/docs/analytics-for-astro/verification-and-troubleshooting.md",
  "src/content/docs/analytics-for-astro/starlight.md",
  "src/content/docs/analytics-for-astro/runtime-and-safety.md",
  "src/content/docs/analytics-for-astro/development.md",
  "src/content/docs/analytics-for-astro/versioning-and-releases.md",
  "src/content/docs/analytics-for-astro/build-updates.md",
  "src/content/docs/analytics-for-astro/release-notes.md",
];
const expectedSourcePaths = [
  "docs/README.md",
  "docs/getting-started.md",
  "docs/configuration.md",
  "docs/api-reference.md",
  "docs/events.md",
  "docs/verification-and-troubleshooting.md",
  "docs/starlight.md",
  "docs/runtime-and-safety.md",
  "docs/development.md",
  "docs/versioning-and-releases.md",
  "docs/build-updates.md",
  "CHANGELOG.md",
];
const targetRoot = join(siteRoot, "src", "content", "docs", "analytics-for-astro");

if (!suppliedSourceRoot) {
  const manifest = currentManifest;
  if (manifest.repository !== "CodeWorksLabs/astro-analytics" ||
      manifest.ref !== sourceRef || manifest.commit !== expectedCommit ||
      manifest.version !== expectedVersion || !Array.isArray(manifest.files) ||
      manifest.files.length !== expectedPagePaths.length) {
    throw new Error("Analytics documentation source manifest identity is invalid.");
  }
  const expectedNames = expectedPagePaths.map((path) => path.slice(path.lastIndexOf("/") + 1)).sort();
  const actualEntries = readdirSync(targetRoot, { withFileTypes: true });
  const actualNames = actualEntries.map((entry) => entry.name).sort();
  if (actualEntries.some((entry) => !entry.isFile()) ||
      actualNames.length !== expectedNames.length ||
      actualNames.some((name, index) => name !== expectedNames[index])) {
    throw new Error("Analytics documentation generated page set is invalid.");
  }
  for (const [index, file] of manifest.files.entries()) {
    if (file?.path !== expectedPagePaths[index] ||
        typeof file?.sha256 !== "string" || !/^[a-f0-9]{64}$/u.test(file.sha256)) {
      throw new Error("Analytics documentation source manifest file entry is invalid.");
    }
    const content = readFileSync(join(siteRoot, file.path));
    const sha256 = createHash("sha256").update(content).digest("hex");
    if (!maintained && sha256 !== file.sha256) throw new Error(`Analytics documentation drift: ${file.path}`);
    const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(content.toString("utf8"));
    const editFields = frontmatter?.[1].split(/\r?\n/u).filter((line) => /^\s*editUrl\s*:/u.test(line)) ?? [];
    const editUrl = maintained
      ? `${maintainedEditBaseUrl}${expectedPagePaths[index]}`
      : `${editBaseUrl}${expectedSourcePaths[index]}`;
    if (editFields.length !== 1 || editFields[0] !== `editUrl: ${editUrl}`) {
      throw new Error(`Analytics documentation edit URL is invalid: ${file.path}`);
    }
  }
  console.log(maintained
    ? `Verified ${manifest.files.length} maintained Analytics for Astro guides; historical import ${sourceRef}.`
    : `Verified ${manifest.files.length} Analytics for Astro pages from ${sourceRef}.`);
  process.exit(0);
}

const sourceRoot = suppliedSourceRoot;

const sourceObjectType = execFileSync(
  "git",
  ["-C", sourceRoot, "cat-file", "-t", sourceRef],
  { encoding: "utf8" },
).trim();

if (sourceObjectType !== "commit") {
  throw new Error(`Analytics source ${sourceRef} is not a commit.`);
}

const resolvedCommit = execFileSync(
  "git",
  ["-C", sourceRoot, "rev-parse", `${sourceRef}^{commit}`],
  { encoding: "utf8" },
).trim();

const packageVersion = JSON.parse(
  execFileSync("git", ["-C", sourceRoot, "show", `${sourceRef}:package.json`], {
    encoding: "utf8",
  }),
).version;

if (resolvedCommit !== expectedCommit) {
  throw new Error(
    `Analytics source ${sourceRef} resolved to ${resolvedCommit}, not ${expectedCommit}.`,
  );
}
if (packageVersion !== expectedVersion) {
  throw new Error(`Unexpected Analytics for Astro version ${packageVersion}.`);
}

const pages = [
  {
    source: "docs/README.md",
    target: "index.md",
    sourceTitle: "Analytics for Astro documentation",
    title: "Analytics for Astro",
    description: "Configure privacy-conscious, multi-provider analytics for Astro and Starlight.",
  },
  {
    source: "docs/getting-started.md",
    target: "getting-started.md",
    title: "Getting started",
    description: "Install the package, connect a provider and check your first pageview.",
  },
  {
    source: "docs/configuration.md",
    target: "configuration.md",
    title: "Configuration reference",
    description: "Strict provider, environment, pageview, and consent configuration.",
  },
  {
    source: "docs/api-reference.md",
    target: "api-reference.md",
    title: "API reference",
    description: "Public package entry points, exports, and browser helpers.",
  },
  {
    source: "docs/events.md",
    target: "events.md",
    sourceTitle: "Event client",
    title: "Custom events",
    description: "Track button clicks and other actions, and understand each provider result.",
  },
  {
    source: "docs/verification-and-troubleshooting.md",
    target: "verification-and-troubleshooting.md",
    sourceTitle: "Verify tracking and diagnose missing data",
    title: "Verify tracking and troubleshoot",
    description: "Provider evidence, GA4 pageview ownership, Plausible goals and missing-event diagnosis.",
  },
  {
    source: "docs/starlight.md",
    target: "starlight.md",
    title: "Starlight integration",
    description: "Add Analytics for Astro through Starlight's plugin interface.",
  },
  {
    source: "docs/runtime-and-safety.md",
    target: "runtime-and-safety.md",
    sourceTitle: "Runtime behavior and safety",
    title: "Pageviews and privacy",
    description: "Understand pageviews, add consent controls and exclude sensitive URLs.",
  },
  {
    source: "docs/development.md",
    target: "development.md",
    sourceTitle: "Development and verification",
    title: "Contributing and testing",
    description: "Set up a checkout, run tests and try your changes in a website.",
  },
  {
    source: "docs/versioning-and-releases.md",
    target: "versioning-and-releases.md",
    sourceTitle: "Versioning and releases",
    title: "Versions and availability",
    description: "Check package availability, supported versions and upgrade steps.",
  },
  {
    source: "docs/build-updates.md",
    target: "build-updates.md",
    sourceTitle: "Keep Analytics current with builds",
    title: "Build updates",
    description: "Refresh stable Analytics, check compatibility and reproduce a saved lockfile.",
  },
  {
    source: "CHANGELOG.md",
    target: "release-notes.md",
    sourceTitle: "Changelog",
    title: "Release notes",
    description: "Changes and upgrade notes for Analytics for Astro.",
  },
];

const renderedPages = [];

for (const page of pages) {
  const source = execFileSync(
    "git",
    ["-C", sourceRoot, "show", `${sourceRef}:${page.source}`],
    { encoding: "utf8", maxBuffer: 2_000_000 },
  ).replaceAll("\r\n", "\n");
  const heading = `# ${page.sourceTitle ?? page.title}`;
  if (!source.startsWith(`${heading}\n`)) {
    throw new Error(`${page.source} does not begin with the expected ${heading}.`);
  }

  const body = rewriteLinks(source.slice(heading.length + 1).trimStart());
  const frontmatter = [
    "---",
    `title: ${page.title}`,
    `description: ${page.description}`,
    `editUrl: ${editBaseUrl}${page.source}`,
    "---",
    "",
    "",
  ].join("\n");
  const target = join(targetRoot, page.target);
  renderedPages.push({
    content: `${frontmatter}${body.trimEnd()}\n`,
    target,
  });
}

for (const page of renderedPages) {
  mkdirSync(dirname(page.target), { recursive: true });
  writeFileSync(page.target, page.content, "utf8");
}

writeFileSync(sourceManifestPath, `${JSON.stringify({
  repository: "CodeWorksLabs/astro-analytics",
  ref: sourceRef,
  commit: expectedCommit,
  version: expectedVersion,
  files: renderedPages.map((page) => ({
    path: page.target.slice(siteRoot.length + 1).replaceAll("\\", "/"),
    sha256: createHash("sha256").update(page.content).digest("hex"),
  })),
}, null, 2)}\n`, "utf8");

console.log(`Synchronized ${pages.length} Analytics for Astro pages from ${sourceRef} (${resolvedCommit}).`);
