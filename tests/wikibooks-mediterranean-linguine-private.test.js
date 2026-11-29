import test from 'node:test';
import assert from 'node:assert/strict';
import {mediterraneanLinguineCandidate as candidate} from '../server/recipes/imports/mediterranean-linguine.js';
import {candidates} from '../server/recipes/imports/candidates.js';
import {normalizeContent,publicRecipe,requireComplete} from '../server/recipes/workspace/input.js';
import {assessPickerEligibility} from '../server/recipes/imports/eligibility.js';
import {openLocalRecipeDatabase} from '../scripts/recipe-local-db.mjs';
import {createRecipeStore} from '../server/recipes/workspace/store.js';

test('Mediterranean linguine remains private, unverified and idempotent',async()=>{
 assert.equal(candidates.filter(c=>c.key===candidate.key).length,1);
 const doc=normalizeContent(candidate.content,{userId:'fixture'},'2026-11-29T00:00:00Z',candidate.source);
 assert.throws(()=>requireComplete(doc.content));assert.equal(publicRecipe(doc).suitability.status,'unverified');
 assert.deepEqual(publicRecipe(doc).dietTags,[]);assert.ok(publicRecipe(doc).knownAllergens.includes('Wheat'));
 const report=assessPickerEligibility({revisions:[{version:1,document:doc}],published_version:null},1);
 assert.equal(report.eligible,false);assert.equal(report.scenarios.find(s=>s.label==='Vegetarian').matches,false);
 const {db}=await openLocalRecipeDatabase();try{const store=createRecipeStore(db,{allowWikibooks:true}),owner={authorized:true,userId:'local-owner'};const a=await store.stageImport(candidate,owner),b=await store.stageImport(candidate,owner);assert.equal(a.id,b.id);assert.equal(b.latest_version,1);assert.equal(await store.published(a.id),null);}finally{await db.close();}
});
