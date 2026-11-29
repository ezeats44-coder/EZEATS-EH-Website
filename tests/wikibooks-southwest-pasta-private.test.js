import test from 'node:test';
import assert from 'node:assert/strict';
import {southwestPastaCandidate as candidate} from '../server/recipes/imports/southwest-pasta.js';
import {candidates} from '../server/recipes/imports/candidates.js';
import {normalizeContent,publicRecipe,requireComplete} from '../server/recipes/workspace/input.js';
import {assessPickerEligibility} from '../server/recipes/imports/eligibility.js';
import {previewPickerMeals} from '../server/recipes/imports/picker-preview.js';
import {openLocalRecipeDatabase} from '../scripts/recipe-local-db.mjs';
import {createRecipeStore} from '../server/recipes/workspace/store.js';

test('Southwest Pasta draft stays private and cannot enter picker',async()=>{
 assert.equal(candidates.filter(c=>c.key===candidate.key).length,1);
 const doc=normalizeContent(candidate.content,{userId:'fixture'},'2026-11-29T00:00:00Z',candidate.source);
 assert.throws(()=>requireComplete(doc.content));assert.equal(publicRecipe(doc).suitability.status,'unverified');
 assert.deepEqual(publicRecipe(doc).dietTags,[]);assert.ok(publicRecipe(doc).knownAllergens.includes('Wheat'));
 const report=assessPickerEligibility({revisions:[{version:1,document:doc}],published_version:null},1);
 assert.equal(report.eligible,false);
 const {db}=await openLocalRecipeDatabase();try{const store=createRecipeStore(db,{allowWikibooks:true}),owner={authorized:true,userId:'local-owner'};const a=await store.stageImport(candidate,owner),b=await store.stageImport(candidate,owner);assert.equal(a.id,b.id);assert.equal(b.latest_version,1);assert.equal(await store.published(a.id),null);assert.equal((await previewPickerMeals(store,{VERCEL_ENV:'preview',WIKIBOOKS_IMPORTS_ENABLED:'true',WIKIBOOKS_CATALOG_PREVIEW:'true',WIKIBOOKS_PICKER_PREVIEW:'true'})).some(m=>m.id===a.id),false);}finally{await db.close();}
});
