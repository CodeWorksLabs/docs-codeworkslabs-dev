# docs.codeworkslabs.dev

The production CodeWorksLabs Astro Starlight documentation site.

Production URL: https://docs.codeworkslabs.dev/
Cloudflare Worker configuration name: `docs-codeworkslabs-dev`

## Local verification

```sh
npm ci
npm audit --omit=dev
npm run verify:astro-analytics
npm run test:astro-analytics-docs
npm run test:brand-navigation
npm run check
npm run build
npm run test:edit-links
git diff --exit-code
npm run deploy:dry-run
```

The dry run does not publish. Deployment is deliberately separate and requires explicit authorization.

`test:edit-links` checks the built HTML, so run it after `build`. Local pages
inherit the docs repository edit URL. Explicit page `editUrl` overrides and
`editUrl: false` remain authoritative for pages which deliberately disable editing.
Analytics guides use ordinary Starlight `editUrl` frontmatter pointing at their
exact maintained files in this repository. The manifest's product commit and
imported hashes preserve release provenance; they do not freeze later guide text.

## Public documentation ownership

The one-way forum publisher is documented in [DISCOURSE_DOCS_SYNC.md](DISCOURSE_DOCS_SYNC.md).
Forum publication is explicitly controlled separately from ordinary site builds.

Each document has one editable source. Published or generated copies are not
independent authoring locations.

- **Brand Navigation:** maintain public guides in this repository under
  `src/content/docs/brand-navigation/`, including the formerly imported source
  records. Their pinned source notices record historical provenance.
- **Bluesky Comments:** maintain the overview at
  `src/content/docs/astro-bluesky-comments.md` and the six guides under
  `src/content/docs/astro-bluesky-comments/` here. Their Edit page links point
  to these exact files. Product maintainers propose public wording changes here.
  Former product-repository `docs/site/` copies are historical handoff inputs;
  do not edit them as parallel masters or import them over maintained guides.
  Historical import hashes describe the old handoff, not future page contents.
- **Analytics for Astro:** maintain all twelve public guides under
  `src/content/docs/analytics-for-astro/` here. Historical product `docs/` and
  changelog inputs are not a parallel authoring master or routine import source.
  Product code and its implementation changelog remain in the product repository.
- **Site-owned pages:** maintain the homepage, landing and trial pages here.

Normal builds use this repository's self-contained committed inputs. Product
updates do not authorize fetching newer documentation during a build. Retain
the existing approval and release boundaries. Public-doc ownership does not
enable Discourse publication or change product/account behavior.

## Analytics maintained guides and historical import

`npm run verify:astro-analytics` checks all twelve committed guide paths, manifest
identity and exact Edit links offline without changing files. Normal builds run
it before the Brand Navigation provenance check. Maintained guide bodies may
change without rewriting historical import hashes. The old
`npm run sync:astro-analytics` name remains a compatibility alias for the same
read-only verification; passing a product source checkout is rejected while
maintained mode is enabled. A future re-import requires separately approved
source reconciliation, not an ordinary product release or build.

## Brand Navigation maintained guides and import provenance

The nine Brand Navigation source-record pages and their colocated
`source/brand-navigation-docs-source.json` manifest are committed,
self-contained build inputs.
The manifest records `maintenanceMode: docs-repository`: these pages are edited
here, not regenerated from the product repository. Historical source/import
hashes record their origin, not their current content or the current product
release. `npm run build` verifies the member set, manifest identity, Edit page
links and embedded provenance entirely offline; it never refreshes them and does
not require maintained page bodies to match historical import hashes.

The legacy import-candidate command remains available for exceptional, separately
authorized source-reconciliation work, not routine releases or forum publication:

```sh
npm run sync:brand-navigation -- <exact-lowercase-40-character-commit>
```

The command accepts no moving ref or fallback. It produces an advisory import
candidate without changing tracked files. Do not apply that candidate over
maintained guides: any re-import requires Phil's explicit, separately scoped
authorization and reconciliation of existing authored content. Product release
work does not authorize re-import, application, Git changes or deployment.
It proves the exact GitHub commit object, rejects an identically named branch or
tag and any redirect/repository mismatch, and limits each source to 2 MiB and
the complete refresh to 8 MiB.
The command writes a complete, verified, transaction-unique advisory candidate
under the operating-system temporary directory and prints its path. It never
changes the tracked mirror or Git. Concurrent runs have disjoint output. If a
run is interrupted, delete only that run's isolated candidate or rerun it; the
tracked docs-repository pages remain authoritative. This historical import tool
is not the GitHub-to-Discourse publisher; forum synchronization is separate.

## Rights

Site software and content carry no repository-wide license unless a file explicitly states one. Artwork is not open licensed by publication or repository access. The public ownership wording is `© 2026 CodeWorksLabs, a WebSynergetics property.`
