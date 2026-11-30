import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {previewPickerMeals,proposal,tabbouleh,tabboulehEnabled} from '../server/recipes/imports/picker-preview.js';
import {rankMeals,meals,allowed} from '../dist/meals.js';
import {applyProfile} from '../dist/profile-matching.js';
import {recordChoice,rankWithHistory} from '../dist/meal-history.js';
import {loadPickerCatalog,recipeLink} from '../dist/picker-preview.js';
import {validateRecipe,matchesRestrictions} from '../server/recipes/model.js';
const soup=JSON.parse(await readFile('tests/fixtures/wikibooks-approved-public.json','utf8'));
const salad=JSON.parse(await readFile('tests/fixtures/wikibooks-tabbouleh-public.json','utf8'));
const preview={VERCEL:'1',VERCEL_ENV:'preview',WIKIBOOKS_CATALOG_PREVIEW:'true',WIKIBOOKS_PICKER_PREVIEW:'true'};
const production={VERCEL:'1',VERCEL_ENV:'production',WIKIBOOKS_CATALOG_PRODUCTION:'true',WIKIBOOKS_PICKER_PRODUCTION:`${proposal.id}@3:${proposal.digest}`};
const approval=`${tabbouleh.id}@4:${tabbouleh.digest}`;
const store={published:async(id,v)=>id===proposal.id&&v===3?soup:id===tabbouleh.id&&v===4?salad:null};
const extra=await previewPickerMeals(store,preview),catalog=[...meals,...extra];
test('Tabbouleh exact public revision has full provenance, quantities, wheat warning and unverified suitability',()=>{
 validateRecipe(salad);assert.equal(createHash('sha256').update(JSON.stringify(salad)).digest('hex'),tabbouleh.digest);
 assert.equal(salad.servings,4);assert.equal(salad.time.totalMinutes,45);assert.equal(salad.time.preparationMinutes+salad.time.cookingMinutes,45);
 assert.equal(salad.ingredients.length,10);assert.ok(salad.ingredients.every(i=>i.quantity&&i.unit&&i.name));assert.deepEqual(salad.instructions.map(i=>i.order),[1,2,3,4]);
 assert.deepEqual(salad.knownAllergens,['Wheat']);assert.equal(salad.suitability.status,'unverified');assert.match(salad.source.licenseUrl,/by-sa\/4.0/);assert.match(salad.source.adaptationNotes,/not kitchen-tested/);
 for(const restriction of [{diets:['vegan']},{diets:['gluten-free']},{allergens:['Wheat']},{allergens:['Milk']},{exclude:['onion']},{exclude:['mushroom']}])assert.equal(matchesRestrictions(salad,restriction),false);
});
test('Tabbouleh production approval cannot enroll other recipes or replace existing Soup approval',async()=>{
 assert.equal(tabboulehEnabled(production),false);assert.deepEqual((await previewPickerMeals(store,production)).map(r=>r.id),[proposal.id]);
 const enabled={...production,WIKIBOOKS_TABBOULEH_PICKER_PRODUCTION:approval};assert.equal(tabboulehEnabled(enabled),true);assert.equal((await previewPickerMeals(store,enabled)).length,2);
 for(const value of ['true',approval.replace('@4:', '@5:'),approval.replace(tabbouleh.digest,'0'.repeat(64))])assert.equal(tabboulehEnabled({...production,WIKIBOOKS_TABBOULEH_PICKER_PRODUCTION:value}),false);
 assert.equal((await previewPickerMeals({published:async(id,v)=>id===tabbouleh.id?{...salad,title:'modified'}:store.published(id,v)},enabled)).length,1);
 assert.equal((await previewPickerMeals({published:async(id,v)=>id===tabbouleh.id?null:store.published(id,v)},enabled)).length,1);
});
test('Tabbouleh respects every supported guest time, heat, budget and diet combination',()=>{
 assert.equal(catalog.length,102);assert.equal(meals.length,100);
 for(const time of allowed.time)for(const budget of allowed.budget)for(const heat of allowed.heat)for(const diets of [[],...allowed.diets.map(d=>[d])]){
 const result=rankMeals({time,budget,heat,diets},()=>0.5,catalog);assert.equal(result.filter(m=>m.id===tabbouleh.id).length,time>=45&&budget>=3&&heat>=1&&!diets.length?1:0);assert.equal(new Set(result.map(m=>m.id)).size,result.length);
 }
 const item=extra.filter(m=>m.id===tabbouleh.id);
 for(const profile of [{allergies:['Wheat']},{allergies:['Milk']},{otherAllergies:'unknown'},{avoid:'onion'},{avoid:'mushroom'},{foodDislikes:['Onions']},{diet:'Vegan'},{restrictions:['Gluten-free']}])assert.deepEqual(applyProfile(item,profile),[]);
 assert.equal(applyProfile(item,{}).length,1);
});
test('Tabbouleh history preserves prior choices, deduplicates retry and links to the exact recipe',()=>{
 const original=[{mealId:'chickpea-bowl',choiceId:'existing',at:1}],choice={mealId:tabbouleh.id,choiceId:'tabbouleh-test'};
 const history=recordChoice(original,choice,2,catalog);assert.equal(history.length,2);assert.deepEqual(recordChoice(history,choice,3,catalog),history);assert.equal(original.length,1);
 assert.throws(()=>recordChoice(original,choice,2,meals));
 const ranked=rankWithHistory(rankMeals({time:60,budget:5,heat:1},()=>0.5,catalog),history,3,catalog);assert.equal(ranked.find(r=>r.id===tabbouleh.id).historyReason,'A meal you have chosen before');assert.equal(recipeLink(extra[1]),'/recipe/?id=ezeats-wikibooks%3Atabbouleh-ii');
});
test('Client accepts only the two reviewed imports and rejects duplicates and changed Tabbouleh metadata',async()=>{
 const load=rows=>loadPickerCatalog(async url=>({ok:true,json:async()=>url==='/api/config'?{wikibooksPickerEnabled:true}:{meals:rows}}));
 assert.equal((await load(extra)).length,102);assert.equal((await load([extra[1],extra[1]])).length,100);assert.equal((await load([{...extra[1],cost:1}])).length,100);assert.equal((await load([{...extra[1],heat:0}])).length,100);assert.equal((await load([{...extra[1],id:'ezeats-wikibooks:other'}])).length,100);
});

test('Profile API saves and reloads Tabbouleh exactly once and rejects newly restricted profiles',async()=>{
 const {createProfileHandler}=await import('../api/profile.js');const prior={...process.env};Object.assign(process.env,preview);
 const metadata={ezeatsAgeConfirmation:{minimumAge:13},ezeatsProfile:{},ezeatsMealHistory:[]};
 const handler=createProfileHandler(()=>({authenticateRequest:async()=>({toAuth:()=>({userId:'fixture-tabbouleh'})}),users:{getUser:async()=>({privateMetadata:metadata}),updateUserMetadata:async(id,p)=>{assert.equal(id,'fixture-tabbouleh');Object.assign(metadata,p.privateMetadata);}}}),{guard:(_id,_method,work)=>work(),pickerCandidates:async()=>extra});
 const call=async(method,body)=>{const r={code:0,setHeader(){},status(n){this.code=n;return this;},json(body){this.body=body;return this;}};await handler({method,headers:{authorization:'Bearer fixture'},body},r);return r;};
 try{const body={mealId:tabbouleh.id,choiceId:'tabbouleh-fixture-1'};assert.equal((await call('POST',body)).code,200);assert.equal((await call('POST',body)).code,200);assert.equal((await call('GET')).body.history.length,1);metadata.ezeatsProfile={allergies:['Wheat']};assert.equal((await call('POST',{...body,choiceId:'tabbouleh-fixture-2'})).code,400);}finally{for(const k of Object.keys(process.env))if(!(k in prior))delete process.env[k];Object.assign(process.env,prior);}
});

test('Imported picker warning uses the current meal cost rather than Soup-specific pricing',async()=>{
 const app=await readFile('dist/app.js','utf8');assert.ok(app.includes("priceEstimate({amount:item.cost,currency:'USD',basis:'per-serving'})"));assert.ok(app.includes('Prices vary by store and location'));
});
