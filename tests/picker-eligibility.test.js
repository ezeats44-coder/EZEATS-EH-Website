import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {assessPickerEligibility} from '../server/recipes/imports/eligibility.js';
import {createOwnerRecipesHandler} from '../api/owner-recipes.js';
import {normalizeContent} from '../server/recipes/workspace/input.js';
import {ownerRecipe} from './fixtures/owner-recipe.js';
import {candidates} from '../server/recipes/imports/candidates.js';
import {rankMeals,meals} from '../dist/meals.js';
const source=candidates[0].source,id=candidates[0].content.id,actor={userId:'test-owner'},origin='https://preview.example.com';
const content={...ownerRecipe(id),author:source.attribution,rightsBasis:'cc-by-sa-4.0',sourceUrl:source.revisionUrl,sourceAttribution:source.attribution,adaptationNotes:'Test fixture adaptation.',totalMinutes:60,preparationMinutes:15,cookingMinutes:45,estimatedCost:null,dietTags:[]};
const record={id,published_version:3,latest_version:3,revisions:[{version:3,document:normalizeContent(content,actor,'2026-11-28T00:00:00Z',source)}]};
// Imports require their pinned provenance; build the fixture with the reviewed source.
test('Unknown cost excludes all budgets; 60-minute timing and unverified restrictions remain conservative',()=>{
 const r=assessPickerEligibility(record,3);assert.equal(r.eligible,false);assert.equal(r.productionPickerEnabled,false);assert.equal(r.checks.find(c=>c.key==='cost').pass,false);
 assert.ok(r.scenarios.filter(s=>s.label.includes('USD')).every(s=>!s.matches));
 for(const label of ['Vegan','Milk allergy','Avoid onion','Avoid an unlisted ingredient'])assert.equal(r.scenarios.find(s=>s.label===label).matches,false);
 assert.equal(r.scenarios.find(s=>s.label==='No dietary exclusions').matches,true);
});
test('Hypothetical reviewed cost still does not enroll recipe; timing, currency, heat and removed state fail closed',()=>{
 const copy=structuredClone(record);copy.revisions[0].document.content.estimatedCost=6;
 let r=assessPickerEligibility(copy,3);assert.equal(r.scenarios.find(s=>s.label==='60 minutes / up to USD 10').matches,true);assert.equal(r.scenarios.find(s=>s.label==='30 minutes / up to USD 20').matches,false);assert.equal(r.scenarios.find(s=>s.label==='60 minutes / up to USD 5').matches,false);assert.equal(r.eligible,false);
 copy.removed_at='2026-11-28';copy.revisions[0].document.content.currency='CAD';copy.revisions[0].document.content.heat=2;r=assessPickerEligibility(copy,3);assert.equal(r.checks.find(c=>c.key==='published').pass,false);assert.equal(r.scenarios.find(s=>s.label==='Heat ceiling 0').matches,false);assert.ok(r.scenarios.filter(s=>s.label.includes('USD')).every(s=>!s.matches));
});
test('Time and budget scenarios are independent of incomplete rights and never grant eligibility',()=>{
 const copy=structuredClone(record);const c=copy.revisions[0].document.content;c.estimatedCost=5;c.totalMinutes=30;c.copyrightConfirmed=false;
 const r=assessPickerEligibility(copy,3);
 assert.equal(r.checks.find(x=>x.key==='complete').pass,false);
 assert.equal(r.scenarios.find(x=>x.label==='30 minutes / up to USD 5').matches,true);
 assert.equal(r.scenarios.find(x=>x.label==='15 minutes / up to USD 20').matches,false);
 assert.equal(r.eligible,false);assert.equal(r.productionPickerEnabled,false);
});
test('Readiness report does not mutate content or disclose private evidence, IDs, or notes',()=>{
 const before=JSON.stringify(record),r=assessPickerEligibility(record,3);assert.equal(JSON.stringify(record),before);
 for(const privateValue of ['test-owner','PRIVATE DRAFT NOTE','copyrightStatement','safetyEvidence','accountId'])assert.ok(!JSON.stringify(r).includes(privateValue));
 assert.equal(r.contentDigest.length,64);assert.throws(()=>assessPickerEligibility(record,4));
});
const authOptions={allowedOrigins:()=>[origin],owners:()=>actor.userId,makeClient:()=>({authenticateRequest:async r=>({toAuth:()=>({userId:r.headers.get('authorization')==='Bearer owner'?actor.userId:'other'})})})};
const res=()=>({code:0,setHeader(){},status(n){this.code=n;return this;},json(data){this.data=data;}});
const request=(query={id,version:'3',eligibility:'1'},authorization='Bearer owner')=>({method:'GET',url:'/api/owner-recipes?'+new URLSearchParams(query),query,headers:{authorization,origin}});
const store={rateLimit:async()=>{},get:async()=>record};
test('Owner-only Preview endpoint rejects signed-out, non-owner, malformed, duplicate and production requests',async()=>{
 const h=createOwnerRecipesHandler({store,authOptions,enabled:()=>true,catalogPreview:()=>true});
 for(const [req,code] of [[request(),200],[request(undefined,''),401],[request(undefined,'Bearer non-owner'),403],[request({id,version:'0',eligibility:'1'}),400],[request({id,version:'4',eligibility:'1'}),404],[request({id,version:'3',eligibility:'1',userId:'forged'}),400],[{...request(),url:request().url+'&version=3'},400]]){const s=res();await h(req,s);assert.equal(s.code,code);}
 const s=res();await createOwnerRecipesHandler({store,authOptions,enabled:()=>true,catalogPreview:()=>false})(request(),s);assert.equal(s.code,403);
});
test('Database failure is redacted and no eligibility write action exists',async()=>{
 const s=res();await createOwnerRecipesHandler({store:{...store,get:async()=>{throw Error('postgres://secret');}},authOptions,enabled:()=>true,catalogPreview:()=>true})(request(),s);assert.equal(s.code,503);assert.ok(!JSON.stringify(s.data).includes('secret'));
 const p=res();await createOwnerRecipesHandler({store,authOptions,enabled:()=>true,catalogPreview:()=>true})({...request(),method:'POST'},p);assert.equal(p.code,400);
});
test('Picker stays at 100 owned records and report uses accessible plain-text rendering without analytics',async()=>{
 assert.equal(meals.length,100);assert.ok(rankMeals({time:60,budget:20,heat:2}).every(m=>!m.id.includes('wikibooks')));
 const page=await readFile('dist/owner/recipes/eligibility/index.html','utf8'),js=await readFile('dist/picker-eligibility.js','utf8');assert.match(page,/noindex,nofollow/);assert.match(page,/role="status"/);assert.ok(!page.includes('analytics'));assert.ok(!js.includes('innerHTML'));assert.match(js,/textContent/);
});
