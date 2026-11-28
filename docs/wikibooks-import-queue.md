# Step 5: Wikibooks Cookbook — local Owner import queue

## Current scope (2026-11-27)

Implemented in isolated `codex/step5-owned-import-queue`, based on production source
`b0cd120f481e76b4cdb42fbfe7e90b9e81c704d2`. No push, deployment, hosted database
write, migration, environment change or account/access change. Steps 1–4 stay
closed. Step 6 is outside scope. No paid service or automatic publication.

One manually inspected candidate: **Red Lentil Soup**, ID
`ezeats-wikibooks:red-lentil-soup`. This is a licensed-provider adaptation, not an
original EZEATS recipe. The 100 file recipes, their licenses and picker stay unchanged.
The server has no upstream HTTP client, arbitrary URL input or bulk importer.

## Source and licensing review

- Original: https://en.wikibooks.org/wiki/Cookbook:Red_Lentil_Soup
- Pinned text: https://en.wikibooks.org/w/index.php?title=Cookbook:Red_Lentil_Soup&oldid=4518501
- Contributor credit/history: https://en.wikibooks.org/w/index.php?title=Cookbook:Red_Lentil_Soup&action=history
- Discussion reviewed: https://en.wikibooks.org/wiki/Cookbook_talk:Red_Lentil_Soup
- License: https://creativecommons.org/licenses/by-sa/4.0/
- Wikimedia reuse terms: https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use#7._Licensing_of_Content

The page footer links CC BY-SA 4.0. The permanent revision is dated June 21, 2025.
No additional text-credit notice was found in this page/history/discussion review.
CC BY-SA permits commercial adaptation with attribution, a license link, disclosure
of changes and share-alike licensing of adaptations; it does not imply endorsement.
Wikimedia permits attribution through the source/history links. Recipe text and
EZEATS adaptations here are CC BY-SA 4.0. This does not relicense unrelated
first-party recipes or application code. No image rights were evaluated or assumed;
images are omitted. Each future source needs its own review, including any imported
text notices. A category such as Vegan is not safety evidence.

The source lacks prep/total timing. Draft times and cost are null, dietary claims
are empty, and safety/allergen evidence and rights acknowledgement require Owner
review. Structured steps, metric approximations, chosen oil/water options and bay-leaf
removal are disclosed adaptations. Optional variations/photo omitted. No kitchen
test has been performed. Difficulty/mood/budget/heat/familiarity are editable local
editorial defaults only, flagged in private notes and excluded from recommendations.

## Local verification and routes

`pnpm dev:cookbook` opens a loopback-only server on port 4198 with an in-memory
PGlite database and an explicitly simulated Owner. Start at
http://localhost:4198/owner/ → Manage recipes → Cookbook import queue (local).
The fixture banner can switch to a signed-out guest. This is not real Clerk login.
Stopping the process discards all test records. Do not enter real unpublished content.

- `/owner/recipes/imports/`: staged-candidate selection; one candidate in this pass.
- `/api/owner-recipe-imports`: mounted by this local runner ONLY; GET candidates,
  POST `{candidate: "red-lentil-soup"}`. No hosted API file exists.
- `/owner/recipes/?id=...`: existing editor, comparisons, revision history and decisions.
- `/api/owner-recipes`: existing per-request server Owner authorization and rate limit.
- `/recipe/?id=ezeats-wikibooks:red-lentil-soup`: local public-style detail after a
  disposable local approval/publication, using `/api/local-import-recipes`.

The current local fixture deliberately does not implement sign-in, preferences,
feedback or contributor administration. Those regression tests remain in the full
suite. No production credentials are loaded. No new environment variables required.

## Data and security

Reuse existing recipe records, immutable revisions and append-only moderation events.
No schema changes. Origin is `licensed-provider`; provider is `Wikibooks Cookbook`.
Provenance lives in the immutable revision's `importSource` JSON. Each source stores
original title, immutable revision, source and history links, contributor credit,
license link, review date and private review notes. Public projection explicitly
includes attribution/change notes but excludes actor IDs, private notes and attestations.

Owner authentication remains verified Clerk ID + existing server-side allowlist.
The local test injects a simulated verifier only in the loopback runner. Methods,
origins, JSON media type, strict fields, 2 KB import requests and shared DB-backed
Owner operation limits are enforced. Client identities, roles and URLs are not accepted.

Stable source-derived IDs prevent repeated imports of the same page from creating
new drafts. Repeating the same candidate resumes the saved record; changed source
revisions are rejected for editorial reconciliation, never overwritten. SQL uses
parameters and atomic transactions. The immutable first revision records the source.
Edits retain it, require updated public adaptation notes when content changes, and
cannot erase contributor credit, change the license or add images. Generic create
cannot forge an imported record. This is exact-source dedupe, not semantic similarity
or plagiarism detection across unrelated recipes.

Staging never publishes. The existing submit → approve → publish workflow checks
complete quantities, timings, steps, rights and evidence. A published edit keeps the
last approved public version until replacement approval. Removal clears only the
publication pointer and preserves audit. Suitability stays unverified; unknown evidence
cannot satisfy hard exclusions. Publication does not grant picker eligibility.

## Before anything goes live

1. Owner reviews the adaptation, timing, quantities, cooking directions, attribution,
   license obligations and actual evidence. Local test estimates are not approved data.
2. Review this exact isolated diff and approve an isolated Preview deployment and
   Preview database use. Hosting is intentionally blocked even if the local flag is set;
   explicit reviewed release wiring is still required, not merely an environment toggle.
3. Mount the authenticated import boundary only for approved Preview; review contributor
   wrapper dispatch for licensed-provider edits, since this local runner disables that
   wrapper. Use real development Owner and non-Owner sessions to test complete lifecycle,
   source projection, rollback and no public draft exposure. No account permissions change.
4. Decide public licensed-catalog routing/availability separately. The current production
   recipe API rejects these IDs. Add provider-neutral catalog integration only after tests.
   Picker inclusion requires separately reviewed metadata and conservative exclusions.
5. Obtain explicit production release and recipe-publication approval; use verified commit,
   application rollback target, no automatic imports and no provider/image activation.

No production migration should be necessary for this JSON-based implementation; recheck
schema compatibility and privileges at release. Application rollback restores the prior
release; never delete immutable history or owner-created data. Local cleanup is simply
stopping the disposable fixture. No real invitations, notifications, uploads or tracking.

## Verification record

- Baseline: 208 tests passed before edits.
- New tests: 20 import/provenance/security/transaction cases; total 228 passed.
- Pinned pnpm 11.19.0 frozen install, full test and repository check completed.
  102 JS syntax files, 100 generated recipe summaries and 100 static detail pages,
  local HTML links/assets, production dependency audit and diff whitespace checks passed.
  No separate lint/typecheck/formatter exists; Vercel build is the same test + check pair.
- Real browser, simulated Owner: Owner dashboard → catalog → import queue → stage;
  incomplete timing blocked submission; draft edit/save/refresh preserved revision 2;
  resume did not duplicate; preview showed source, history, license and adaptation notes.
- Desktop 1280×900 and phone 390×844 queue screenshots; mobile page had no horizontal
  overflow. Keyboard Enter resumed; Tab reached Sign in with visible outline.
- Signed-out mode denied queue content. Guest picker used open mood, no diet, 30 min,
  $10, medium heat, Surprise me; returned Cabbage & peanut slaw bowls (15 min, $5),
  then loaded its existing recipe details. No browser errors on that final path.
- Approval/publication/replacement/removal and cross-user/server denial were exercised
  against disposable PGlite through automated handlers/store tests, not a real Clerk
  session or production. Browser publication under a real Owner is NOT verified here.
- Real sign-in, live Owner identity, Neon, hosted routes and hosted function logs were
  deliberately not exercised. No full screen-reader assistive-technology run performed.
- Test fixtures are local/in-memory only; stopping the fixture discards them. No records
  were imported into Preview or Production. Timing edits in the browser were labeled
  LOCAL TEST, untested estimates, never editorial approval.

`wikibooksPublishedProvider` implements the existing provider-neutral search/get/normalize
boundary for local approved projections; it is not registered with the hosted catalog.

## Changed files

- `server/recipes/imports/candidates.js`, `source.js`, `handler.js`, `provider.js`:
  single reviewed manifest, provenance validation, protected local staging and neutral provider.
- `server/recipes/workspace/input.js`, `store.js`: explicit imported namespace/rights,
  immutable provenance, transactional idempotent staging and existing review lifecycle.
- `dist/owner/recipes/imports/index.html`, `dist/owner-imports.js`: Owner candidate queue.
- `dist/import-attribution.js`, `dist/owner-recipes.js`, `dist/recipe.js`: source footer,
  pinned import fields, adaptation notes and local detail rendering.
- `dist/owner-recipes.css`, `dist/styles.css`: compact readable attribution styling.
- `scripts/cookbook-dev.mjs`, `package.json`: explicit disposable local runner.
- `tests/cookbook-imports.test.js`: 20 focused tests.
- `README.md`, `docs/wikibooks-import-queue.md`: scope, rights, verification and release gates.

A signature scan of all 18 changed/new files found no credential patterns. Neither
`pnpm-lock.yaml`, production auth/configuration, file-based recipe data nor sources/
changed. Local fixture process stopped; all in-memory test records discarded.
