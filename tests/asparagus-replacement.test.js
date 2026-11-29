import test from 'node:test';
import assert from 'node:assert/strict';
import {asparagusCandidate as item} from '../server/recipes/imports/asparagus.js';
import {openLocalRecipeDatabase} from '../scripts/recipe-local-db.mjs';
import {createRecipeStore} from '../server/recipes/workspace/store.js';
import {assessPickerEligibility} from '../server/recipes/imports/eligibility.js';
test('Asparagus stages privately with pinned attribution and unknown cost',async()=>{
 const {db}=await openLocalRecipeDatabase();
 try {
  const store=createRecipeStore(db,{allowWikibooks:true}),actor={authorized:true,userId:'local-owner'};
  const first=await store.stageImport(item,actor),again=await store.stageImport(item,actor);
  assert.equal(first.id,item.content.id);assert.equal(again.latest_version,1);assert.equal(again.published_version,null);
  assert.equal(item.content.copyrightConfirmed,false);assert.equal(item.content.estimatedCost,null);
  assert.deepEqual(item.content.knownAllergens,['Soy','Wheat','Sesame']);
  assert.equal(await store.published(first.id),null);
  const report=assessPickerEligibility(await store.get(first.id,actor),1);
  assert.equal(report.eligible,false);assert.equal(report.checks.find(x=>x.key==='cost').pass,false);
 }finally{await db.close();}
});
