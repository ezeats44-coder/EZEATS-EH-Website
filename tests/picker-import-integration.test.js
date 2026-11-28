import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {previewPickerMeals,proposal,pickerPreviewEnabled,pickerEnabled} from '../server/recipes/imports/picker-preview.js';
import {rankMeals,meals,allowed} from '../dist/meals.js';
import {applyProfile} from '../dist/profile-matching.js';
import {recordChoice,rankWithHistory} from '../dist/meal-history.js';
import {loadPickerCatalog,recipeLink} from '../dist/picker-preview.js';
import {createProfileHandler} from '../api/profile.js';
import {createRecipesHandler} from '../api/recipes.js';
const recipe=JSON.parse(await readFile('tests/fixtures/wikibooks-approved-public.json','utf8'));
const env={VERCEL:'1',VERCEL_ENV:'preview',WIKIBOOKS_CATALOG_PREVIEW:'true',WIKIBOOKS_PICKER_PREVIEW:'true'};
const store={published:async(id,version)=>{if(id!==proposal.id)return null;assert.equal(version,3);return recipe;}};
const extra=await previewPickerMeals(store,env),catalog=[...meals,...extra];
test('Preview enrollment requires explicit Preview flag, published version and approved content digest',async()=>{
 assert.equal(extra.length,1);assert.equal(extra[0].cost,2);assert.equal(extra[0].diets.length,0);
 for(const e of [{},{...env,VERCEL_ENV:'production'},{...env,WIKIBOOKS_PICKER_PREVIEW:'false'}]){assert.equal(pickerPreviewEnabled(e),false);assert.deepEqual(await previewPickerMeals({published:()=>{throw Error('must not query');}},e),[]);}
 assert.deepEqual(await previewPickerMeals({published:async()=>null},env),[]);
 assert.deepEqual(await previewPickerMeals({published:async()=>({...recipe,title:'changed'})},env),[]);
});
test('Shared ranker respects every supported time, budget, heat and diet combination; no duplicate imported IDs',()=>{
 for(const time of allowed.time)for(const budget of allowed.budget)for(const heat of allowed.heat)for(const diets of [[],...allowed.diets.map(d=>[d])]){
  const ranked=rankMeals({time,budget,heat,diets},()=>0.5,catalog);assert.equal(ranked.filter(m=>m.id===proposal.id).length,time===60&&!diets.length?1:0);
  assert.equal(new Set(ranked.map(m=>m.id)).size,ranked.length);
 }
 for(const adventure of allowed.adventure)assert.ok(rankMeals({time:60,budget:5,heat:0,adventure},()=>0.5,catalog).some(m=>m.id===proposal.id));
 assert.equal(meals.length,100);
});
test('Signed-in restrictions fail closed for imports, including unknown avoid words and dislikes',()=>{
 for(const profile of [{allergies:['Milk']},{otherAllergies:'unknown'},{avoid:'onion'},{avoid:'mushrooms'},{foodDislikes:['Onions']},{foodDislikes:['Mushrooms']},{diet:'Vegan'},{restrictions:['Gluten-free']}])assert.deepEqual(applyProfile(extra,profile),[]);
 assert.equal(applyProfile(extra,{}).length,1);
});
test('Namespaced history records retry once, retains existing choices, ranks repeats and links to correct recipe',()=>{
 const original=[{mealId:'chickpea-bowl',choiceId:'old-choice-1',at:1}],body={mealId:proposal.id,choiceId:'new-choice-1'};
 const history=recordChoice(original,body,2,catalog);assert.equal(history.length,2);assert.deepEqual(recordChoice(history,body,3,catalog),history);assert.equal(original.length,1);
 assert.throws(()=>recordChoice(original,body));assert.throws(()=>recordChoice(original,{...body,mealId:'ezeats-wikibooks:forged'},2,catalog));
 const candidates=rankMeals({time:60,budget:20,heat:0},()=>0.5,catalog),r=rankWithHistory(candidates,history,3,catalog).find(m=>m.id===proposal.id);assert.equal(r.historyReason,'A meal you have chosen before');assert.equal(r.personalScore,r.score-4);
 assert.equal(recipeLink(extra[0]),'/recipe/?id=ezeats-wikibooks%3Ared-lentil-soup');assert.equal(recipeLink(meals[0]),'/recipe/?id=ezeats%3Achickpea-bowl');
});
const response=()=>({code:0,setHeader(){},status(n){this.code=n;return this;},json(body){this.body=body;return this;}});
test('Real profile handler accepts Preview imported choice, reloads and deduplicates; Production, exclusions and unpublished IDs denied',async()=>{
 const prior=Object.fromEntries(Object.keys(env).map(k=>[k,process.env[k]]));Object.assign(process.env,env);
 const metadata={ezeatsAgeConfirmation:{minimumAge:13},ezeatsProfile:{},ezeatsMealHistory:[]};let available=extra;
 const handler=createProfileHandler(()=>({authenticateRequest:async()=>({toAuth:()=>({userId:'fixture-owner'})}),users:{getUser:async()=>({privateMetadata:metadata}),updateUserMetadata:async(id,p)=>{assert.equal(id,'fixture-owner');Object.assign(metadata,p.privateMetadata);}}}),{guard:(_id,_method,work)=>work(),pickerCandidates:async()=>available});
 const call=async(method,body)=>{const r=response();await handler({method,headers:{authorization:'Bearer fixture'},body},r);return r;};
 try{
  const body={mealId:proposal.id,choiceId:'preview-choice-1'};
  assert.equal((await call('POST',body)).code,200);assert.equal((await call('POST',body)).code,200);assert.equal((await call('GET')).body.history.length,1);
  metadata.ezeatsProfile={allergies:['Milk']};assert.equal((await call('POST',{...body,choiceId:'preview-choice-2'})).code,400);
  metadata.ezeatsProfile={};available=[];assert.equal((await call('POST',body)).code,400);
  available=extra;process.env.VERCEL_ENV='production';assert.equal((await call('POST',body)).code,400);
 }finally{for(const [k,v] of Object.entries(prior))if(v===undefined)delete process.env[k];else process.env[k]=v;}
});
test('API rejects Production and malformed picker queries; database failures are redacted',async()=>{
 for(const [e,url,st,code] of [[env,'/api/recipes?pickerPreview=1',store,200],[{...env,VERCEL_ENV:'production'},'/api/recipes?pickerPreview=1',store,403],[env,'/api/recipes?pickerPreview=1&id=x',store,400],[env,'/api/recipes?pickerPreview=1',{published:async()=>{throw Error('SECRET');}},503]]){
  const r=response();await createRecipesHandler({env:e,providers:{pickerStore:st}})({method:'GET',url,headers:{}},r);assert.equal(r.code,code);assert.ok(!JSON.stringify(r.body).includes('SECRET'));
 }
});
test('Client loader falls back to unchanged owned catalog on disabled configuration, bad data or network failure',async()=>{
 assert.equal((await loadPickerCatalog(async()=>{throw Error();})).length,100);
 assert.equal((await loadPickerCatalog(async()=>({ok:true,json:async()=>({wikibooksPickerEnabled:false})}))).length,100);
 const fetcher=async url=>({ok:true,json:async()=>url==='/api/config'?{wikibooksPickerEnabled:true}:{meals:extra}});assert.equal((await loadPickerCatalog(fetcher)).length,101);
});

const production={VERCEL:'1',VERCEL_ENV:'production',WIKIBOOKS_CATALOG_PRODUCTION:'true',WIKIBOOKS_PICKER_PRODUCTION:`${proposal.id}@${proposal.version}:${proposal.digest}`};
test('Production enrollment requires independent exact approval and still checks published content',async()=>{
 assert.equal(pickerPreviewEnabled(production),false);assert.equal(pickerEnabled(production),true);
 assert.deepEqual(await previewPickerMeals(store,production),extra);
 for(const changed of [{WIKIBOOKS_PICKER_PRODUCTION:'true'},{WIKIBOOKS_PICKER_PRODUCTION:production.WIKIBOOKS_PICKER_PRODUCTION.replace('@3:','@4:')},{WIKIBOOKS_CATALOG_PRODUCTION:'false'},{VERCEL_ENV:'development'}])assert.equal(pickerEnabled({...production,...changed}),false);
 assert.deepEqual(await previewPickerMeals({published:async()=>null},production),[]);
 assert.deepEqual(await previewPickerMeals({published:async()=>({...recipe,title:'changed'})},production),[]);
 const r=response();await createRecipesHandler({env:production,providers:{pickerStore:store}})({method:'GET',url:'/api/recipes?picker=1',headers:{}},r);assert.equal(r.code,200);assert.equal(r.body.preview,false);assert.equal(r.body.meals.length,1);
});
test('Production approved history save reload and retry preserve existing choices',async()=>{
 const prior={...process.env};Object.assign(process.env,production);
 const metadata={ezeatsAgeConfirmation:{minimumAge:13},ezeatsProfile:{},ezeatsMealHistory:[{mealId:'chickpea-bowl',choiceId:'existing-choice-1',at:1}]};
 const handler=createProfileHandler(()=>({authenticateRequest:async()=>({toAuth:()=>({userId:'fixture-production-user'})}),users:{getUser:async()=>({privateMetadata:metadata}),updateUserMetadata:async(id,p)=>{assert.equal(id,'fixture-production-user');Object.assign(metadata,p.privateMetadata);}}}),{guard:(_id,_method,work)=>work(),pickerCandidates:async()=>previewPickerMeals(store,production)});
 const call=async(method,body)=>{const r=response();await handler({method,headers:{authorization:'Bearer fixture'},body},r);return r;};
 try{const body={mealId:proposal.id,choiceId:'production-choice-1'};assert.equal((await call('POST',body)).code,200);assert.equal((await call('POST',body)).code,200);assert.equal((await call('GET')).body.history.length,2);metadata.ezeatsProfile={avoid:'onion'};assert.equal((await call('POST',{...body,choiceId:'production-choice-2'})).code,400);}finally{for(const k of Object.keys(process.env))if(!(k in prior))delete process.env[k];Object.assign(process.env,prior);}
});
