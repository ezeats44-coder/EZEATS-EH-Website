# EZEATS

Static HTML/CSS/ES-module meal picker with Node 24 Vercel APIs for Clerk accounts, saved preferences/history, moderated customer reviews and owner access. The Staying In picker has 100 original EZEATS recipes, including all 28 stable legacy IDs. Every recipe is an editorially reviewed draft, **not kitchen-tested**; owner review is still required.

## Local development

Use Node 24 and pinned `pnpm@11.19.0`:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:4175. The local server provides the recipe API; a static-only server cannot load full recipe details. Guest recipes need no external credentials. Accounts require the existing Clerk environment; local reviews use `.local-data/`. Do not reuse production credentials for casual tests.

## Catalog authoring

- `server/recipes/owned/recipes.js`: original ingredient quantities and specific ordered directions.
- `server/recipes/owned/ingredients.js`: ingredient specifications, dietary evidence and allergen warnings.
- `server/recipes/owned/catalog.js`: normalization, editorial disclosure and handling guidance.
- `scripts/recipe-catalog.mjs`: generates lightweight `dist/meal-catalog.js` and the per-ID review report.
- `dist/meals.js`: unchanged validation/ranking logic consumes generated summaries; no full directions in the picker bundle.
- `api/recipes.js`: provider-neutral guest API. Full content is retrieved only when needed.

After an editorial change, run `pnpm catalog:generate`. Generated files are committed and `pnpm check` detects drift. No database migration is needed for first-party content.

## Validation

```sh
pnpm test
pnpm check
 git diff --check
```

Tests cover all 100 records, legacy IDs, one-to-one mapping, ingredient references, dietary/allergen consistency, safe cooking instructions, all 10,368 picker preference combinations, history/accounts/reviews/owner regressions, provider failures and moderation boundaries. `check` validates generated files, JavaScript syntax, HTML links and assets. There is no separate TypeScript compiler, formatter, linter or compiled build step.

## Hosting and boundaries

The next owner-only recipe workspace is implemented locally under `/owner/recipes/` and gated off in hosted environments by default. See [owner workspace, migration and preview approval steps](docs/owner-recipe-workspace.md). `pnpm dev:recipes` uses a local PostgreSQL database and development Clerk authentication; `pnpm verify:recipes:browser` runs a disposable simulated-owner fixture. No recipe database migration or deployment has been performed for that work, and the public picker still uses only the 100 file recipes.

The existing `vercel.json` installs with the frozen lockfile, serves `dist`, and deploys Node API functions. Existing production configuration uses Clerk keys, `DATABASE_URL` for customer reviews, and `REVIEW_ADMIN_USER_IDS` for server-side owner authorization. Recipe data adds no external service. This branch prepares https://www.ezeatseh.com/ as the primary URL; the existing production domain remains supported. A push can trigger deployment, so do not push this catalog branch before review.

TheMealDB stays opt-in localhost development only. Public recipe submissions, image uploads and hosted recipe providers remain disabled. The new owner recipe API is separately feature-gated and uses a dedicated recipe connection, never the review database by fallback. The historical proposed moderation SQL remains unapplied and is superseded by the locally tested workspace migration. No new tracking or nearby-food MVP is included.

See [recipe architecture](docs/recipe-catalog.md), [100-recipe authoring and safety notes](docs/first-party-100.md), and [per-recipe review report](docs/recipe-review-report.md). The [previous preview audit](docs/recipe-preview-audit.md) is historical evidence for the earlier 28-meal foundation, not the current catalog's completion status.

## Invitation-only contributor beta

See [implementation and release gates](docs/contributor-beta.md), [unpublished privacy draft](docs/contributor-privacy-draft.md), and [verification report](docs/contributor-beta-verification.md). `pnpm verify:contributors:browser` starts a disposable local database and simulated accounts on port 4195. The beta is deployed with server-side invitation gating. Public submission, uploads and third-party imports remain disabled. Historical preview notes do not authorize production changes. See docs/audit-remediation.md for the current release work.

## Release validation and operations

Vercel builds run `pnpm test && pnpm check`. The same checks run in GitHub Actions with pinned pnpm 11.19.0 / Node 24. `pnpm metadata:generate` updates static recipe detail pages and the sitemap from the unchanged first-party catalog. Public URLs are generated from `dist/site-config.js`. See `docs/domain-migration.md` before deploying the domain transition.

Profile requests now require the existing `RECIPE_DATABASE_URL` connection and contributor migration, including SELECT/INSERT/UPDATE privileges on `recipe_contributor_limits`. This provides shared rate limits and transaction-scoped locks for Clerk metadata writes; no profile answers are copied into Neon. Authenticated local testing must use an isolated database; never use production credentials.

## Step 5 local Cookbook import queue

`pnpm dev:cookbook` runs the disposable, simulated-Owner Wikibooks import/review
sandbox. It stages one pinned, attributed CC BY-SA 4.0 source into the existing
recipe workspace, with no live provider calls or automatic publication. Hosted
imports remain disabled. See [scope, licensing and release gates](docs/wikibooks-import-queue.md).
