// CWL's Node implementation of the one-way external_id / first-post publishing
// pattern used by Discourse's docs/developer-guides/sync_docs. No topic deletion.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFile, realpath } from "node:fs/promises";
import path from "node:path";
import { setTimeout as wait } from "node:timers/promises";

export const sourceRoot = "src/content/docs/";
export const receiptPattern = /\n<!-- cwl-docs-sync (\{[^\n]+\}) -->\n?$/u;
export const hash = (value) => createHash("sha256").update(value).digest("hex");
export function requireCommit(value) {
  if (!/^[a-f0-9]{40}$/u.test(value ?? "")) throw new Error("An exact lowercase 40-character docs commit is required.");
  return value;
}
function identifier(value) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(value ?? "")) throw new Error("Invalid stable document/collection ID.");
  return value;
}
export function validateConfig(config) {
  if (config.schemaVersion !== 1 || config.repository !== "CodeWorksLabs/docs-codeworkslabs-dev" ||
      config.docsOrigin !== "https://docs.codeworkslabs.dev" ||
      config.forumOrigin !== "https://forum.codeworkslabs.dev" ||
      !Number.isSafeInteger(config.maxPostCharacters) || config.maxPostCharacters < 1000 ||
      !Array.isArray(config.collections) || !config.collections.length) throw new Error("Invalid CWL docs-sync configuration.");
  const ids = new Set(), paths = new Set(), categories = new Set();
  for (const collection of config.collections) {
    identifier(collection.id);
    if (!Number.isSafeInteger(collection.categoryId) || collection.categoryId <= 0 ||
        categories.has(collection.categoryId) || typeof collection.titlePrefix !== "string" ||
        !collection.titlePrefix.trim() || !Array.isArray(collection.documents) || !collection.documents.length) throw new Error("Invalid or repeated docs collection/category.");
    categories.add(collection.categoryId);
    for (const doc of collection.documents) {
      const externalId = `cwl-docs-${collection.id}-${identifier(doc.id)}`;
      if (externalId.length > 50) throw new Error(`External ID exceeds Discourse's 50-character limit: ${externalId}`);
      if (ids.has(externalId) || typeof doc.path !== "string" || !/^[a-z0-9/-]+\.md$/u.test(doc.path) ||
          doc.path.split("/").includes("..") || doc.path.startsWith("/") || paths.has(doc.path)) throw new Error("Invalid or repeated document path/ID.");
      if (doc.title !== undefined && (typeof doc.title !== "string" || !doc.title.trim())) throw new Error("Invalid document title override.");
      ids.add(externalId); paths.add(doc.path);
    }
  }
  return config;
}
export function parseGuide(input) {
  const normalized = input.replace(/^\uFEFF/u, "").replaceAll("\r\n", "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/u);
  if (!match) throw new Error("Guide must have YAML frontmatter.");
  const titles = match[1].split("\n").filter((line) => /^title:/u.test(line));
  if (titles.length !== 1 || /^(?:draft:\s*true|slug:)/mu.test(match[1])) throw new Error("Missing/duplicate title, draft, or unsupported custom slug.");
  let title = titles[0].slice(6).trim();
  if (title.startsWith('"')) title = JSON.parse(title);
  else if (title.startsWith("'")) {
    if (!title.endsWith("'")) throw new Error("Invalid quoted title.");
    title = title.slice(1, -1).replaceAll("''", "'");
  } else if (/^[|>[\]{]/u.test(title) || /\s#/u.test(title)) throw new Error("Unsupported title syntax.");
  if (!title || /[\r\n<>]/u.test(title)) throw new Error("Invalid guide title.");
  return { title, body: match[2].trim() };
}
export function guideUrl(relativePath, origin) {
  return new URL(relativePath.replace(/(?:\/index)?\.md$/u, "/"), `${origin}/`).href;
}
function destination(input, canonical) {
  if (input.startsWith("#")) return input;
  const url = new URL(input.replaceAll("&amp;", "&"), canonical);
  if (!["https:", "mailto:"].includes(url.protocol)) throw new Error(`Unsupported guide link protocol: ${url.protocol}`);
  return url.href;
}
function decodeText(value) {
  return value.replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&amp;", "&");
}
function transformText(text, canonical, images) {
  if (/^\s*import\s+(?:[{'"*]|\w+\s+from\b)|^\s*export\s+(?:const|function|default|\{)/mu.test(text) || /<[A-Z][A-Za-z]*(?:\s|\/?>)/u.test(text) || /^:::/mu.test(text)) throw new Error("MDX/components/admonitions require an explicit exporter mapping.");
  // Starlight's screenshot figure layout becomes ordinary linked Markdown images.
  text = text.replace(/<img\b[^>]*\bsrc="([^"]+)"[^>]*\balt="([^"]*)"[^>]*\/?>/gu,
    (_, src, alt) => `![${decodeText(alt).replaceAll("[", "\\[").replaceAll("]", "\\]")}](${destination(src, canonical)})`);
  text = text.replace(/<a\s+href="([^"]+)">\s*(!\[[^\n]*?\]\([^\n]*?\))\s*<\/a>/gu,
    (_, href, image) => `[${image}](${destination(href, canonical)})`);
  text = text.replace(/^[ \t]+(?=\[?!\[)/gmu, "");
  text = text.replace(/<\/?(?:div|figure)\b[^>]*>/gu, "\n").replace(/<figcaption>([^<]*)<\/figcaption>/gu, "\n*$1*\n");
  // Fail visibly instead of sending unsupported site markup as a broken article.
  const withoutAllowed = text.replace(/<!--[\s\S]*?-->/gu, "").replace(/<\/?(?:kbd|br|details|summary)(?:\s[^>]*)?\s*\/?>/gu, "");
  if (/<\/?[A-Za-z][^>]*>/u.test(withoutAllowed)) throw new Error("Unsupported inline HTML in guide export.");
  text = text.replace(/(\]\()(<?)([^\s)<>]+)(>?)(?=(?:\s+"[^"\n]*")?\))/gu,
    (_, opening, left, url, right) => `${opening}${left}${destination(url, canonical)}${right}`);
  text = text.replace(/^(\s{0,3}\[[^\]\n]+\]:\s*)(\S+)/gmu,
    (_, opening, url) => `${opening}${destination(url, canonical)}`);
  for (const image of text.matchAll(/!\[[^\]\n]*\]\((https:\/\/[^\s)]+)\)/gu)) images.add(image[1]);
  return text;
}
// Process blocks between fenced code intact, preserving inline code as well.
export function renderBody(body, canonical, images = new Set()) {
  const result = [], prose = [];
  let fence = null;
  const flush = () => {
    const text = prose.splice(0).join("\n");
    // Transform multiline figure blocks first, then protect inline code while
    // resolving Markdown URLs. Inline code containing HTML must stay literal.
    const codes = [];
    const protectedText = text.replace(/(`+)([^`\n]+)\1/gu, (code) => `\u0001${codes.push(code) - 1}\u0002`);
    let rendered = transformText(protectedText, canonical, images);
    rendered = rendered.replace(/\u0001(\d+)\u0002/gu, (_, index) => codes[Number(index)]);
    result.push(rendered);
  };
  for (const line of body.split("\n")) {
    const match = line.match(/^\s{0,3}(`{3,}|~{3,})(.*)$/u);
    if (!fence && match) { flush(); fence = { char: match[1][0], length: match[1].length }; result.push(line); }
    else if (fence) {
      result.push(line);
      if (match && match[1][0] === fence.char && match[1].length >= fence.length && !match[2].trim()) fence = null;
    } else if (/^ {4}|^\t/u.test(line) && !/<\/?(?:a|img|figure|figcaption)/u.test(line)) {
      // Preserve real indented code, but not indented screenshot layout HTML.
      flush(); result.push(line);
    } else prose.push(line);
  }
  flush();
  if (fence) throw new Error("Unclosed code fence.");
  return result.join("\n").replace(/\n{4,}/gu, "\n\n\n").trim();
}
export async function readContained(root, relative, encoding = "utf8") {
  const base = await realpath(root), full = await realpath(path.join(base, relative));
  const within = path.relative(base, full);
  if (within.startsWith("..") || path.isAbsolute(within)) throw new Error("Source path leaves docs repository.");
  return readFile(full, encoding);
}
export function git(root, args) {
  return execFileSync("git", ["-C", root, ...args], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] }).trimEnd();
}
export async function buildEdition({ root, revision, preview = false, collectionId }) {
  if (!preview) {
    requireCommit(revision);
    if (git(root, ["rev-parse", `${revision}^{commit}`]) !== revision) throw new Error("Docs revision is not an exact commit.");
  }
  const read = preview ? (file) => readContained(root, file) : async (file) => git(root, ["show", `${revision}:${file}`]);
  const config = validateConfig(JSON.parse(await read("discourse-docs.json")));
  const collections = collectionId ? config.collections.filter((item) => item.id === collectionId) : config.collections;
  if (!collections.length) throw new Error("Unknown docs collection.");
  const documents = [];
  for (const collection of collections) for (const doc of collection.documents) {
    const sourcePath = `${sourceRoot}${doc.path}`;
    const { title: sourceTitle, body } = parseGuide(await read(sourcePath));
    const canonical = guideUrl(doc.path, config.docsOrigin);
    const imageUrls = new Set();
    const article = renderBody(body, canonical, imageUrls);
    const images = [];
    for (const imageUrl of imageUrls) {
      const url = new URL(imageUrl);
      if (url.origin !== config.docsOrigin || !/^\/images\/[A-Za-z0-9_./-]+\.(?:png|jpe?g|gif|webp)$/u.test(url.pathname) ||
          url.search || url.hash || url.pathname.split("/").includes("..")) throw new Error("Images require pinned repository-owned raster assets.");
      const assetPath = `public${url.pathname}`;
      const bytes = preview ? await readContained(root, assetPath, null) : gitBytes(root, revision, assetPath);
      if (bytes.length > 10 * 1024 * 1024) throw new Error("Guide image exceeds the 10 MiB exporter limit.");
      images.push({ url: imageUrl, path: assetPath, sha256: hash(bytes) });
    }
    const title = `${collection.titlePrefix} — ${doc.title ?? sourceTitle}`;
    const externalId = `cwl-docs-${collection.id}-${doc.id}`;
    const contentHash = hash(JSON.stringify({ title, canonical, article, images }));
    const sourceCommit = preview ? "WORKING-COPY-PREVIEW" : revision;
    const sourceUrl = `https://github.com/${config.repository}/blob/${sourceCommit}/${sourcePath}`;
    const editUrl = `https://github.com/${config.repository}/edit/main/${sourcePath}`;
    const payload = `${article}\n\n---\n[Read this guide on CWL Docs](${canonical}) · [Edit the source on GitHub](${editUrl})\n\nPublished from [CWL docs source](${sourceUrl}). Discussion belongs in replies; guide corrections belong in the source.\n`;
    const receipt = { id: externalId, title, contentHash, sourceCommit, rawHash: hash(payload) };
    const raw = `${payload}\n<!-- cwl-docs-sync ${JSON.stringify(receipt)} -->\n`;
    documents.push({ externalId, categoryId: collection.categoryId, title, canonical, sourcePath, sourceCommit, contentHash, images, raw,
      oversized: raw.length > config.maxPostCharacters });
  }
  return { schemaVersion: 1, preview, sourceCommit: preview ? null : revision, forumOrigin: config.forumOrigin,
    maxPostCharacters: config.maxPostCharacters, documents };
}
export function inspectReceipt(raw) {
  const match = raw.match(receiptPattern);
  if (!match) throw new Error("Existing first post has no CWL sync ownership receipt; explicit adoption required.");
  let receipt;
  try { receipt = JSON.parse(match[1]); } catch { throw new Error("Invalid CWL sync receipt."); }
  const payload = raw.slice(0, match.index);
  if (hash(payload) !== receipt.rawHash) throw new Error("Existing guide was edited in the forum; reconcile its source before syncing.");
  return receipt;
}
export function gitBytes(root, revision, relativePath) {
  requireCommit(revision);
  return execFileSync("git", ["-C", root, "show", `${revision}:${relativePath}`],
    { maxBuffer: 10 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
}
export async function uploadImages(document, api, readAsset, cache) {
  let raw = document.raw.replace(receiptPattern, "");
  for (const image of document.images ?? []) {
    let uploaded = cache.get(image.sha256);
    if (!uploaded) {
      const bytes = await readAsset(image.path);
      if (hash(bytes) !== image.sha256) throw new Error("Image bytes no longer match the pinned docs edition.");
      const form = new FormData();
      form.set("type", "composer"); form.set("synchronous", "true");
      form.set("file", new Blob([bytes]), path.posix.basename(image.path));
      const result = await api("POST", "/uploads.json", form);
      uploaded = result?.short_url;
      if (typeof uploaded !== "string" || !/^upload:\/\/[A-Za-z0-9]+\.[a-zA-Z0-9]+$/u.test(uploaded)) throw new Error("Image upload returned no valid native upload URL.");
      cache.set(image.sha256, uploaded);
    }
    // Keep screenshot click-through links pointing to CWL Docs; replace only
    // image embeds, so background remote-image localization cannot rewrite them.
    raw = raw.replace(/(!\[[^\]\n]*\]\()([^\s)]+)(\))/gu,
      (match, before, url, after) => url === image.url ? `${before}${uploaded}${after}` : match);
  }
  const receipt = { id: document.externalId, title: document.title, contentHash: document.contentHash,
    sourceCommit: document.sourceCommit, rawHash: hash(raw) };
  return `${raw}\n<!-- cwl-docs-sync ${JSON.stringify(receipt)} -->\n`;
}
export function decide(document, remote) {
  if (document.oversized) return { action: "conflict", reason: "Export exceeds configured post character limit; publication mapping required." };
  if (!remote) return { action: "create" };
  try {
    const receipt = inspectReceipt(remote.raw);
    if (remote.categoryId !== document.categoryId || remote.postNumber !== 1 || receipt.id !== document.externalId || remote.title !== receipt.title) throw new Error("Existing topic identity/category/title changed; explicit reconciliation required.");
    return { action: receipt.contentHash === document.contentHash ? "unchanged" : "update" };
  } catch (error) { return { action: "conflict", reason: error.message }; }
}

export function apiClient({ origin, apiKey, username, fetchImpl = fetch, minimumIntervalMs = 1200, clockImpl = Date.now, waitImpl = wait }) {
  if (origin !== "https://forum.codeworkslabs.dev") throw new Error("Unapproved docs-sync forum target.");
  if (apiKey && !username) throw new Error("API key requires an explicit publisher username.");
  let nextRequestAt = 0;
  return async (method, endpoint, body) => {
    let url = new URL(endpoint, origin);
    if (url.origin !== origin || !endpoint.startsWith("/")) throw new Error("API endpoint must stay on the approved forum.");
    const headers = { Accept: "application/json" };
    if (apiKey) { headers["Api-Key"] = apiKey; headers["Api-Username"] = username; }
    const multipart = body instanceof FormData;
    if (body && !multipart) headers["Content-Type"] = "application/json";
    for (let redirects = 0; redirects < 4; redirects++) {
      if (nextRequestAt > clockImpl()) await waitImpl(nextRequestAt - clockImpl());
      nextRequestAt = clockImpl() + minimumIntervalMs;
      const response = await fetchImpl(url, { method, headers, body: body ? (multipart ? body : JSON.stringify(body)) : undefined,
        redirect: "manual", signal: AbortSignal.timeout(30000) });
      if (method === "GET" && [301, 302, 303, 307, 308].includes(response.status)) {
        const location = response.headers.get("location");
        if (!location) throw new Error("API redirect has no destination.");
        const next = new URL(location, url);
        if (next.origin !== origin) throw new Error("Refusing cross-origin API redirect.");
        url = next; continue;
      }
      if (response.status === 404 && method === "GET") return null;
      if (!response.ok) throw new Error(`Discourse API ${method} failed with HTTP ${response.status}; no automatic write retry.`);
      try { return await response.json(); } catch { throw new Error("Discourse API returned invalid JSON."); }
    }
    throw new Error("Too many API redirects.");
  };
}
export async function fetchRemote(api, document) {
  const topic = await api("GET", `/t/external_id/${document.externalId}.json`);
  if (!topic) return null;
  if (!Number.isSafeInteger(topic.id)) throw new Error("Topic lookup returned no topic identity.");
  if (topic.category_id !== document.categoryId) throw new Error("External ID is outside the mapped public documentation category; no raw content read.");
  const detailed = await api("GET", `/t/${topic.id}.json?include_raw=true`);
  const first = detailed?.post_stream?.posts?.find((post) => post.post_number === 1);
  if (!Number.isSafeInteger(topic.id) || !Number.isSafeInteger(first?.id)) throw new Error("Topic lookup returned no first-post identity.");
  const post = first;
  if (!post || post.id !== first.id || post.topic_id !== topic.id || post.post_number !== 1 || typeof post.raw !== "string") throw new Error("Unable to read exact first-post state.");
  if (detailed.id !== topic.id) throw new Error("Topic detail identity mismatch.");
  return { topicId: detailed.id, postId: post.id, postNumber: post.post_number, categoryId: detailed.category_id, title: detailed.title, raw: post.raw };
}
export async function planEdition(edition, api) {
  const rows = [];
  for (const document of edition.documents) {
    const remote = await fetchRemote(api, document);
    rows.push({ document, remote, ...decide(document, remote) });
  }
  const fingerprint = hash(JSON.stringify(rows.map(({ document, remote, action }) => ({ externalId: document.externalId,
    raw: document.raw, title: document.title, categoryId: document.categoryId, remote, action }))));
  return { sourceCommit: edition.sourceCommit, preview: edition.preview, fingerprint, rows };
}
export async function applyPlan(plan, api, { readAsset = async () => { throw new Error("Pinned asset reader is required."); } } = {}) {
  if (plan.preview || !plan.sourceCommit || plan.rows.some((row) => row.action === "conflict")) throw new Error("Preview or conflicted plans cannot publish.");
  const receipts = [], imageCache = new Map();
  for (const { document, remote, action } of plan.rows) {
    if (action === "unchanged") continue;
    const latest = await fetchRemote(api, document);
    if (JSON.stringify(latest) !== JSON.stringify(remote)) throw new Error("Forum changed after planning; stop and make a fresh plan.");
    const publishedRaw = await uploadImages(document, api, readAsset, imageCache);
    const afterUploads = await fetchRemote(api, document);
    if (JSON.stringify(afterUploads) !== JSON.stringify(remote)) throw new Error("Forum changed during image preparation; stop and make a fresh plan.");
    if (action === "create") await api("POST", "/posts.json", { title: document.title, raw: publishedRaw, external_id: document.externalId, category: document.categoryId });
    else if (action === "update") await api("PUT", `/posts/${remote.postId}.json`, { post: { raw: publishedRaw, original_text: remote.raw,
      edit_reason: "Synced from github.com/CodeWorksLabs/docs-codeworkslabs-dev" }, title: document.title });
    else throw new Error("Unexpected plan action.");
    const observed = await fetchRemote(api, document);
    if (!observed || observed.raw.trimEnd() !== publishedRaw.trimEnd() || observed.title !== document.title || observed.categoryId !== document.categoryId) throw new Error("Published guide readback did not match; stop and investigate.");
    receipts.push({ externalId: document.externalId, action, topicId: observed.topicId, postId: observed.postId });
  }
  return receipts;
}

export async function assertDeployedEdition(revision, { fetchImpl = fetch } = {}) {
  requireCommit(revision);
  const response = await fetchImpl(`https://docs.codeworkslabs.dev/.well-known/cwl-docs-edition.json?revision=${revision}`,
    { redirect: "error", cache: "no-store", signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Docs deployment receipt unavailable (HTTP ${response.status}).`);
  const receipt = await response.json();
  if (receipt.generator !== "cwl-docs-build-v1" || receipt.revision !== revision || receipt.clean !== true) throw new Error("The exact clean docs edition is not confirmed live.");
  return receipt;
}
