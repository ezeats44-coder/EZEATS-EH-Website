# Wikibooks technical publication checks — Preview only

This change adds read/render verification, not publication permission. Hosted
`publish` and `approve-and-publish` remain blocked by the existing store guard.
No migration, production setting change, or recipe-content change is required.

## Gates and routes

`WIKIBOOKS_CATALOG_PREVIEW=true` works only with `VERCEL=1` and
`VERCEL_ENV=preview`. Configure it only for the existing isolated Preview branch.
Keep `WIKIBOOKS_IMPORTS_ENABLED` and the existing isolated recipe database setup.

- `/api/recipes?provider=ezeats-wikibooks` reads published snapshots only.
- `/api/recipes?id=ezeats-wikibooks:red-lentil-soup` returns 404 while unpublished.
- `/recipe/?id=ezeats-wikibooks:red-lentil-soup` is the eventual public renderer.
- `/owner/recipes/preview/?id=ezeats-wikibooks:red-lentil-soup&version=2`
  renders the saved private revision through that same renderer, with a prominent
  unpublished banner. It requires the verified Clerk Owner session.
- `/api/owner-recipes?projection=1&id=...&version=2` independently authenticates
  the Owner and returns only the normalized public projection, never private notes,
  account identifiers, evidence, or attestations. It is Preview-gated and no-store.

The private page has no analytics and is noindex. The public provider does not
fall back to drafts. Default catalog results and the Staying In picker still use
only the 100 first-party records; this change does not add recommendation eligibility.
Unknown ingredient/allergen/diet evidence continues to exclude imports from
restricted queries. Source, pinned revision, history, license and adaptation credit
remain attached to the public projection. Images remain absent.

## Verification and remaining approval

Automated tests use disposable local database fixtures and injected normalized
published snapshots. They cover published-only reads, missing records, restrictions,
provider failures/timeouts, strict query validation, private projection, Owner denial,
and the hosted publication block. No hosted recipe is published to run these tests.

Real Preview checks must verify Owner rendering, non-Owner denial, guest missing
record behavior, the 100-record catalog, desktop/mobile layout and logs. A successful
private render is not evidence of a live published recipe. The first actual hosted
publication and subsequent rollback/removal checks require explicit approval.

Before any release/publication: finish Owner content/rights review, decide timing
and unit conventions without inventing source facts, approve adaptation disclosure,
and separately review a narrowly scoped publication-gate change. This Preview flag
cannot enable production reading or publication. Do not copy Preview test drafts.

Rollback: remove the branch-scoped Preview flag or use the previous Preview artifact.
There are no schema changes or hosted recipe mutations to undo.

## Explicitly approved Preview publication of revision 3

The Owner approved publishing `ezeats-wikibooks:red-lentil-soup`, revision 3,
in Preview only. `WIKIBOOKS_PREVIEW_PUBLICATION=ezeats-wikibooks:red-lentil-soup@3`
is a branch-scoped Preview exception to the hosted publication block. It requires
both existing Preview catalog and import flags. The store checks the immutable
latest revision under its transaction lock; other revisions and Production are
blocked. The Owner UI receives this capability from the server. Authentication,
review completeness, optimistic locking and normal approval transitions still apply.

This supersedes the earlier blanket Preview publication block described above,
but leaves the Production block unchanged. No picker integration is added.
Remove the Preview exception to disable further publication actions; already
published records remain readable until withdrawn through the Owner workflow.
