---
title: "Known issues"
description: "Recorded issues, verification limits and unresolved behavior."
editUrl: https://github.com/CodeWorksLabs/docs-codeworkslabs-dev/edit/main/src/content/docs/brand-navigation/known-issues.md
---

## RC6 published prerelease — December 11, 2026

[RC6 is published](https://github.com/CodeWorksLabs/brand-navigation/releases/tag/v1.0.0-rc.6) from source [`abe9ff6`](https://github.com/CodeWorksLabs/brand-navigation/commit/abe9ff685059738a9596dcce32de4d1b991d169e). It is a prerelease, not a claim of universal compatibility or complete manual coverage.

- **Final CI was intentionally skipped.** The earlier `91f89b5` logic candidate passed the recorded CI matrix. Only administrator sizing CSS changed afterward; those results are not a green CI result for final `abe9ff6` or proof of its CSS lint/compilation.
- **Installed checks are scoped.** Import/Appearance behavior was exercised on `91f89b5`; final `abe9ff6` was installed and checked for field layout in one 671×821 window. Settings, activation and theme attachment were preserved. Broad browser, phone, screen-reader, RTL and responsive coverage is not claimed.
- **Lifecycle limits remain.** No first-ever RC5-to-RC6 settings migration, live near-limit import, fresh installation of the published artifact, or complete final-candidate rollback/return sequence was exercised. The earlier `82d1482` pin-and-return record is historical, not final-release execution.

Historical note: E01's color-display observation was not reproduced in the later focused native-color save/restore check on `91f89b5`. Its cause is unconfirmed; this is not a newly reproduced RC6 defect or a claim of universal closure.

See the [current release evidence](/brand-navigation/source/testing-record/#rc6-published-prerelease--december-11-2026). Missing coverage is not evidence of additional product bugs. The earlier testing effort remains closed.

## Later Git updates and native admin layout

The [post-RC6 Git fixes](../release-notes/#post-rc6-git-updates) address clearing an individual icon-color source and finding navigation save errors. They are newer than the unchanged RC6 tag. Their availability must not be read as a new full compatibility or lifecycle test result.

Separately, older Discourse core `35a73da150` contains a native theme-admin label-width conflict. Discourse fixed that rule in [`528ec060`](https://github.com/discourse/discourse/commit/528ec06011e447ba7dfd6d9b902eebb2eede0625). Newer core can still show the same `2026.12.0-latest` version label, so compare commit identities. This is a core layout correction, not a Brand Navigation workaround or an E01 explanation.

## Historical RC6 preparation follow-up — December 11, 2026

Earlier candidate [`91f89b5`](https://github.com/CodeWorksLabs/brand-navigation/commit/91f89b5fb734937da895cf239447fdd020a9a883) introduced the no-growth native migration after the import/Appearance correction in `c3cd496`. Six focused local checks and the existing Configuration and Discourse Theme workflows passed. At that preparation checkpoint the sandbox still ran `82d1482`; the later installed results above supersede that evidence gap, not the identity of the earlier CI runs.

The scoped RC5 rollback and return to `82d1482` succeeded with all settings and attachments preserved. See the [follow-up record](/brand-navigation/source/testing-record/#rc6-import-correction-and-rollback-follow-up--december-11-2026) for exact revisions and limits. This does not establish complete final-release lifecycle acceptance. **E01 remains unresolved.** The earlier testing effort remains closed.

## Historical RC6 candidate status — December 10, 2026

Candidate [`82d1482`](https://github.com/CodeWorksLabs/brand-navigation/commit/82d14828622cf4b1e1d6a610e5891b73b5b4edef) passed the existing Configuration and Discourse Theme workflows. All four frontend lanes passed 50 tests, including the seven previously failing administrator checks after their fixtures were aligned with native observable settings. See the [current testing record](/brand-navigation/source/testing-record/#rc6-candidate-verification--december-10-2026).

**E01 remains unresolved.** That cycle did not establish full release acceptance or a completed rollback check. RC6 was unpublished at the time; current publication and later scoped evidence are recorded above. The earlier testing effort remains closed, and its unresolved execution-process issue is unchanged.

## October 22, 2026 disposition

The lengthy process failed to produce a clear overall answer. That is a
testing-process failure, not evidence of more product bugs.

**The testing execution is a failure that will have a resolution.** That
execution failure remains an unresolved process issue. Its resolution has not
yet been specified; closing this testing effort does not resolve the execution
failure or initiate a new investigation.

**This testing effort is closed.** Closure does not establish complete
verification, release acceptance, or an E01 fix.

RC5 publication used the existing standard GitHub CI workflows on October 22.
Their results are recorded against the candidate actually run below. That cycle
does not establish complete product coverage or resolve the earlier
testing-process failure.

## RC5 standard CI failures — October 22, 2026

At component commit `676cc4ae2982093551c2b46f66abecd5b93e74cb`,
[Configuration bundles CI](https://github.com/CodeWorksLabs/brand-navigation/actions/runs/39743682475)
passed all 45 cases. In
[Discourse Theme CI](https://github.com/CodeWorksLabs/brand-navigation/actions/runs/39743682761),
lint and all four backend jobs passed. All four system lanes passed 53 examples
each with zero failures. The theme workflow failed overall. All four frontend
targets each ran 49 tests with 42 passes and
the following seven failures:

| Administrator-bundle test                                                          | Observed actual → expected                                  |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| imported sizes and additional colors persist and reconcile                         | `#222222` → `#123abc`                                       |
| appearance completion reconciles the submitted snapshot                            | `#222222` → `#111111`                                       |
| core-header color pickers save independently and reset to theme inheritance        | `Assert.deepEqual`; log prints objects as `[object Object]` |
| imported core-header colors reconcile with their pickers                           | `#919191` → `#123abc`                                       |
| bundle completion uses its submitted snapshot and preserves unrelated color drafts | `#0088cc` → `#123456`                                       |
| additional color controls save and reset without changing header sizes             | empty string → `#ABCDEF`                                    |
| older component copies expose and save only settings they define                   | `1` → `5`                                                   |

These are the historical RC5 failures. The same seven checks pass in the RC6
candidate after correction of their non-notifying test fixtures; the current
results are recorded above. The RC5 run remains failed, and does not establish
seven product bugs.
They also do not erase the earlier scoped browser results. Exact Core
identities and the initial lint-failing run are retained in
[TESTING.md](/brand-navigation/source/testing-record/#october-22-rc5-github-ci). E01 remains separately
unresolved. RC5 publication is not an all-green
CI or complete acceptance claim.

## Implemented on main

The accumulated product changes were committed and pushed in
[`dcb01b2`](https://github.com/CodeWorksLabs/brand-navigation/commit/dcb01b28744aec1f06441ddacf713c1f8c407958).
Implementation does not establish that every behavior has been verified.

| Change                          | Implementation status                                                                                                                                                               | Verification status                                                                                                                                                                     |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Appearance color handling       | Sparse saves submit explicitly edited colors; successful responses reconcile saved colors. Native-color observers and a native-save synchronization extension are also implemented. | Saved values persisted in the named corrected browser sequence. Immediate native-field/picker display staleness remains unresolved; the display additions did not establish an E01 fix. |
| No-op Inherit all               | Empty drafts are cleared when no color change is needed.                                                                                                                            | The exact no-op reset/native-save/different Appearance save/reload regression passed at `238d5ad`.                                                                                      |
| Compact-menu keyboard entry     | The group-only submenu control was made keyboard-focusable.                                                                                                                         | Tested E02 contexts showed no issue; complete eight-context/native-phone coverage was not established.                                                                                  |
| Custom checkbox names and focus | Purpose-specific names and stable setting keys are implemented.                                                                                                                     | Names, keyboard operation, saved state, and the E03 focus correction were verified in Chrome.                                                                                           |
| Long linked-parent mobile label | Mobile-bar item width is bounded and the label can truncate while retaining the caret.                                                                                              | The exact Foundation 390x844 case passed in Chrome.                                                                                                                                     |
| Empty compact menu              | The trigger requires a renderable brand or visible navigation content.                                                                                                              | The exact empty-content case passed in Foundation and Horizon in Chrome.                                                                                                                |
| Label-only icon subscriptions   | Unnecessary subscriptions are avoided for entries that cannot display icons.                                                                                                        | E04's label-only group/child subscription and cleanup case passed on the representative frontend target.                                                                                |

The RC5 release identity is `v1.0.0-rc.5`; its tag and matching GitHub prerelease
identify the published source. The published RC4 tag/release is unchanged.

## What was verified, and its limits

- **Earlier CI:** commit `238d5ad829eb6053e5c2aefc94f495cf5f83791f` passed four
  system-test lanes with 49 examples each and 45 configuration/lint-coverage
  cases. These results apply to that commit and its recorded Core revisions,
  not the later `dcb01b2` main update. No suite was rerun for that update.
- **Later representative execution:** the recorded run completed 53 system
  examples with 51 passes and 2 failures, plus 45 frontend tests with 45 passes.
  All 21 installed fields matched that run's candidate. These are historical
  results for that snapshot, not whole-product acceptance or a suite result for
  current main.
- **Focused layout retests in Chrome:** the long-label case passed in Foundation
  at 390x844; the empty compact trigger/popup case passed in Foundation and
  Horizon. Installed mobile SCSS SHA-256:
  `32070f6abc896ed43d700368d5a2269188807f2411709c789a05ec6cf828c9e6`;
  menu connector SHA-256:
  `0cb5d98b66c72315061792eabbdde7c79ac73733b8f2c6337ccc2449a1130447`.
- **E03 in Chrome:** the checkbox-focus correction passed; names, keyboard
  operation and saved state were retained.
- **E02 in Chrome:** tested English/Arabic, light/dark, Foundation/Horizon
  compact keyboard sequences showed no issue in the actual desktop-Chrome
  mobile-view contexts. Complete eight-context and native-phone coverage were
  not established.
- **E04:** the missing label-only subscription case passed on the representative
  frontend target, within that recorded case's scope.

## What remains unresolved

- **E01:** immediate native-field/picker display staleness remains unresolved.
  Saved values persisted in the corrected save/reload sequence, but the cause
  of the stale display remains unknown. E01 is not recorded as fixed or closed.
- **Testing execution:** the process failed to produce a clear overall answer.
  This failure will have a resolution. That resolution remains open.
- **Incomplete coverage:** unrun or unreached checks remain missing coverage,
  not demonstrated product bugs. Unknown coverage is not evidence that the
  product is broken. Detailed limits are retained below.

Original configuration and normal viewport were restored after the focused
browser work. The two layout fixes remained installed in the local test fixture;
no production or published RC4 changes were made. The browser results and their
limits are summarized in the [testing record](/brand-navigation/source/testing-record/).
The implementation commit does not create whole-release acceptance or replace
the original observations and failures retained below.

## Classification meanings

| Classification                 | Meaning                                                                                                     |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Confirmed observation          | A saved run demonstrates the symptom. Product root cause may still be unknown.                              |
| Possible product issue         | Product behavior may be wrong, but test assumptions or environment remain plausible explanations.           |
| Created by testing             | A test, runner or procedure introduced the observed obstruction or incomplete evidence.                     |
| Testing limitation             | A test assumption restricts what the result can establish; its causal role may be only strongly supported.  |
| Not reproduced later           | A historical failure did not recur in the later completed runs. This does not prove it can never recur.     |
| Unverified                     | The relevant scenario was unrun or unreached. It is not a demonstrated defect.                              |
| Resolved in observed execution | The correction or existing behavior passed the named check on the recorded target.                          |
| Ghost or unsubstantiated claim | A claimed product defect goes beyond the evidence. The underlying behavior is not thereby declared correct. |

## Current observations and historical failures

| Item                                                                       | Classification                                                                              | Evidence and disposition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E01 immediate display staleness and historical native-save overwrite       | **Stale display confirmed and unresolved; overwrite corrected in the named later sequence** | On the earlier candidate, initial background #112233, text #334455, icon #223344 were verified after reload. Native background #123456 saved, while displayed background remained #112233. Saving only Appearance icon #456789 then lost the native background save; reload confirmed background #112233. After the sparse-save correction, a focused browser check observed the native value persist through the different Appearance save and reload. Immediate native-field/picker staleness remained. Its cause is unresolved; E01 is not closed. |
| E03 original keyboard helper stops after 80 Tab presses                    | **Testing limitation; likely test-caused failure**                                          | The helper had a fixed 80-key limit. The failure screenshot showed focus still in native controls preceding Appearance. This strongly supports premature exhaustion, but the full focus sequence was not recorded. The limit was replaced; the replacement has not been verified.                                                                                                                                                                                                                                                            |
| E03 automated example failed during initial page navigation                | **Historical test/page-settle failure; cause unresolved**                                   | The 10000ms client-settle limit expired with pending scroll events on the admin sidebar. Failure occurred at the initial visit, before the changed Tab helper, initial name/value checks, Space operation and reload assertions. It does not establish broken checkbox behavior. Later manual browser results are recorded separately.                                                                                                                                                                                                       |
| E03 direct browser names, keyboard operation and persistence               | **Confirmed working on the local browser target**                                           | All eleven exact checkbox purpose names were unique. Actual Tab/Shift+Tab reached every checkbox with visible focus; Space correctly toggled checked state and picker enablement. All eleven custom values matched native fields and pickers after save/reload. Six alternating controls then returned to inherited, and all mixed states/values persisted after save/reload. This is a manual result, not a passing execution of the forward-only RSpec helper. The first control took122 forward Tabs from this session's starting focus.  |
| E03 checkbox lost keyboard focus after Space                               | **Historical defect; correction verified in Chrome**                                        | Earlier Space toggles moved activeElement to BODY; original screenshots and keyboard observations are preserved. After the stable-setting-key correction, a focused Chrome check verified that all eleven Custom checkboxes retained visible focus through Space on/off toggles. Keyboard operation and saved state were retained.                                                                                                                                                                                                                   |
| Chromium launches collide on DevTools port 50062                           | **Confirmed testing-procedure defect; absent in the latest observed run**                   | Failed launches recorded Address already in use and Cannot start http server for devtools. Both requested the same port while the procedure used two workers. After command-scoped CHROME_REMOTE_DEBUGGING_PORT=0, the previously blocked mobile-submenu example passed and no collision was captured. The collision's role in the entire earlier launch timeout was not conclusively established.                                                                                                                                           |
| English minimized topic-title example fails in the interrupted first run   | **Historical failure; not reproduced in later completed runs**                              | It failed in the interrupted seed21569 run, then passed in completed seed44114 and seed10005 runs. Cause remains unknown. It is not a currently reproduced product defect.                                                                                                                                                                                                                                                                                                                                                                   |
| Local administrator-enhancement example fails in the interrupted first run | **Historical failure; not reproduced in later completed runs**                              | It failed in the interrupted first run and passed in both later completed runs. Cause remains unknown.                                                                                                                                                                                                                                                                                                                                                                                                                                       |

For E01, the existing no-op Inherit/native-save regression, intentional
same-field draft/reset example and rejection-before-persistence/recovery example
passed. These results narrow the failing observation; they do not erase it.

The earlier native name checks and frontend checkbox-name/state checks passed.
Direct Chrome checks confirmed E03 keyboard reach, toggling and saved states,
first exposed focus loss, and later verified the focus correction.

## Coverage items without demonstrated defects

| Gap                                                | Classification                                                 | Recorded status                                                                                                                                                                                                                                                                                    |
| -------------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E02 Compact-menu keyboard contexts                 | **Partly verified; remaining coverage unestablished**          | Tested English/Arabic, light/dark, Foundation/Horizon compact keyboard sequences showed no issue in the observed desktop-Chrome mobile-view contexts. No complete eight-context or native-phone gate closure is claimed. Remaining coverage is not a demonstrated bug. |
| E04 Label-only content and icon subscriptions      | **Resolved verification gap on the representative target**     | The missing label-only group/child subscription and cleanup case passed in both completed frontend runs. No defect was observed in that case.                                                                                                                                                      |
| E05 Installation, updates and restart preservation | **Partly verified; remaining coverage and fixture limitation** | ZIP import and exact 21-field identity passed. Git/update, four-prior-version flows and committed-state application restart/database/uploads preservation were not qualified. Container resume is not that durability proof. No restart or update product defect was demonstrated.                 |
| E06 Copies, removal, reinstall and restoration     | **Unverified coverage**                                        | Dedicated shared/separate-copy isolation and lifecycle procedures were not run. No removal or restoration defect was demonstrated.                                                                                                                                                                 |
| E07 Authorization, CSRF and failure handling       | **Unverified coverage**                                        | Dedicated active authorization, missing/invalid-CSRF and fault procedures were not run. This is not evidence of a security vulnerability.                                                                                                                                                          |
| E08 Genuine zoom, OS chooser and screen readers    | **Unverified or deferred human/native coverage**               | Genuine zoom and OS-chooser procedures were not run. Twelve screen-reader procedures remain deferred. No corresponding product defect was demonstrated.                                                                                                                                            |
| E09 Classic embed, HTTPS and transitions into Core | **Unverified coverage and procedure admission**                | Dedicated procedures were not run. Ordinary embed/Core-feature passes do not establish those specific results. No HTTPS or classic-embed defect was demonstrated.                                                                                                                                  |

The representative runtime evidence was gathered against one exact Discourse
2026.9.0 Core revision and a snapshot that was local and uncommitted at the time.
The later main publication does not turn that evidence into a full-suite result
for current main or establish compatibility for every release, operating system
or browser. Broader coverage remains a limitation rather than an observed
incompatibility.

## Issues created by verification tooling

| Issue                                                                           | Classification                                                         | Disposition                                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inherited 600-second whole-suite cutoff                                         | **Confirmed, created by testing**                                      | It interrupted the first system run before completion and left a surviving worker whose closure required later observation. The cutoff was removed; subsequent suites completed. Original incomplete/failure evidence was retained.    |
| Required output could be truncated while the controller still reported success  | **Confirmed verification-harness defect, repaired and exercised**      | The repaired truncation path returned controller98, success=false and retained its block. Later primary suites captured full output. This was a reporting/control defect, not a navigation defect.                                     |
| Capture child could be killed without observed exit or assured durable blocking | **Confirmed verification-harness defect, repaired and exercised**      | The repaired timeout path observed child termination, returned failure and retained the block. Complete primary-job closure was independently observed.                                                                                |
| Old RC4 archive/ledger pins prevented RC5 primary execution                     | **Confirmed procedure/binding defect, corrected for the primary runs** | Revised primary bindings passed source guards and actual installed-field comparisons. HTTPS/chooser admission was not thereby completed.                                                                                               |
| Snapshot aggregate source_bytes is null                                         | **Confirmed reporting defect created during preparation**              | The optional total was not recorded. All 67 per-file sizes/hashes and archive size/hash were verified; the existing runner does not consume that aggregate. It did not make the candidate bytes unknown. The null value was preserved. |

## Ghost claims and expected behavior

The following product-defect claims are **unsubstantiated**, rather than known
product failures:

- That the E03 results prove the checkboxes are unreachable or incorrectly
  named. The first traversal was capped; the latest example stopped before
  traversal. The executed name assertions passed where reached.
- That an unrun E02 or E05–E09 procedure demonstrates a broken feature.
- That the nine acceptance gaps represent nine confirmed product bugs.

The earlier automated stale-picker failures did not establish stored-value loss;
their later save was unreached. The original-candidate direct browser sequence
then demonstrated loss for E01's initially custom-color case. After the
sparse-save correction, saved values persisted in the named corrected sequence.
The separate no-op Inherit/native-save/different Appearance regression also
passed in its earlier run. Neither result closes the remaining immediate
native-field/picker display staleness.

Themes attached to the same component share its code and settings. That is
documented behavior, not a newly observed isolation defect.

## Recorded state and evidence

### E01 implementation follow-up — October 21, 2026

After the direct Chrome reproduction, Brand Navigation changed the
Appearance save to submit only explicitly edited colors. Untouched page values
are omitted even if the page is stale; **Inherit all** still explicitly resets
every defined color. Successful settings responses reconcile saved color
values in the page model. This is intended to prevent the demonstrated
overwrite and display the saved server values after an Appearance save.

Matching payload assertions and a stale-page persistence regression were
prepared. The correction was subsequently installed in the existing local
fixture, where the native value persisted through a different
Appearance save and reload. Immediate native-field/picker staleness remained
after the later display corrections. E01 is **unresolved**; its cause is not
established. Original failure evidence is preserved.

### Earlier stopped verification state

At that earlier stop, the E01 product edit remained local and uncommitted.
Subsequent implementation publication
and focused browser outcomes are recorded above. That earlier failing native
case did not establish an E01 fix, and E01 remains unresolved.

- [Recorded verification results and limits](/brand-navigation/source/testing-record/).
- [System regression coverage](../spec/system/brand_navigation_spec.rb).

The verification campaign remains closed. Coverage limits and unresolved issues
remain as recorded above.
