# CWL documentation → Discourse

Guide sync is live for Brand Navigation (24 guides, Documentation46), Analytics
for Astro (12 guides, Documentation41), and Bluesky Comments for Astro (7 guides,
Documentation50). Forum sidebar navigation is maintained manually.

## Ownership and identity

Author public guides once in `CodeWorksLabs/docs-codeworkslabs-dev`. The docs site
and forum first posts are delivery copies, not parallel editable masters. Forum
replies remain discussion. Make guide corrections in GitHub. No forum edits are
silently imported back into GitHub.

`discourse-docs.json` assigns stable document IDs and an explicit category. Brand
Navigation maps to Documentation46, under Brand Navigation for Discourse40.
Support47 and Feature Requests8 are not publication destinations. Keep IDs when
renaming or moving source files. The publisher looks up Discourse `external_id`
values such as `cwl-docs-brand-navigation-install`; it never matches by title.

The architecture follows Discourse's own
[developer-docs publisher](https://github.com/discourse/discourse/blob/main/docs/developer-guides/sync_docs):
external IDs, first-post updates, edit reasons and one-way source ownership.
This implementation uses the docs repository's existing Node stack and direct
external-ID lookup instead of installing a Ruby runtime or Data Explorer query.
It intentionally has no deletion, restore, move, automatic topic-adoption or
bidirectional-sync operation. A removed mapping leaves the topic untouched.

## Preview the working copy (no credentials or forum writes)

```sh
npm run test:discourse-docs
npm run docs:forum -- --preview
```

Generated Markdown and `plan.json` go to the ignored `.discourse-docs-preview/`
directory. `--output <directory>` selects another output directory. These are
working-copy previews, including any unfinished guide changes. They cannot be
published. `--collection brand-navigation` restricts an edition to that collection.
`--document cwl-docs-brand-navigation-overview` limits a pilot to one mapped guide.

The exporter strips frontmatter, resolves links/images against each CWL Docs
page, converts the current screenshot layout to Markdown, and preserves code
examples. Unsupported MDX/HTML/components stop the export instead of silently
producing a broken article. Source-owned raster images are pinned by Git path
and SHA-256. Applying a plan uploads their exact committed bytes through the
native upload API; no remote-image download/rewrite is required for embeds.

All 24 current Brand Navigation pages are mapped. Phil authorized raising CWL's
site-wide post limit from 32,000 to 100,000 characters on December 10, 2026 so
the administrator guide (~51,000) and testing record (~75,000) sync in full.
The publisher uses the same 100,000-character ceiling. Nothing is truncated,
omitted or split automatically.

## Publish an approved edition

Live publication requires the publisher/config and guides committed together in
an exact docs revision, normal site verification/deployment, and confirmation
that the same revision is deployed. Do not publish dirty RC6 guides merely
because they are visible in a working-copy preview. This is separate from the
Brand Navigation component's version or sandbox installation.

Use a dedicated API identity/key restricted as far as Discourse permits to the
needed topic/post reads, topic creation, first-post edits and image uploads.
Do not use a broad personal key as a permanent automation credential. Verify
actual scopes/category permissions when provisioning; this implementation does
not create an account, API key, GitHub secret or environment. Keep credentials
in protected environment storage, never CLI arguments, source files or chat:

- `CWL_DOCS_DISCOURSE_API_KEY`
- `CWL_DOCS_DISCOURSE_API_USERNAME`

The publisher uses topic reads (including raw first-post content), topic creation,
native uploads and edits only; it needs no global-read, delete, category-management
or API-key-management scope. Restrict its post-edit scope to the owned first-post
IDs after their initial creation, and admit additional IDs when adding guides.
All forum requests, including anonymous planning reads, are paced at least
1.2 seconds apart. HTTP429 still stops
the run rather than blindly retrying a write; rerun the read-only plan afterward.

First make a read-only remote plan using a lowercase 40-character commit:

```sh
npm run docs:forum -- --revision <docs-commit> --remote
```

Inspect `plan.json` and the rendered guide previews. Resolve conflicts. Confirm
the category, creations/updates, source edition and its actual docs deployment.
The `--deployed-revision` argument selects the expected deployment. Applying also
fetches the public build receipt at `/.well-known/cwl-docs-edition.json` and requires
that exact revision from a clean source checkout. Then use the exact plan fingerprint:

```sh
npm run docs:forum -- --revision <docs-commit> --remote --apply --deployed-revision <same-docs-commit> --plan-sha256 <plan-fingerprint>
```

Only this explicit apply step performs writes. Preview mode cannot apply. Before
writing, the command rechecks the source/config identity and remote plan. It
refuses unowned first posts, direct forum edits, category/title changes and
oversized articles. It records source/ownership receipts in raw Markdown and
verifies each write by reading it back. Updates
use Discourse's native `original_text` edit-conflict guard as well as preflight
checks. Normal Discourse revision/grace-period rules apply; this is not an import
of every Git commit as a separate forum revision. API errors stop the operation; writes
are not automatically retried. If interrupted, rerun a dry run to discover work
already completed through stable external IDs. Earlier successful writes are
not rolled back automatically; replies and topic history remain untouched.

## Manual sidebar maintenance

Guide sync does not create, reorder, relabel or remove Documentation sidebar
entries. When guide membership or navigation changes, use core’s visual editor
to align the forum sidebar manually with the docs site. Replies do not reorder
this curated navigation. No custom sidebar plugin, endpoint or additional API
permission is used.

## Rollback and recovery

Keep the last publication's source commit and returned topic/post IDs. To revert
guide content, prepare and inspect a new plan from the approved earlier source
edition; publish it with the same IDs. If a manual forum change conflicts, first
decide how to carry that correction into the source. Do not erase receipts or
relabel an arbitrary existing topic to force acceptance. No credentials or prior
private forum content belong in publication artifacts.

Initial live acceptance is still required: create a scoped pilot topic, change
its source and resync, confirm revision history and replies survive, repeat for
an unchanged no-op, and verify image rendering. Record the actual result; unit
tests and a read-only remote plan do not establish that live behavior.

## Automation boundary

Ordinary builds never contact or modify the forum. After the initial pilot and
credential setup, `.github/workflows/publish-discourse-docs.yml` runs after
successful Verify for a main-branch push in this repository. It selects that
exact revision and waits for its clean deployed receipt. A manual dispatch is
also available. Its first job makes a
public read-only plan after confirming the deployed build receipt; the second
recomputes and applies that same fingerprint. The `postbuild` step writes that
receipt into `dist/.well-known/` with the Git revision and clean-checkout status.
Configure the `discourse-docs` GitHub environment's reviewers and dedicated
secrets first: naming an environment in YAML does not itself establish approval
rules. Dispatch is a separate action after the approved docs edition is deployed.

Do not infer deployment from a successful build or pull a moving product branch.
The dispatch inputs select the expected edition; the live receipt is checked
independently before writes. Record the docs deployment separately. The protected
environment still requires human approval before forum writes. An unchanged plan
skips that job entirely: no writes, no needless approval prompt. No timed schedule,
PR/fork publication, or moving product-branch import is enabled. Phil explicitly
authorized this ongoing post-deployment sync with approval on December 10, 2026.
