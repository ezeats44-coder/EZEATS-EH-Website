# Red Lentil Soup: cost and recommendation proposal

Status: prepared for Owner review, NOT approved for Production picker enrollment.
Recipe: `ezeats-wikibooks:red-lentil-soup`, published revision 3; public digest `8a0ed6fd5eb9e5ed74dd12ac4c687fc7564dbf69ee1c127b57ecfd8ed8fc76dc`.

## Proposed metadata

- Cost: **USD $2 per serving** (four portions; $8 planning allowance per pot).
- Time: 60 minutes estimated (15 preparation + 45 cooking), unchanged.
- Heat: 0 / No heat: no chili or hot spices specified. Garlic is aromatic, not a promise that nobody will perceive pungency.
- Mood: comfort. Familiarity: classic crowd-pleaser (`adventure: 0`), an editorial dish-style judgment, not personal familiarity or prior history.
- Meal type: soup; cuisine remains “Cuisine not specified by source”. Do not invent regional origin.
- Dietary tags: none approved. Allergens: unknown/not comprehensively verified; no safe or allergen-free claims.
- Price category: budget, proposed only. No imported image.

## Cost evidence and assumptions

Checked 2026-11-28: US Walmart online listings, not a specific Colorado Springs store quote. Prices, produce size, package availability and local taxes vary. These are ingredient-use estimates; buying full packages costs more. No purchase, scraping, or provider integration.

| Ingredient used | Pricing reference / explicit assumption | Allocated allowance |
|---|---|---:|
| 1/2 lb lentils | 1 lb listed $2.18; half package $1.09 | $1.10 |
| 1 onion | Each listed about $0.71; size unspecified | $0.90 |
| 2 carrots | 2 lb bag listed $2.26; assume about 200 g total for costing only, not a recipe change | $0.75 |
| 2 garlic cloves | Bulb listed $0.72; allocate up to half bulb, no fixed clove count claimed | $0.40 |
| 1 tablespoon oil | 17 fl oz listed $6.12; roughly 34 tablespoons | $0.25 |
| 1 bay leaf | 0.12 oz jar listed $2.98; count unknown, conservative editorial portion allowance | $0.50 |
| 6 cups tap water | Small editorial utility allowance; not bottled water | $0.10 |
| **Allocated pot subtotal** | Rounded allowances | **$4.00** |
| **Proposed picker allowance** | Double subtotal to allow for variation and uncertain produce sizes | **$8.00 / pot = $2.00 / serving** |

References: [lentils](https://www.walmart.com/ip/876645227), [produce listings](https://www.walmart.com/browse/food/fresh-vegetables/976759_976793_8910423), [olive oil](https://www.walmart.com/browse/food/olive-oil/great-value/976759_976780_9959366_8252266_6438079/YnJhbmQ6R3JlYXQgVmFsdWUie), [bay leaves](https://www.walmart.com/c/kp/bay-leaves-great-value).

This is an editorial planning estimate, not guaranteed local pricing, nutritional advice, or kitchen testing. Owner should approve the estimate, assumptions, date/region and metadata explicitly before a Production enrollment release. Canada/CAD pricing is not covered.

## Preview integration

`WIKIBOOKS_PICKER_PREVIEW=true` works only with the existing Preview catalog gate and Vercel Preview environment. `/api/config` exposes only a boolean; the candidate endpoint returns one published-only, exact-version/digest summary with clearly marked proposed metadata. It never modifies the recipe revision, license or published page. The existing ranker receives an additional catalog argument; scoring is not duplicated. Unknown cost is NOT filled on other recipes.

The normal guest picker uses this summary only in opted-in Preview. Signed-in users retain saved preferences. Any diet, allergy, free-text avoid or dislike restriction excludes this unverified import conservatively. Unsupported allergies retain the existing global exclusion behavior. No exclusions are relaxed to force a result. The first-party catalog is the fallback on configuration/network/database failure.

Imported choice IDs remain namespaced. The profile API independently checks the environment and currently published exact candidate before saving an imported choice; client-provided approval/metadata is not accepted. Existing idempotency and 20-choice retention apply. Repeat history adjusts ranking without reintroducing restricted recipes; unknown cuisine does not earn a fabricated familiarity bonus. Recipe links preserve the namespace and original attribution. Removal, replacement or content mismatch disables new enrollment/choice writes. Earlier history remains private; do not erase a user's other choices for testing.

No migration, Production flags, content publication, paid service, tracking or new provider call. Preview test choices must be identified; do not claim real session persistence passed until exercised. Production still has 100 file recipes.

## Approval still needed

Approve or adjust the $2 estimate and assumptions, comfort/classic/no-heat classification, and unrestricted-only eligibility. Then review the real Preview picker/history evidence and authorize a separately gated Production release. This Preview flag is intentionally ineffective in Production, even if copied there. Do not enable Production by changing its meaning.

## Owner-approved production enrollment
The Owner approved the USD $2 estimate and recommendation metadata after the real Preview history check. Production uses a separate `WIKIBOOKS_PICKER_PRODUCTION` exact ID/revision/public-content-digest gate plus the existing production catalog-read flag. The Preview flag remains Preview-only. Only published revision 3 with the reviewed digest may join; no recipe content or database migration changes. The original 100 recipes remain unchanged. Roll back the application to deployment `dpl_5tMHw8SyhEGXUq96WzWvC3pyZej1` to immediately restore the previous picker. Disabling the new flag and rebuilding also removes enrollment. Existing private history is retained.
