# Wikibooks picker readiness — Preview only

Red Lentil Soup revision 3 is publicly readable in Production, but publication does not enroll it in recommendations. This release adds only a read-only Owner assessment, not ranking or enrollment.

## Preview checks

Open `/owner/recipes/eligibility/?id=ezeats-wikibooks:red-lentil-soup&version=3` while signed in as an authorized development Owner. The page calls the existing protected Owner API using `eligibility=1&id=...&version=3`. The server requires the existing Preview catalog flag, verified Clerk Owner ID, bounded ID/version input and rate limit. Production always denies this report. No new environment setting or migration is required. The existing isolated Preview recipe database is used; no records are written.

The report checks immutable content completeness, current publication, time, cost, missing metadata approval and missing picker integration. It runs time/budget and heat scenarios plus the existing conservative restriction matcher. Each scenario is explicitly a partial check, never a recommendation or approval. Private notes, account IDs and evidence are not returned. The report is unindexed, has no analytics, uses plain text and announces loading/errors.

## What remains before eligibility

1. Supply and approve a defensible USD per-serving cost estimate with pricing date, region and basis. Do not infer cost from the existing `budget` default. Unknown cost fails every supported budget.
2. Approve recommendation metadata independently: proposed heat 0 based on the approved no-chili ingredients; soup meal type; comfort mood and familiar classification need editorial judgment. These are style labels, not personal history. Cuisine is unspecified; do not invent one.
3. Preserve the approved 60-minute estimate. It excludes 15/30-minute searches. Adding cost to content creates a new immutable revision and requires a separately approved publication/content digest; do not overwrite revision 3.
4. Keep dietary, allergy and ingredient-exclusion requests excluded while suitability evidence is incomplete. Empty allergen arrays never establish safety. Validate free-text avoid/dislike and unsupported allergies through the same signed-in restriction path; do not weaken it.
5. Build and separately test a published-only, exact-revision enrollment adapter into the existing ranking path. The current ranker and account-history validation recognize only the 100 file-based IDs. Preserve namespaced IDs, recipe navigation, history round trips, attribution and conservative ingredient matching. No fallback to drafts or relaxed filters. Avoid duplicating scoring logic.
6. Verify guest and real signed-in Preview selection, all limits, refresh/back, choice/history, source links, database failure fallback to the unchanged first-party catalog, desktop/phone and keyboard. Test removal or superseding revisions withdrawing eligibility.
7. Obtain explicit Owner approval for Production picker enrollment of the exact content and metadata. Keep an immediate opt-out and existing catalog fallback.

## Current release boundaries

- `eligible` and `productionPickerEnabled` remain false in every report.
- No public picker scripts, account/history behavior, recipe content, schema or Production settings changed.
- No recipe enrollment, images, provider calls, paid services or tracking.
- Local test suite uses isolated fixtures; no hosted test mutations.
- Rollback: restore the preceding Preview branch commit. No database rollback needed.
