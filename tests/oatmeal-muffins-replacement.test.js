import test from 'node:test';
import assert from 'node:assert/strict';
import {oatmealMuffinsCandidate as item} from '../server/recipes/imports/oatmeal-muffins.js';
import {openLocalRecipeDatabase} from '../scripts/recipe-local-db.mjs';
import {createRecipeStore} from '../server/recipes/workspace/store.js';
import {assessPickerEligibility} from '../server/recipes/imports/eligibility.js';
test('Muffins stage as a source-pinned private draft and cannot qualify without cost or rights',async()=>{
 const {db}=await openLocalRecipeDatabase();
 try{
  const store=createRecipeStore(db,{allowWikibooks:true}),actor={authorized:true,userId:'local-owner'};
  const r=await store.stageImport(item,actor),again=await store.stageImport(item,actor);
  assert.equal(again.latest_version,1);assert.equal(r.latest_status,'draft');assert.equal(r.published_version,null);
  assert.equal(item.source.revision,'4524799');assert.equal(item.content.copyrightConfirmed,false);
  assert.deepEqual(item.content.knownAllergens,['Milk','Eggs','Wheat']);assert.equal(item.content.estimatedCost,null);
  assert.equal(await store.published(r.id),null);const report=assessPickerEligibility(await store.get(r.id,actor),1);
  assert.equal(report.eligible,false);assert.equal(report.checks.find(x=>x.key==='cost').pass,false);
 }finally{await db.close();}
});
