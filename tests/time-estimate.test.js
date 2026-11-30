import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {timeFits,representativeTime} from '../dist/time-estimate.js';
import {rankMeals,reasonsFor,meals} from '../dist/meals.js';
import {mealDefaults} from '../dist/profile-schema.js';
import {recordChoice,rankWithHistory} from '../dist/meal-history.js';
import {applyProfile} from '../dist/profile-matching.js';
import {assessPickerEligibility} from '../server/recipes/imports/eligibility.js';
import {normalizeContent} from '../server/recipes/workspace/input.js';
import {ownerRecipe} from './fixtures/owner-recipe.js';
import {candidates} from '../server/recipes/imports/candidates.js';
import {priceEstimate} from '../dist/price-display.js';
import {createProfileHandler} from '../api/profile.js';

test('About choices use only a three-minute allowance; grouping never rounds an overrun across the midpoint',()=>{
 for(const [choice,yes,no] of [[15,18,19],[30,33,34],[60,63,64]]){
  assert.equal(timeFits(yes,choice),true);assert.equal(timeFits(no,choice),false);
  assert.equal(timeFits(10,choice),true);
 }
 for(const [n,group] of [[15,15],[18,15],[19,30],[25,30],[33,30],[34,60],[61,60],[63,60],[64,null]])assert.equal(representativeTime(n),group);
 assert.equal(timeFits(NaN,60),false);assert.equal(timeFits(61,75),false);
});
test('Guest and saved-profile ranking use identical time bounds, restrictions and raw recipe values',()=>{
 const base={...meals[0],id:'synthetic-time',minutes:61,cost:2,heat:0,diets:[]};
 for(const prefs of [{time:60,budget:20,heat:2}, {...mealDefaults({time:'60 minutes'}),budget:20,heat:2}]){
  let found=rankMeals(prefs,()=>0.5,[base]);assert.equal(found.length,1);assert.equal(found[0].minutes,61);
  assert.match(reasonsFor(found[0],{...prefs,mood:'any',diets:[]}).join(' '),/About 61 minutes/);
  assert.equal(rankMeals(prefs,()=>0.5,[{...base,minutes:64}]).length,0);
  assert.equal(rankMeals({...prefs,diets:['vegan']},()=>0.5,[base]).length,0);
  assert.equal(rankMeals({...prefs,budget:5},()=>0.5,[{...base,cost:6}]).length,0);
 }
 assert.equal(priceEstimate({amount:4,currency:'USD',basis:'per-serving'}),'About $4 USD per serving');
});
test('Synthetic imported result keeps raw time and existing history and restriction controls',()=>{
 const m={...meals[0],id:'ezeats-wikibooks:synthetic-time',recipeId:'ezeats-wikibooks:synthetic-time',minutes:61,cost:2,heat:0,diets:[],unverifiedImport:true};
 const ranked=rankMeals({time:60,budget:20,heat:2},()=>0.5,[m]);assert.equal(ranked.length,1);
 assert.deepEqual(applyProfile(ranked,{allergies:['Milk']}),[]);
 const history=recordChoice([],{mealId:m.id,choiceId:'synthetic-time-1'},1,[m]);
 assert.deepEqual(recordChoice(history,{mealId:m.id,choiceId:'synthetic-time-1'},2,[m]),history);
 assert.equal(rankWithHistory(ranked,history,2,[m])[0].historyReason,'A meal you have chosen before');
});
test('Actual history API accepts an allowed synthetic 61-minute import and deduplicates retries',async()=>{
 const before={...process.env};Object.assign(process.env,{VERCEL:'1',VERCEL_ENV:'preview',WIKIBOOKS_CATALOG_PREVIEW:'true',WIKIBOOKS_PICKER_PREVIEW:'true'});
 const item={...meals[0],id:'ezeats-wikibooks:synthetic-time',recipeId:'ezeats-wikibooks:synthetic-time',minutes:61,cost:2,heat:0,diets:[],unverifiedImport:true};
 const metadata={ezeatsAgeConfirmation:{minimumAge:13},ezeatsProfile:{time:'60 minutes'},ezeatsMealHistory:[]};
 const handler=createProfileHandler(()=>({authenticateRequest:async()=>({toAuth:()=>({userId:'synthetic'})}),users:{getUser:async()=>({privateMetadata:metadata}),updateUserMetadata:async(_id,p)=>Object.assign(metadata,p.privateMetadata)}}),{guard:(_id,_method,work)=>work(),pickerCandidates:async()=>[item]});
 const call=async(method,body)=>{const res={code:0,setHeader(){},status(n){this.code=n;return this},json(data){this.data=data;return this}};await handler({method,headers:{authorization:'Bearer fixture'},body},res);return res;};
 try{
  assert.equal(rankMeals({time:60,budget:20,heat:2},()=>0.5,[item]).length,1);
  const choice={mealId:item.id,choiceId:'synthetic-time-2'};
  assert.equal((await call('POST',choice)).code,200);assert.equal((await call('POST',choice)).code,200);assert.equal((await call('GET')).data.history.length,1);
  metadata.ezeatsProfile={time:'60 minutes',allergies:['Milk']};assert.equal((await call('POST',{...choice,choiceId:'synthetic-time-3'})).code,400);
 }finally{for(const k of Object.keys(process.env))if(!(k in before))delete process.env[k];Object.assign(process.env,before);}
});
test('Read-only imported-recipe readiness honors 61–63 but does not grant publication or relax restrictions',()=>{
 const source=candidates[0].source,id=candidates[0].content.id;
 const base={...ownerRecipe(id),author:source.attribution,rightsBasis:'cc-by-sa-4.0',sourceUrl:source.revisionUrl,sourceAttribution:source.attribution,adaptationNotes:'Test adaptation.',preparationMinutes:15,cookingMinutes:46,totalMinutes:61,estimatedCost:4,dietTags:[]};
 const make=content=>({id,published_version:3,revisions:[{version:3,document:normalizeContent(content,{userId:'synthetic'},'2026-11-28T00:00:00Z',source)}]});
 for(const n of [61,63]){const r=assessPickerEligibility(make({...base,totalMinutes:n,cookingMinutes:n-15}),3);assert.equal(r.checks.find(c=>c.key==='time').pass,true);assert.equal(r.eligible,false);assert.equal(r.scenarios.find(s=>s.label==='Milk allergy').matches,false);}
 const r=assessPickerEligibility(make({...base,totalMinutes:64,cookingMinutes:49}),3);assert.equal(r.checks.find(c=>c.key==='time').pass,false);assert.equal(r.scenarios.find(s=>s.label==='60 minutes / up to USD 20').matches,false);
});
test('Visible choices and detail templates use About while saved preference values stay stable',async()=>{
 const [slider,settings,detail,staticPage]=await Promise.all(['dist/guest-sliders.js','dist/settings.js','dist/recipe.js','dist/recipes/chickpea-bowl/index.html'].map(p=>readFile(p,'utf8')));
 for(const t of ['About 15 min','About 30 min','About 60 min'])assert.ok(slider.includes(t));
 assert.match(settings,/f\.key==='time'\?'About '/);assert.match(detail,/Total prep \+ cook/);assert.match(staticPage,/Total prep \+ cook: About 15 min/);
 assert.equal(mealDefaults({time:'15 minutes'}).time,15);
});
