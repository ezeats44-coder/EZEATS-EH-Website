import test from 'node:test';
import assert from 'node:assert/strict';
import {pachadiCandidate as item} from '../server/recipes/imports/pachadi.js';
import {validateImportSource} from '../server/recipes/imports/source.js';
import {normalizeContent} from '../server/recipes/workspace/input.js';
import {assessPickerEligibility} from '../server/recipes/imports/eligibility.js';
import {openLocalRecipeDatabase} from '../scripts/recipe-local-db.mjs';
import {createRecipeStore} from '../server/recipes/workspace/store.js';

test('Pachadi is an unapproved source-pinned side with unknown cost and fails closed',()=>{
 const source=validateImportSource(item.source);
 assert.equal(source.revision,'4615183');assert.equal(source.license,'CC BY-SA 4.0');
 assert.equal(item.content.copyrightConfirmed,false);assert.equal(item.content.estimatedCost,null);
 assert.deepEqual(item.content.knownAllergens,['Mustard']);assert.deepEqual(item.content.dietTags,[]);
 const document=normalizeContent(item.content,{userId:'fixture'},'2026-11-28T00:00:00Z',source);
 const result=assessPickerEligibility({id:item.content.id,published_version:null,revisions:[{version:1,document}]},1);
 assert.equal(result.eligible,false);assert.equal(result.checks.find(x=>x.key==='cost').pass,false);
 assert.equal(result.checks.find(x=>x.key==='published').pass,false);
 assert.equal(result.scenarios.filter(x=>x.label.includes('USD')).every(x=>!x.matches),true);
});
test('Pachadi stages through the real import store as one private draft',async()=>{
 const {db}=await openLocalRecipeDatabase();
 try{
  const store=createRecipeStore(db,{allowWikibooks:true}),actor={authorized:true,userId:'local-owner'};
  const first=await store.stageImport(item,actor),again=await store.stageImport(item,actor);
  assert.equal(first.id,'ezeats-wikibooks:boiled-cucumber-and-grated-coconut-pachadi');
  assert.equal(again.latest_version,1);assert.equal(again.latest_status,'draft');
  assert.equal(again.published_version,null);assert.equal(await store.published(first.id),null);
 }finally{await db.close();}
});
