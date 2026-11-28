# Stage 5 private curation ledger

Internal planning only. No publication, picker enrollment or global flag changes authorized. No spend. No Step 6 work.

## Finish line and sequencing

Target is **125 total recipes**, not 125 imports. Baseline: original 100 plus approved Red Lentil Soup = 101 live. Need 24 net additions. Tabbouleh II is standalone private Preview revision 1, not counted as live. If subsequently approved, 23 more distinct additions remain. Allocate those as 8 / 8 / 7; rejected candidates are replaced within slots, never added to inflate the count. All future live totals are conditional on explicit publication and separate picker approval.

Finish the standalone Tabbouleh review preparation first (done). Then prepare one batch for private Owner review. Later batches remain planned. A batch summary may support one review response identifying exact recipe IDs/revisions, but may not bypass each recipe's rights, completeness, safety, publication or eligibility gates.

## Mandatory no-blending and deduplication rule

Do not blend any two recipes, including two Wikibooks entries. Do not blend with, rewrite or alter an EZEATS original. For essentially the same dish, keep the original and replace the import candidate. Trivial substitutions, garnishes, alternative spellings and renamed dishes do not create a distinct meal. Similar ingredients are acceptable only when the finished dish and method are meaningfully different.

Before admitting a candidate: compare normalized title and aliases AND full ingredients, method and finished dish against all 100 owned records, live Red Lentil Soup, every existing private draft, and the other batch candidates. Title-only checks do not pass. Source references remain separate from owned content. One pinned English Wikibooks recipe per candidate; preserve contributor history, exact license and adaptation notes; no photos, scraped collections or third-party recipe blending.

## Current inventory and checks

Original records reviewed from server/recipes/owned/recipes.js and docs/recipe-review-report.md. Preview Owner list includes Tabbouleh, Red Lentil Soup, and removed contributor test salads; compare new salads against those too. Tabbouleh is an herb-and-bulgur salad, not the original quinoa-cucumber or lentil salads: substantial different grain proportion, herbs and method; no existing bulgur recipe found. Do not import Tabouli/other tabbouleh variants.

## First batch: eight slots, not yet staged

The following is a research shortlist, **not eight verified/review-ready recipes**. Only pin and stage after quantity/method conflicts and rights review are resolved. Fewer is preferable to invented fixes or low-quality padding.

| Slot | Candidate/source | Current source evidence | Gate before staging |
|---|---|---|---|
| A1 | Socca (Italian Chickpea Flatbread) | revision 4501211; flour batter baked thin, distinct from topped wheat flatbreads | Pan size/batch count and timing; metric amounts preferred over inconsistent cup equivalents; handling hot pan; rights history |
| A2 | Baba Ganoush | revision 4629606; roasted eggplant-tahini dip, distinct from original eggplant-chickpea tomato pot | Source 15-minute total not established; garnish quantity unspecified; sesame; rights history |
| A3 | Deviled Eggs | revision 4613698; filled hard-boiled egg halves, distinct from skillet eggs | Prepared-egg assumption, unspecified seasoning amounts, eggs/mustard/package allergens; rights history |
| A4 | French Onion Soup | revision 4518404; onion broth with bread/cheese gratin, distinct from bean/lentil soups | Conflicting broth/cup and wine measures; seasoning/bouquet quantities; alcohol and broth labels; rights history |
| A5 | Potato Gratin | revision 4523312; thin layered cream-baked potatoes, distinct from microwave broccoli potatoes | Unqualified pint, unspecified greasing/nutmeg/seasoning, pan size and timing; rights history |
| A6 | Gazpacho | source page inspected; raw blended cold soup distinct from existing cooked soups | Conflicting pint/deciliter, unspecified seasoning/ice/garnish amounts; pin revision and rights |
| A7 | Replacement required | Falafel 4515539 held: drained 2 cups versus overnight expansion to 4 cups; implausible spice masses; external recipe reference | Do not blend in another falafel recipe to repair this source. Select a different clean standalone source/dish |
| A8 | Replacement required | Panzanella page not retrieved; not a verified candidate | Verify an alternate complete source and distinctness before selection |

## Later batches: planned only

B has eight slots and C has seven. Candidate pool (not admissions or fixed count): Spanakopita; Cornmeal Pancakes (Arepa); Okonomiyaki (Japanese Savory Pancake); Colcannon; Sudanese Ful Medames; Onigiri; Irish Soda Bread; Koshari (Egyptian Rice with Pasta and Lentils); Greek Moussaka; Bigos (Polish Cabbage Meat Stew); Jambalaya; Paella; Shepherd's Pie; a filled savory tart; a steamed dumpling dish. Exact stable pages/revisions and alternates must be selected and fully checked before locking these batches. No claim that this pool has passed quality/deduplication.

Known holds: Spanakopita lists 12–20 phyllo sheets but directions consume 18–24; Arepa source cup/weight conversions conflict and griddle oil lacks quantity; Okonomiyaki has unquantified meat/toppings and inadequate temperature evidence; Colcannon uses ambiguous oven heat; Shahan ful is marked incomplete; Pierogi requires a separate filling recipe and is excluded under the no-blending rule. Reject Shakshuka as too close to the existing tomato breakfast skillet unless a substantive dish distinction can be established; do not count it now. Reject other lentil soup variants and generic grilled cheese variants as padding.

## Remaining work

Resolve or replace first-batch holds, verify source history/rights and choose exact standalone revisions, complete per-recipe ingredient/method comparisons, prepare conservative private drafts, run normalized-schema/dedupe/public-exclusion tests, deploy only to configured isolated Preview, stage through verified Owner access, reload and inspect every draft, and produce one private batch review summary. No batch recipe is staged yet. Production remains at 101. No content approvals inferred from preparation authorization.
