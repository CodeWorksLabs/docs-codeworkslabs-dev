import assert from "node:assert/strict";
import test from "node:test";
import { apiClient, applyPlan, assertDeployedEdition, buildEdition, decide, fetchRemote, hash, inspectReceipt, parseGuide, planEdition,
  renderBody, requireCommit, uploadImages, validateConfig } from "../scripts/discourse-docs-lib.mjs";

const origin = "https://forum.codeworkslabs.dev";
const canonical = "https://docs.codeworkslabs.dev/brand-navigation/install/";
function document(article = "A guide", title = "Brand Navigation — Installation") {
  const payload = `${article}\n`, externalId = "cwl-docs-brand-navigation-install";
  const contentHash = hash(JSON.stringify({ title, article }));
  return { externalId, categoryId: 46, title, contentHash, oversized: false,
    raw: `${payload}\n<!-- cwl-docs-sync ${JSON.stringify({ id: externalId, title, contentHash, rawHash: hash(payload) })} -->\n` };
}
function remote(doc) { return { topicId: 100, postId: 200, postNumber: 1, categoryId: 46, title: doc.title, raw: doc.raw }; }
function memoryApi(initial = null, trimStoredRaw = false) {
  let stored = initial;
  const writes = [];
  return { writes, get state() { return stored; }, async api(method, endpoint, body) {
    if (method === "GET" && endpoint.startsWith("/t/external_id/")) return stored ? { id: stored.topicId, category_id: stored.categoryId,
      title: stored.title, post_stream: { posts: [{ id: stored.postId, post_number: 1 }] } } : null;
    if (method === "GET" && endpoint.startsWith("/t/")) return { id: stored.topicId, category_id: stored.categoryId, title: stored.title,
      post_stream: { posts: [{ id: stored.postId, topic_id: stored.topicId, post_number: 1, raw: stored.raw }] } };
    writes.push({ method, endpoint, body });
    if (method === "POST") stored = { topicId: 100, postId: 200, postNumber: 1, categoryId: body.category, title: body.title, raw: body.raw };
    else if (method === "PUT") stored = { ...stored, title: body.title, raw: body.post.raw };
    else throw new Error("Unexpected write");
    if (trimStoredRaw) stored.raw = stored.raw.trimEnd();
    return {};
  } };
}

test("frontmatter title is extracted, never published", () => {
  assert.deepEqual(parseGuide('---\ntitle: "Guide"\neditUrl: ignored\n---\n\nBody\n'), { title: "Guide", body: "Body" });
  assert.throws(() => parseGuide("---\ntitle: A\ntitle: B\n---\nBody"), /duplicate/u);
  assert.throws(() => parseGuide("---\ntitle: A\ndraft: true\n---\nBody"), /draft/u);
});
test("relative links, rooted images, reference links resolve to the docs site", () => {
  const body = '[Configure](../configure/#colors) ![Image](/images/a.png)\n[ref]: ../support/\n[Here](#section)';
  const rendered = renderBody(body, canonical);
  assert.match(rendered, /https:\/\/docs.codeworkslabs.dev\/brand-navigation\/configure\/#colors/u);
  assert.match(rendered, /https:\/\/docs.codeworkslabs.dev\/images\/a.png/u);
  assert.match(rendered, /\[ref\]: https:\/\/docs.codeworkslabs.dev\/brand-navigation\/support\//u);
  assert.match(rendered, /\[Here\]\(#section\)/u);
});
test("fenced and inline code examples are unchanged", () => {
  const code = '```md\n[Example](../not-a-link/)\n<Component />\n```\nUse `<Thing />` and `[x](../literal/)`.';
  assert.equal(renderBody(code, canonical), code);
  assert.throws(() => renderBody('```md\nunclosed', canonical), /Unclosed/u);
});
test("screenshot layout becomes a linked Markdown image", () => {
  const body = '<div style="display: flex;">\n  <figure>\n    <a href="/images/full.png">\n      <img src="/images/full.png" alt="Settings" width="400" />\n    </a>\n    <figcaption>Settings panel</figcaption>\n  </figure>\n</div>';
  const rendered = renderBody(body, canonical);
  assert.match(rendered, /\[!\[Settings\]\(https:\/\/docs.codeworkslabs.dev\/images\/full.png\)\]\(https:\/\/docs.codeworkslabs.dev\/images\/full.png\)/u);
  assert.match(rendered, /\*Settings panel\*/u);
  assert.doesNotMatch(rendered, /^ {4,}\[!\[/mu);
  assert.doesNotMatch(rendered, /<(?:div|img|figure|a)\b/u);
});
test("unsupported MDX/HTML and unsafe destinations fail visibly", () => {
  for (const body of ['<Card title="x" />', '<script>bad</script>', ':::note\nNote\n:::', '[bad](javascript:alert)']) assert.throws(() => renderBody(body, canonical));
});
test("commit and target configuration do not accept moving refs or other forums", () => {
  assert.throws(() => requireCommit("main"));
  assert.throws(() => apiClient({ origin: "https://example.com" }));
  assert.throws(() => validateConfig({ schemaVersion: 1 }));
});

test("external IDs accept 50 characters and reject overlong IDs before export", () => {
  const configFor = (collectionId, documentId) => ({
    schemaVersion: 1,
    repository: "CodeWorksLabs/docs-codeworkslabs-dev",
    docsOrigin: "https://docs.codeworkslabs.dev",
    forumOrigin: origin,
    maxPostCharacters: 100000,
    collections: [{ id: collectionId, categoryId: 41, titlePrefix: "Guide",
      documents: [{ id: documentId, path: "guide.md" }] }],
  });
  const prefix = "cwl-docs-x-";
  assert.doesNotThrow(() => validateConfig(configFor("x", "a".repeat(50 - prefix.length))));
  assert.throws(() => validateConfig(configFor("x", "a".repeat(51 - prefix.length))), /50-character/u);
  for (const [collection, id] of [
    ["analytics-for-astro", "versioning-and-releases"],
    ["bluesky-comments-for-astro", "getting-started"],
    ["bluesky-comments-for-astro", "troubleshooting"],
  ]) {
    assert.throws(() => validateConfig(configFor(collection, id)), /50-character/u);
  }
});
test("new, unchanged and updated docs retain stable identity", () => {
  const before = document(), after = document("Changed guide");
  assert.equal(decide(before, null).action, "create");
  assert.equal(decide(before, remote(before)).action, "unchanged");
  assert.equal(decide(after, remote(before)).action, "update");
});
test("manual raw/title/category changes and unowned posts block publication", () => {
  const doc = document(), state = remote(doc);
  for (const changed of [{ ...state, raw: "Handwritten" }, { ...state, raw: state.raw.replace("A guide", "Forum edit") },
    { ...state, title: "Renamed" }, { ...state, categoryId: 47 }, { ...state, postNumber: 2 }]) assert.equal(decide(doc, changed).action, "conflict");
  assert.equal(inspectReceipt(doc.raw).id, doc.externalId);
});
test("oversized articles are not silently truncated or split", () => {
  assert.equal(decide({ ...document(), oversized: true }, null).action, "conflict");
});
test("pinned images use native uploads without changing click-through links or source identity", async () => {
  const url = "https://docs.codeworkslabs.dev/images/a.png", bytes = Buffer.from("image fixture");
  const doc = document(`[![Settings](${url})](${url})`);
  doc.images = [{ url, path: "public/images/a.png", sha256: hash(bytes) }];
  let uploads = 0;
  const api = async (method, endpoint, form) => {
    assert.equal(method, "POST"); assert.equal(endpoint, "/uploads.json");
    assert.ok(form instanceof FormData); uploads++;
    return { short_url: "upload://abc123.png" };
  };
  const cache = new Map();
  const raw = await uploadImages(doc, api, async () => bytes, cache);
  assert.match(raw, /!\[Settings\]\(upload:\/\/abc123.png\)/u);
  assert.ok(raw.includes(`](${url})`));
  assert.equal(inspectReceipt(raw).contentHash, doc.contentHash);
  await uploadImages(doc, api, async () => bytes, cache);
  assert.equal(uploads, 1);
  await assert.rejects(uploadImages(doc, api, async () => Buffer.from("changed"), new Map()), /pinned/u);
});
test("dry-run planning performs GET only", async () => {
  const store = memoryApi();
  const plan = await planEdition({ preview: true, sourceCommit: null, documents: [document()] }, store.api);
  assert.equal(plan.rows[0].action, "create");
  assert.deepEqual(store.writes, []);
  await assert.rejects(applyPlan(plan, store.api), /Preview/u);
});
test("create, repeat, update use first posts without touching replies or deletions", async () => {
  const store = memoryApi(), edition = { preview: false, sourceCommit: "a".repeat(40), documents: [document()] };
  await applyPlan(await planEdition(edition, store.api), store.api);
  assert.equal(store.writes.length, 1);
  assert.equal(store.writes[0].body.external_id, edition.documents[0].externalId);
  const repeated = await planEdition(edition, store.api);
  assert.equal(repeated.rows[0].action, "unchanged");
  await applyPlan(repeated, store.api);
  assert.equal(store.writes.length, 1);
  edition.documents = [document("Updated")];
  await applyPlan(await planEdition(edition, store.api), store.api);
  assert.equal(store.writes[1].endpoint, "/posts/200.json");
  assert.equal(store.writes[1].body.post.original_text, store.writes[0].body.raw);
  assert.match(store.writes[1].body.post.edit_reason, /Synced from/u);
  assert.ok(store.writes.every((write) => ["POST", "PUT"].includes(write.method)));
});
test("concurrent forum edits stop an approved plan before writing", async () => {
  const first = document(), changed = document("Changed"), store = memoryApi(remote(first));
  const plan = await planEdition({ preview: false, sourceCommit: "a".repeat(40), documents: [changed] }, store.api);
  store.state.raw = "Someone edited it";
  await assert.rejects(applyPlan(plan, store.api), /Forum changed/u);
  assert.deepEqual(store.writes, []);
});
test("Discourse terminal-newline normalization preserves readback and an unchanged repeat", async () => {
  const store = memoryApi(null, true), edition = { preview: false, sourceCommit: "a".repeat(40), documents: [document()] };
  await applyPlan(await planEdition(edition, store.api), store.api);
  assert.equal(inspectReceipt(store.state.raw).contentHash, edition.documents[0].contentHash);
  assert.equal((await planEdition(edition, store.api)).rows[0].action, "unchanged");
});
test("only the exact clean deployed edition can authorize publication", async () => {
  const revision = "a".repeat(40);
  const receipt = { generator: "cwl-docs-build-v1", revision, clean: true };
  const mocked = (value) => ({ fetchImpl: async () => Response.json(value) });
  assert.equal((await assertDeployedEdition(revision, mocked(receipt))).revision, revision);
  await assert.rejects(assertDeployedEdition(revision, mocked({ ...receipt, revision: "b".repeat(40) })), /not confirmed/u);
  await assert.rejects(assertDeployedEdition(revision, mocked({ ...receipt, clean: false })), /not confirmed/u);
});
test("an external-ID collision outside the public docs category is rejected before reading raw content", async () => {
  let calls = 0;
  await assert.rejects(fetchRemote(async () => { calls++; return { id: 100, category_id: 99 }; }, document()), /outside the mapped/u);
  assert.equal(calls, 1);
});
test("API auth is never forwarded to a different origin", async () => {
  let calls = 0;
  const api = apiClient({ origin, apiKey: "fixture-key", username: "fixture-user", fetchImpl: async () => {
    calls++; return new Response(null, { status: 302, headers: { location: "https://elsewhere.invalid/" } });
  } });
  await assert.rejects(api("GET", "/t/external_id/example.json"), /cross-origin/u);
  assert.equal(calls, 1);
});
test("403/429 are not treated as missing topics or retried writes", async () => {
  for (const status of [403, 429]) {
    let calls = 0;
    const api = apiClient({ origin, fetchImpl: async () => { calls++; return new Response("private diagnostic", { status }); } });
    await assert.rejects(api("POST", "/posts.json", { raw: "test" }), new RegExp(`HTTP ${status}`));
    assert.equal(calls, 1);
  }
});
test("all allowlisted working-copy guides can be exported without changing source", async () => {
  const edition = await buildEdition({ root: process.cwd(), preview: true });
  assert.equal(edition.documents.length, 43);
  assert.equal(new Set(edition.documents.map((doc) => doc.externalId)).size, 43);
  for (const [collectionId, categoryId, count] of [
    ["brand-navigation", 46, 24],
    ["analytics-for-astro", 41, 12],
    ["bluesky-comments-for-astro", 50, 7],
  ]) {
    const documents = edition.documents.filter((doc) => doc.externalId.startsWith(`cwl-docs-${collectionId}-`));
    assert.equal(documents.length, count);
    assert.ok(documents.every((doc) => doc.categoryId === categoryId));
  }
  assert.ok(edition.documents.every((doc) => doc.sourceCommit === "WORKING-COPY-PREVIEW" && !doc.oversized));
  const releaseNotes = edition.documents.find((doc) => doc.externalId === "cwl-docs-analytics-for-astro-release-notes");
  assert.ok(releaseNotes.raw.includes("## 0.1.0 — October 30, 2026"));
  assert.ok(releaseNotes.raw.includes("## 0.1.0-rc.1 — October 30, 2026"));
  assert.ok(!releaseNotes.raw.includes("\u00e2\u20ac\u201d"), "Release notes must not export a mojibake em dash.");
});
test("anonymous planning reads are paced too, without real-time waits in the test", async () => {
  let clock = 1000;
  const delays = [];
  const api = apiClient({ origin, clockImpl: () => clock, waitImpl: async (ms) => { delays.push(ms); clock += ms; },
    fetchImpl: async () => Response.json({ ok: true }) });
  await api("GET", "/t/external_id/one.json");
  await api("GET", "/t/external_id/two.json");
  assert.deepEqual(delays, [1200]);
});
