import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {batchOneCandidates as sources} from '../server/recipes/imports/batch-one.js';
import {batchOnePicker as manifest} from '../dist/wikibooks-batch-one.js';
import {normalizeContent,requireComplete,publicRecipe,mealTypes} from '../server/recipes/workspace/input.js';
import {batchOneAllowed,previewPublicationAllowed,productionPublicationAllowed} from '../server/recipes/imports/config.js';
import {previewPickerMeals} from '../server/recipes/imports/picker-preview.js';
import {loadPickerCatalog} from '../dist/picker-preview.js';
import {meals,rankMeals,allowed} from '../dist/meals.js';
import {applyProfile} from '../dist/profile-matching.js';
import {recordChoice,rankWithHistory} from '../dist/meal-history.js';
import {openLocalRecipeDatabase} from '../scripts/recipe-local-db.mjs';
import {createRecipeStore} from '../server/recipes/workspace/store.js';
const fixtures=JSON.parse(await readFile('tests/fixtures/wikibooks-batch-one-public.json','utf8'));
const reviewed=c=>({...c,copyrightConfirmed:true,adaptationNotes:c.adaptationNotes+' Owner reviewed source rights and attribution for this revision.'});
const approval=manifest.map(p=>`${p.id}@${p.version}:${p.digest}`).join(',');
const env={VERCEL:'1',VERCEL_ENV:'preview',WIKIBOOKS_IMPORTS_ENABLED:'true',WIKIBOOKS_CATALOG_PREVIEW:'true',WIKIBOOKS_BATCH_ONE_PUBLICATION:approval,WIKIBOOKS_BATCH_ONE_PICKER:approval};
const store={published:async(id,v)=>v===2?fixtures.find(r=>r.id===id)||null:null};
test('Batch contains only three complete distinct reviewed adaptations and immutable public fixtures',()=>{
 assert.equal(sources.length,3);assert.equal(new Set(sources.map(c=>c.key)).size,3);
 for(const [i,c] of sources.entries()){
 assert.equal(c.content.copyrightConfirmed,false);assert.throws(()=>requireComplete(c.content));
 const document=normalizeContent(reviewed(c.content),{userId:'fixture'},undefined,c.source);requireComplete(document.content);
 const r=publicRecipe(document);assert.deepEqual(r.mealTypes,mealTypes.filter(t=>r.mealTypes.includes(t)), 'Reviewed fixture must match checkbox serialization order');assert.deepEqual(r,fixtures[i]);assert.equal(createHash('sha256').update(JSON.stringify(r)).digest('hex'),manifest[i].digest);
 assert.equal(r.time.preparationMinutes+r.time.cookingMinutes,r.time.totalMinutes);assert.ok(r.ingredients.every(i=>i.quantity&&i.unit&&i.name));assert.deepEqual(r.instructions.map(s=>s.order),[1,2,3,4]);assert.equal(r.imageUrl,null);assert.equal(r.suitability.status,'unverified');assert.deepEqual(r.dietTags,[]);assert.match(r.source.adaptationNotes,/not kitchen-tested/);assert.match(r.source.licenseUrl,/by-sa\/4.0/);assert.ok(!JSON.stringify(r).includes('privateNotes'));
 }
 assert.match(fixtures[2].description,/already hard-boiled/);assert.deepEqual(fixtures[2].knownAllergens,['Eggs','Mustard']);assert.deepEqual(fixtures[1].knownAllergens,['Sesame']);
});
test('Batch requires exact bounded immutable approvals independently for publication and picker',()=>{
 for(const p of manifest){assert.equal(previewPublicationAllowed(p.id,2,env,p.digest),true);assert.equal(previewPublicationAllowed(p.id,2,env,'0'.repeat(64)),false);
 const prod={...env,VERCEL_ENV:'production',WIKIBOOKS_CATALOG_PRODUCTION:'true'};assert.equal(productionPublicationAllowed(p.id,2,p.digest,prod),true);assert.equal(previewPublicationAllowed(p.id,2,prod,p.digest),false);
 for(const bad of ['true','*',approval+',',approval+','+approval,approval.replace('@2:','@3:'),approval.replace(p.digest,'0'.repeat(64))])assert.equal(batchOneAllowed(p.id,2,p.digest,'PICKER',{...env,WIKIBOOKS_BATCH_ONE_PICKER:bad}),false);
 assert.equal(batchOneAllowed(p.id,2,p.digest,'PICKER',{...env,WIKIBOOKS_BATCH_ONE_PICKER:''}),false);
 assert.equal(productionPublicationAllowed(p.id,2,p.digest,{...prod,WIKIBOOKS_IMPORTS_ENABLED:'false'}),false);
 }
});
test('Batch fetch requires actual published version and exact content, never draft or changed content',async()=>{
 assert.equal((await previewPickerMeals(store,env)).length,3);
 assert.deepEqual(await previewPickerMeals({published:async()=>null},env),[]);
 assert.deepEqual(await previewPickerMeals({published:async id=>({...fixtures.find(r=>r.id===id),title:'Changed'})},env),[]);
 assert.deepEqual(await previewPickerMeals(store,{...env,WIKIBOOKS_BATCH_ONE_PICKER:''}),[]);
 await assert.rejects(()=>previewPickerMeals({published:async()=>{throw Error('offline');}},env));
});
test('All batch imports obey every guest limit and conservative signed-in exclusion',async()=>{
 const extra=await previewPickerMeals(store,env),catalog=[...meals,...extra];assert.equal(catalog.length,103);
 for(const time of allowed.time)for(const budget of allowed.budget)for(const heat of allowed.heat)for(const diets of [[],...allowed.diets.map(d=>[d])]){
 const result=rankMeals({time,budget,heat,diets},()=>0.5,catalog);
 for(const p of manifest)assert.equal(result.some(r=>r.id===p.id),time>=p.minutes&&budget>=p.cost&&heat>=p.heat&&!diets.length);
 }
 for(const profile of [{allergies:['Milk']},{allergies:['Eggs']},{allergies:['Sesame']},{otherAllergies:'unknown'},{avoid:'onion'},{foodDislikes:['Onions']},{diet:'Vegan'}])assert.deepEqual(applyProfile(extra,profile),[]);
 assert.equal(applyProfile(extra,{}).length,3);
});
test('Client rejects malformed batch metadata and keeps the original 100 available on failures',async()=>{
 const rows=await previewPickerMeals(store,env),load=items=>loadPickerCatalog(async u=>({ok:true,json:async()=>u==='/api/config'?{wikibooksPickerEnabled:true}:{meals:items}}));
 assert.equal((await load(rows)).length,103);for(const p of rows)for(const patch of [{cost:0},{minutes:1},{heat:0},{proposalVersion:3},{diets:['vegan']},{knownAllergens:['Milk']},{name:'<script>'},{recipeId:'other'}])assert.equal((await load([{...p,...patch}])).length,100);
 assert.equal((await load([rows[0],rows[0]])).length,100);assert.equal((await loadPickerCatalog(async()=>{throw Error('offline');})).length,100);
});
test('Each batch choice persists and deduplicates in history and receives normal recent-choice treatment',async()=>{
 const extra=await previewPickerMeals(store,env),catalog=[...meals,...extra],base=[{mealId:'chickpea-bowl',choiceId:'prior',at:1}];
 for(const p of manifest){const choice={mealId:p.id,choiceId:p.id.replaceAll(':','-')},history=recordChoice(base,choice,2,catalog);assert.equal(history.length,2);assert.deepEqual(recordChoice(history,choice,3,catalog),history);assert.equal(base.length,1);assert.throws(()=>recordChoice(base,choice,2,meals));const ranked=rankWithHistory(rankMeals({time:60,budget:5,heat:2},()=>0.5,catalog),history,3,catalog);assert.equal(ranked.find(r=>r.id===p.id).historyReason,'A meal you have chosen before');}
});
test('Transactional batch lifecycle publishes exact revision two, preserves prior version and blocks edits',async()=>{
 const original={...process.env};const {db}=await openLocalRecipeDatabase();Object.assign(process.env,env);const dbStore=createRecipeStore(db,{allowWikibooks:true}),owner={authorized:true,userId:'local-owner'};
 try{for(const c of sources){let r=await dbStore.stageImport(c,owner);assert.equal(r.latest_version,1);assert.equal(await dbStore.published(r.id),null);r=await dbStore.mutate({action:'save',id:r.id,expectedLock:r.lock_version,content:reviewed(c.content)},owner);assert.equal(r.latest_version,2);assert.equal(r.previewPublicationAllowed,true);r=await dbStore.mutate({action:'submit',id:r.id,expectedLock:r.lock_version},owner);r=await dbStore.mutate({action:'approve-and-publish',id:r.id,expectedLock:r.lock_version},owner);assert.deepEqual(await dbStore.published(r.id),fixtures.find(p=>p.id===r.id));const old=await dbStore.published(r.id);r=await dbStore.mutate({action:'save',id:r.id,expectedLock:r.lock_version,content:{...c.content,copyrightConfirmed:true,steps:[''],title:c.content.title+' changed',adaptationNotes:c.content.adaptationNotes+' Title changed.'}},owner);assert.equal(r.previewPublicationAllowed,false);assert.deepEqual(await dbStore.published(r.id),old);await assert.rejects(()=>dbStore.mutate({action:'approve-and-publish',id:r.id,expectedLock:r.lock_version},owner),e=>e.status===403);}}
 finally{await db.close();for(const k of Object.keys(process.env))if(!(k in original))delete process.env[k];Object.assign(process.env,original);}
});
