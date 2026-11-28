# Wikibooks batch one — conditional release review

Owner authorization: prepare, test, publish and enroll **up to 12 qualifying recipes**, leaving existing recipes unchanged. This is permission to release passing records, not a requirement to fill twelve slots.

## Baseline and isolation

Branch `codex/wikibooks-batch-one`, isolated from production commit `25d9922e1d4dd843a742b1bba96399e6980cfa36`. The dirty development checkout is untouched. Production rollback target: `dpl_842KyPSEQYrnqNxxiygSJg4otADc`, `ezeats-io0hlwjl7-eze-ats-eh.vercel.app`. Existing catalog: 100 file recipes, Red Lentil Soup revision 3 and Tabbouleh II revision 4. Existing source records, public fixtures and enrollment approvals are unchanged. No database migration, new service, paid provider, tracking, image or contributor change.

## Screening decision

Twelve sources screened; three advance to Preview. None is represented as kitchen-tested or allergen-safe. All are single-source licensed adaptations, not EZEATS-owned content. No recipe is automatically staged, approved or published by deploying code.

| Candidate | Decision | Reason / required disclosure |
|---|---|---|
| Yetsom Shiro | Preview candidate | Pinned 4518700; four modest stew portions; 45-minute editorial estimate; hot; USD 4 ingredient-use estimate. Water selected, measured salt, no unmeasured garnish. Cook flour thoroughly. |
| Baba Ganoush | Preview candidate | Pinned 4629606; ten small dip portions, not full meals; 60-minute estimate replaces source's implausible 15 minutes; raw garlic bite means heat 1; sesame; USD 2 per dip portion. |
| Deviled Eggs | Preview candidate | Pinned 4613698; six snack portions; 15 minutes **requires already hard-boiled, chilled, peeled eggs**; mustard heat 1; eggs/mustard; USD 2 per snack portion. |
| Potato Pancakes | Hold | Source four large potatoes and small pan batches do not support a reliable 60-minute picker ceiling. No quantity scaling or invented yield to force eligibility. |
| Socca | Hold | Source specifies a very large 20-inch baking surface. Practical smaller-pan batch count/timing needs testing before a 60-minute recommendation. |
| Pupusas | Hold | Missing quantities for core masa and water; cannot fill these from another recipe. |
| Spanakopita | Hold | Sheet-count inconsistency and baking/rest/preparation exceed the picker ceiling. |
| Gazpacho | Hold | Conflicting water measurements and unquantified garnish/ice; needs a separate adaptation review, not silent normalization. |
| Chilaquiles | Hold | Unquantified frying oil and cheese; frying method needs a complete safety/timing review. |
| Bibimbap | Hold | Multiple component quantities and safe egg/bean-sprout preparation require further review; no inferred whole-meal time. |
| Ghanaian Peanut Soup | Hold | Unclear okra handling and incomplete timing/handling review for chicken. |
| Adobo Chicken | Hold | Frying oil and accompaniment quantities not fully specified; source preservation language must not be repeated as safe-storage advice. |

Production Owner inventory was inspected read-only: only Soup and Tabbouleh are published database recipes; remaining records are removed release tests. No new candidate is a duplicate of their titles or methods. Compared the complete first-party title list and closest preparations: Shiro uses chickpea flour, not the existing whole-chickpea curries; Baba is an eggplant/tahini dip, not eggplant/chickpea stew; Deviled Eggs use stuffed cooked halves, not skillet eggs/frittata. Preview inventory must also be checked before staging.

## Source and rights review

Each candidate retains the exact original page title, permanent revision URL, contributor-history link, source credit, CC BY-SA 4.0 link and public adaptation notes. Page footers and histories checked 2026-11-28; the three candidate discussion links are red links (no existing discussion). No additional text-attribution notice observed. Images and nutrition are excluded. This is a documented license review, not a warranty of authorship or kitchen testing.

- https://en.wikibooks.org/wiki/Cookbook:Yetsom_Shiro_(Ethiopian_Vegan_Chickpea_Stew)
- https://en.wikibooks.org/wiki/Cookbook:Baba_Ganoush
- https://en.wikibooks.org/wiki/Cookbook:Deviled_Eggs
- https://creativecommons.org/licenses/by-sa/4.0/

The staged revision has `copyrightConfirmed:false`. A real authorized Owner must confirm the license in the existing editor and save revision 2. The exact public projection is fixed in `tests/fixtures/wikibooks-batch-one-public.json`; digests and recommendation metadata are in `dist/wikibooks-batch-one.js`. Private notes, attestations and Owner identities never enter the public fixture.

## Timing, cost and safety

Estimates are editorial allowances, not tested promises or local checkout quotes. Ingredient sizes, appliance performance and packages vary; follow doneness/package requirements even if longer. No unlisted accompaniment is included in timing or cost. Existing whole-meal ranking can return sides/snacks, so descriptions prominently identify portion purpose.

US retail references checked 2026-11-28:
- Six prepared eggs USD 3.77: https://www.walmart.com/tp/hard-boiled-eggs . USD 12 batch allowance includes a generous USD 8.23 for measured condiments; six snack portions = USD 2.
- Eggplant USD 1.66/lb: https://www.walmart.com/ip/44391086 . Tahini 11 oz jar USD 6.86: https://www.walmart.com/ip/2334742274 . Allocate up to USD 2.49 eggplant plus the entire tahini jar despite using only two tablespoons, plus USD 10.65 lemon/garlic/oil/salt allowance; USD 20 / ten dip portions = USD 2.
- Goya chickpea flour 16 oz USD 8.20: https://business.walmart.com/ip/Goya-Chickpea-Flour-16-Oz/2505456479 . Allocate the whole flour pack, USD 3 onion/garlic, USD 1 oil and USD 3.80 measured spices; USD 16 / four portions = USD 4.

These are ingredient-use allowances with reference prices, not claims that every pantry package can be bought for those totals. Taxes, delivery and accompaniments excluded. Canada pricing is not claimed.

Safety sources reviewed:
- https://www.canada.ca/en/health-canada/services/meat-poultry-fish-seafood-safety/eggs.html
- https://www.canada.ca/en/health-canada/services/general-food-safety-tips/safe-internal-cooking-temperatures.html
- https://ask.fsis.usda.gov/article/How-do-you-handle-and-store-eggs-safely
- https://www.fda.gov/media/82227/download

All imported suitability remains unverified, with no dietary tags; any explicit diet/allergy/avoid/dislike restriction excludes them. Empty allergens never means safe. Packaged flour, spice blends, mayonnaise and mustard require label checks. No medical, nutrition or cross-contact guarantees.

## Separate release gates

New non-secret environment names, independently scoped to Preview/Production:
- `WIKIBOOKS_BATCH_ONE_PUBLICATION`: comma-separated exact `id@version:sha256` entries from the reviewed manifest.
- `WIKIBOOKS_BATCH_ONE_PICKER`: independent exact entries; publication never implicitly enrolls a recipe.

Unknown entries, duplicate tokens, changed versions/content, missing records, unpublished records and disabled catalogs fail closed. Existing Soup/Tabbouleh flags remain unchanged. Production entries stay unset until real Preview publication, public rendering, guest filtering and authenticated history checks pass. No wildcard approvals.

Preview uses existing isolated database and development Clerk configuration on `codex/owner-recipe-preview`. Git-connected builds run all tests and validation. A new Preview requires the real Owner sign-in and an unrestricted test-account history check. Stage only the three candidate keys, confirm rights, save exact revision 2, submit and approve. Compare every public digest and test desktop/phone, API errors, denied Owner access, restrictions and history. Only passing records may receive Production approvals; never copy Preview database records or personal data.

Production plan: preserve rollback deployment and 102 existing public records; apply only approved non-secret exact batch flags; release the tested source through main; stage independent Production drafts through Owner workflow; compare normalized digest before publication and picker enrollment. Verify full catalog, guest/signed-in filters, history, attribution and logs. On failure, remove only affected new publication via Owner workflow, disable its picker entry and restore the prior application deployment if needed. Retain private audit history; never drop tables or change original recipes.

## Verification status

Preparation in progress. No new recipe staged or published in either environment yet. Real hosted checks and Production release remain outstanding. Do not treat this report as a completed release.

Local verification: 271/271 tests passed, including transactional revision-2 publication and changed-revision denial, every supported guest time/budget/heat/diet combination, explicit signed-in exclusions, exact-content gates, malformed client payloads, history retry handling and original feature regressions. `pnpm check` verified 100 static records/pages and 113 JavaScript files plus local links/assets. Diff check passed. Credential-pattern scan found no matches. No separate lint/typecheck/build compiler is configured; the production build runs the same test and check scripts. Preview branch settings were inspected by name; existing isolated database/auth settings were retained. New exact batch flags were set only for Preview.

## Hosted Preview follow-up — 2026-11-28

Real Owner authorization passed. All three were staged independently through the Owner UI. Rights were explicitly confirmed by the Owner for this Preview. Deviled Eggs and Baba Ganoush revision 2 published in Preview and their public pages, ingredients, ordered directions, attribution and unverified-suitability warnings rendered without console errors. Shiro revision 2 remained pending because the editor serializes meal-type checkboxes in UI order (dinner, soup) while its reference fixture had soup, dinner. Corrected only that new candidate/fixture order and its exact digest; added a serialization-order assertion. No publication guard was weakened and no existing recipe changed. All 271 tests and full validation passed with pinned pnpm 11.19.0. A corrected Preview is required for Shiro publication and final picker/history checks. Production is unchanged.
