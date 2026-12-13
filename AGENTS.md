# Repository instructions

This repository owns the source for `docs.codeworkslabs.dev` and nothing outside this repository root.

- Use the `main` branch.
- Keep the source self-contained; do not import files from parent or sibling site roots.
- Run `npm ci`, `npm audit --omit=dev`, `npm run build`, and `npm run deploy:dry-run` before proposing release.
- Deployment, DNS, Worker, route, and provider changes require separate explicit authorization.
- Never store passwords, API keys, tokens, credentials, private account values, or production secrets.
- Preserve the exact public ownership wording: `© 2026 CodeWorksLabs, a WebSynergetics property.`
- Public repository access does not grant rights to artwork unless a file explicitly says otherwise.

## Bluesky Comments public documentation

Phil approved this repository as the sole authoring source for Bluesky Comments
public guides on 2026-12-08. Maintain `src/content/docs/astro-bluesky-comments.md`
and the six guides under `src/content/docs/astro-bluesky-comments/` here.
Keep each page's Edit page link pointed at its exact file in this repository.
Product maintainers propose public documentation changes here; product code and
internal working records remain in the product repository.

The product repository's former `docs/site/` copies are historical handoff inputs,
not a second editable master or a future import source. Do not synchronize them
over these guides. Preserve historical provenance without treating old page hashes
as constraints on current authoring. Ordinary builds must not fetch product docs.
This ownership decision does not enable forum synchronization or authorize a
commit, push, deployment, product installation, or account posting.

## Analytics for Astro public documentation

This repository is the sole authoring source for the twelve public guides under
`src/content/docs/analytics-for-astro/`. Edit page links must point at those exact
files here. Product maintainers propose public guide changes in this repository;
the product repository retains product code and historical documentation inputs.

`analytics-docs-source.json` records `maintenanceMode: docs-repository`. Its
release identity and hashes preserve the historical 0.2.0 import, not constraints
on maintained guide bodies. Retain that provenance. Ordinary verification and
builds check membership, provenance identity and Edit links offline and read-only.
The legacy importer rejects product-source arguments in maintained mode; do not
disable that guard or import over current guides without Phil's separately scoped
source-reconciliation authorization. Ownership does not authorize forum writes.

## Brand Navigation public documentation

This repository is the sole authoring source for Brand Navigation public guides
under `src/content/docs/brand-navigation/`, including the nine formerly imported
pages under `source/`. Product maintainers propose public documentation changes
here; do not restore product-repository copies as a second editable master.

The manifest's `maintenanceMode: docs-repository` identifies maintained pages.
Its source commit, source hashes and imported-page hashes describe the historical
import, not the current product version or a constraint on later guide bodies.
Preserve that provenance and the Edit page links into this repository.
Ordinary local, CI and Cloudflare builds run `npm run verify:brand-navigation`
read-only and offline. They check the member set, manifest identity, Edit page
links and provenance wrappers; in maintained mode they do not require current
page bodies to match historical import hashes. Builds must not fetch or rewrite
Brand Navigation content.

`npm run sync:brand-navigation -- <exact-40-character-commit>` is retained as a
legacy import-candidate tool, NOT the routine guide-update or forum-sync path.
It accepts no branch, tag, short SHA, default or fallback, and writes only a
transaction-unique advisory candidate under the operating-system temporary
directory. It never changes tracked files or Git. Do not apply its output over
maintained guides. Any future re-import needs Phil's explicit, separately scoped
authorization reconciling existing authored content; product release work alone
does not grant it. No forum synchronization, commit, push or deployment follows
from this ownership clarification.
