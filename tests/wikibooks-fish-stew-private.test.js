import test from 'node:test';
import assert from 'node:assert/strict';
import {fishBeanStewCandidate as candidate} from '../server/recipes/imports/fish-bean-stew.js';
import {candidates} from '../server/recipes/imports/candidates.js';
import {normalizeContent,publicRecipe,requireComplete} from '../server/recipes/workspace/input.js';
import {assessPickerEligibility} from '../server/recipes/imports/eligibility.js';
import {openLocalRecipeDatabase} from '../scripts/recipe-local-db.mjs';
import {createRecipeStore} from '../server/recipes/workspace/store.js';

test('Fish stew stages once privately and does not acquire eligibility or verified diet claims',async()=>{
 assert.equal(candidates.filter(c=>c.key===candidate.key).length,1);
 const doc=normalizeContent(candidate.content,{userId:'fixture'},'2026-11-28T00:00:00Z',candidate.source);
 assert.throws(()=>requireComplete(doc.content));
 assert.equal(publicRecipe(doc).suitability.status,'unverified');
 assert.deepEqual(publicRecipe(doc).dietTags,[]);
 const readiness=assessPickerEligibility({revisions:[{version:1,document:doc}],published_version:null},1);
 assert.equal(readiness.eligible,false);
 assert.equal(readiness.scenarios.find(s=>s.label==='Vegan').matches,false);
 const {db}=await openLocalRecipeDatabase();
 try {const store=createRecipeStore(db,{allowWikibooks:true}),owner={authorized:true,userId:'local-owner'};
  const first=await store.stageImport(candidate,owner),second=await store.stageImport(candidate,owner);
  assert.equal(first.id,second.id);assert.equal(second.latest_version,1);assert.equal(await store.published(first.id),null);
 }finally{await db.close();}
});
