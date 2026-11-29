import {wikibooksPublishedProvider} from '../server/recipes/imports/provider.js';
import {createCatalog} from '../server/recipes/catalog.js';
import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {openLocalRecipeDatabase} from '../scripts/recipe-local-db.mjs';
import {createRecipeStore} from '../server/recipes/workspace/store.js';
import {candidates} from '../server/recipes/imports/candidates.js';
import {validateImportSource} from '../server/recipes/imports/source.js';
import {createImportHandler} from '../server/recipes/imports/handler.js';
import {createOwnerRecipesHandler} from '../api/owner-recipes.js';
import {createRecipesHandler} from '../api/recipes.js';
import {normalizeContent,publicRecipe,WorkspaceError} from '../server/recipes/workspace/input.js';
import {matchesRestrictions} from '../server/recipes/model.js';
import {ownerRecipe} from './fixtures/owner-recipe.js';
const actor={authorized:true,userId:'local-test-owner'},candidate=candidates[0],origin='http://localhost:4198';let db,store;
before(async()=>{({db}=await openLocalRecipeDatabase());store=createRecipeStore(db,{allowWikibooks:true});});after(async()=>db?.close());
const authOptions={allowedOrigins:()=>[origin],owners:()=>actor.userId,makeClient:()=>({authenticateRequest:async r=>({toAuth:()=>({userId:r.headers.get('authorization')==='Bearer owner'?actor.userId:'non-owner'})})})};
const req=(method='GET',body,headers={})=>({method,url:'/api/owner-recipe-imports',query:{},headers:{authorization:'Bearer owner',origin,'content-type':'application/json',...headers},body});
const res=()=>({code:0,headers:{},setHeader(k,v){this.headers[k]=v;},status(n){this.code=n;return this;},json(v){this.data=v;}});
const latest=r=>r.revisions.at(-1).document.content;
const change=(r,action,extra={})=>store.mutate({action,id:r.id,expectedLock:r.lock_version,...extra},actor);
const complete=c=>({...c,preparationMinutes:10,cookingMinutes:35,totalMinutes:45,copyrightConfirmed:true,safetyEvidence:'Local test evidence only. Wash produce, use clean utensils and refrigerate leftovers promptly.',allergenEvidence:'Check all packages; cross-contact remains unknown.',adaptationNotes:c.adaptationNotes+' Local test: added estimated timing and handling review; not kitchen-tested.'});
test('Starter has one pinned licensed source, complete quantities and steps, explicit unknown timing and no image',()=>{
 assert.equal(candidates.length,22);const s=validateImportSource(candidate.source);assert.equal(s.revision,'4518501');assert.equal(s.license,'CC BY-SA 4.0');assert.equal(candidate.content.totalMinutes,null);assert.equal(candidate.content.estimatedCost,null);assert.deepEqual(candidate.content.dietTags,[]);assert.equal(candidate.content.copyrightConfirmed,false);assert.equal(candidate.content.imageRights.ownership,'none');assert.equal(candidate.content.ingredients.length,7);assert.equal(candidate.content.steps.length,4);
});
test('Source provenance rejects missing attribution, unpinned revision, unsafe URLs, unsupported license and unknown fields',()=>{
 for(const patch of [{attribution:''},{revision:'latest'},{license:'public domain'},{revisionUrl:'https://evil.test/'},{historyUrl:'javascript:alert(1)'},{originalTitle:'<script>'},{checkedAt:'2026-02-31'},{extra:'x'}])assert.throws(()=>validateImportSource({...candidate.source,...patch}));
});
test('Staging and duplicate retries persist exactly one draft and append-only event',async()=>{
 const rows=await Promise.all([store.stageImport(candidate,actor),store.stageImport(candidate,actor)]);assert.equal(rows[0].id,rows[1].id);const r=await store.get(candidate.content.id,actor);assert.equal(r.origin,'licensed-provider');assert.equal(r.provider,'Wikibooks Cookbook');assert.equal(r.latest_status,'draft');assert.equal(r.published_version,null);assert.equal(r.revisions.length,1);assert.equal(r.events.length,1);assert.equal(await store.published(r.id),null);
});
test('Stable page identity prevents alias duplicates and changed source revisions never silently overwrite',async()=>{
 await assert.rejects(()=>store.stageImport({...candidate,content:{...candidate.content,id:'ezeats-wikibooks:other'}},actor),/namespace/);
 await assert.rejects(()=>store.stageImport({...candidate,content:{...candidate.content,title:'Changed candidate'}},actor),e=>e.status===409);
 assert.equal((await store.get(candidate.content.id,actor)).latest_version,1);
});
test('Normal create cannot forge imported provenance; contributor and unsigned identities denied',async()=>{
 await assert.rejects(()=>store.mutate({action:'create',id:candidate.content.id,content:candidate.content},actor),e=>e.status===403);
 await assert.rejects(()=>store.stageImport(candidate,{authorized:false,userId:'attacker'}),e=>e.status===403);
 assert.throws(()=>normalizeContent(candidate.content,actor),/provenance/);
 assert.throws(()=>normalizeContent({...ownerRecipe(),rightsBasis:'cc-by-sa-4.0'},actor),/basis/);
});
test('Hosted or unenabled stores cannot stage or mutate imports, even with explicit local flag',async()=>{
 await assert.rejects(()=>createRecipeStore(db).stageImport(candidate,actor),e=>e.status===403);
 process.env.VERCEL='1';try{await assert.rejects(()=>store.stageImport(candidate,actor),e=>e.status===403);await assert.rejects(()=>change({id:candidate.content.id,lock_version:1},'submit'),e=>e.status===403);}finally{delete process.env.VERCEL;}
});
test('Review gates reject incomplete timing and missing rights before allowing existing approval workflow',async()=>{
 let r=await store.get(candidate.content.id,actor);await assert.rejects(()=>change(r,'submit'),/timing/);
 r=await change(r,'save',{content:complete(latest(r))});r=await change(r,'submit');r=await change(r,'approve');assert.equal(await store.published(r.id),null);r=await change(r,'publish');assert.equal(r.latest_status,'published');assert.equal(r.published_version,2);
});
test('Public projection contains source/history/license and changes, but no private identity, notes or evidence',async()=>{
 const p=await store.published(candidate.content.id);assert.equal(p.source.licenseUrl,candidate.source.licenseUrl);assert.equal(p.source.historyUrl,candidate.source.historyUrl);assert.equal(p.source.revision,'4518501');assert.equal(p.imageUrl,null);assert.equal(p.suitability.dietEvidence,false);assert.equal(p.suitability.status,'unverified');const raw=JSON.stringify(p);for(const field of ['local-test-owner','privateNotes','reviewNotes','attestation','safetyEvidence','submitting_account_id'])assert.ok(!raw.includes(field),field);assert.ok(p.source.adaptationNotes.includes('estimated timing'));
});
test('Hard exclusions cannot be relaxed for imports with unknown ingredient/allergen evidence',async()=>{
 const p=await store.published(candidate.content.id);for(const restrictions of [{diets:['vegan']},{allergens:['Milk']},{exclude:['onion']}])assert.equal(matchesRestrictions(p,restrictions),false);
});
test('Published edit retains public version, source and license; new adaptations must be documented',async()=>{
 let r=await store.get(candidate.content.id,actor),old=await store.published(r.id);await assert.rejects(()=>change(r,'save',{content:{...latest(r),title:'Changed title'}}),/adaptation notes/);
 const c={...latest(r),title:'Local revised soup',adaptationNotes:latest(r).adaptationNotes+' Title changed in local verification.'};r=await change(r,'save',{content:c});assert.equal(r.latest_status,'pending');assert.deepEqual(await store.published(r.id),old);assert.deepEqual(r.revisions[0].document.importSource,r.revisions.at(-1).document.importSource);await assert.rejects(()=>change({...r,lock_version:r.lock_version-1},'approve'),e=>e.status===409);
});
test('Source credit, original title, license and image policy cannot be stripped by editor payloads',async()=>{
 const r=await store.get(candidate.content.id,actor);for(const patch of [{author:'Me'},{sourceAttribution:'Me'},{sourceUrl:'https://evil.test'},{rightsBasis:'original-work'},{imageRights:{...latest(r).imageRights,ownership:'licensed'}},{importSource:{...candidate.source,license:'mine'}}])await assert.rejects(()=>change(r,'save',{content:{...latest(r),...patch}}));
});
test('Changes requested, resubmission and removal preserve audit and withdraw local public pointer',async()=>{
 let r=await store.get(candidate.content.id,actor);r=await change(r,'request-changes',{notes:'Review wording.'});r=await change(r,'submit');r=await change(r,'approve-and-publish');assert.equal((await store.published(r.id)).title,'Local revised soup');r=await change(r,'remove',{notes:'Disposable local test complete.'});assert.equal(await store.published(r.id),null);assert.ok(r.events.some(e=>e.action==='request-changes'));assert.equal(r.events.at(-1).status,'removed');
});
test('First-party copyright unchanged; production recipe API still returns only original 100',async()=>{
 assert.match(publicRecipe(normalizeContent(ownerRecipe(),actor)).source.licensingStatus,/no external reuse/);
 const h=createRecipesHandler({env:{VERCEL:'1'},limiter:()=>true}),s=res();await h({method:'GET',url:'/api/recipes?limit=100',headers:{}},s);assert.equal(s.data.recipes.length,100);assert.ok(s.data.recipes.every(r=>r.id.startsWith('ezeats:')));const denied=res();await h({method:'GET',url:'/api/recipes?id='+candidate.content.id,headers:{}},denied);assert.equal(denied.code,403);
});
test('Import handler verifies Owner session and origin on every read/write; ignores claimed roles',async()=>{
 const h=createImportHandler({store,authOptions});for(const method of ['GET','POST'])for(const headers of [{authorization:''},{authorization:'Bearer stranger'},{origin:'https://evil.test'}]){const s=res();await h(req(method,{candidate:candidate.key},headers),s);assert.ok([401,403].includes(s.code));}
 const s=res();await h(req('POST',{candidate:candidate.key,role:'owner',userId:'forged'}),s);assert.equal(s.code,400);
});
test('Import API supports safe retry and rejects unreviewed sources, methods, media, query and body size',async()=>{
 const h=createImportHandler({store,authOptions});for(const [r,code] of [[req(),200],[req('POST',{candidate:candidate.key}),200],[req('POST',{candidate:'no'}),404],[req('POST',{url:'https://en.wikibooks.org'}),400],[req('POST','{'),400],[req('POST','x'.repeat(2049)),413],[req('DELETE'),405],[req('POST',{}, {'content-type':'text/plain'}),415],[req('POST',{}, {origin:''}),403],[{...req(),url:'/api/owner-recipe-imports?candidate=a'},400]]){const s=res();await h(r,s);assert.equal(s.code,code);}
});
test('Import rate limit and database failures are bounded without secret details',async()=>{
 for(const [error,code] of [[new WorkspaceError('Too many requests',429),429],[Error('postgres://SECRET'),503]]){const h=createImportHandler({store:{rateLimit:async()=>{throw error;}},authOptions}),s=res();await h(req(),s);assert.equal(s.code,code);assert.ok(!JSON.stringify(s.data).includes('SECRET'));if(code===429)assert.equal(s.headers['Retry-After'],'60');}
});
test('Import transaction failure rolls back record, revision and audit together',async()=>{
 const local=await openLocalRecipeDatabase();try{const broken=createRecipeStore({query:(...a)=>local.db.query(...a),transaction:work=>local.db.transaction(tx=>work({query:(sql,args)=>{if(sql.startsWith('INSERT INTO recipe_moderation_events'))throw Error('Injected rollback');return tx.query(sql,args);}}))},{allowWikibooks:true});await assert.rejects(()=>broken.stageImport(candidate,actor),/rollback/);for(const table of ['recipe_records','recipe_revisions','recipe_moderation_events'])assert.equal((await local.db.query(`SELECT count(*)::int AS n FROM ${table}`)).rows[0].n,0);}finally{await local.db.close();}
});
test('Owner API reuses normal imported revision controls without opening public creation',async()=>{
 const h=createOwnerRecipesHandler({store,authOptions,enabled:()=>true,betaEnabled:()=>false});const s=res();await h({...req(),url:'/api/owner-recipes?id='+candidate.content.id,query:{id:candidate.content.id}},s);assert.equal(s.code,200);assert.equal(s.data.record.origin,'licensed-provider');
});
test('Hosted import route uses protected handler; no network importer; safe footer',async()=>{
 await assert.rejects(()=>readFile('api/owner-recipe-imports.js'));assert.match(await readFile('api/owner-recipes.js','utf8'),/createImportHandler/);
 const handler=await readFile('server/recipes/imports/handler.js','utf8');assert.ok(!handler.includes('fetch('));const footer=await readFile('dist/import-attribution.js','utf8');assert.ok(footer.includes('textContent'));assert.ok(!footer.includes('innerHTML'));assert.ok(footer.includes('CC BY-SA 4.0'));
});

test('Published import provider implements neutral interface and excludes unpublished or foreign IDs',async()=>{
 const normalized=publicRecipe(normalizeContent(complete(candidate.content),actor,new Date().toISOString(),candidate.source));
 const provider=wikibooksPublishedProvider({published:async()=>normalized,publishedSearch:async options=>{assert.equal(options.origin,'licensed-provider');return [normalized];}});
 assert.equal(await provider.getById('ezeats:chickpea-bowl'),null);
 assert.equal((await createCatalog(provider)({q:'lentil',limit:3}))[0].id,candidate.content.id);
 assert.equal((await createCatalog(provider)({diets:['vegan']})).length,0);
});

 test('Preview gate allows private staging but blocks publication, including contributor-wrapper bypass attempts',async()=>{
 const saved=Object.fromEntries(['VERCEL','VERCEL_ENV','WIKIBOOKS_IMPORTS_ENABLED'].map(k=>[k,process.env[k]]));
 const local=await openLocalRecipeDatabase();const preview=createRecipeStore(local.db,{allowWikibooks:true});
 try{process.env.VERCEL='1';process.env.VERCEL_ENV='preview';process.env.WIKIBOOKS_IMPORTS_ENABLED='true';
 let r=await preview.stageImport(candidate,actor);assert.equal(r.published_version,null);
 const h=createOwnerRecipesHandler({store:preview,authOptions,enabled:()=>true,betaEnabled:()=>true,betaStore:{ownerMutate:()=>{throw Error('Wrong wrapper');},duplicates:async()=>({})}});
 const s=res();await h(req('POST',{action:'save',id:r.id,expectedLock:r.lock_version,content:complete(latest(r))}),s);assert.equal(s.code,200);r=s.data.record;
 for(const action of ['publish','approve-and-publish']){const denied=res();await h(req('POST',{action,id:r.id,expectedLock:r.lock_version}),denied);assert.equal(denied.code,403);}
 assert.equal(await preview.published(r.id),null);
 delete process.env.WIKIBOOKS_IMPORTS_ENABLED;process.env.VERCEL_ENV='production';await assert.rejects(()=>preview.stageImport(candidate,actor),e=>e.status===403);const denied=res();await createImportHandler({store:preview,authOptions})(req(),denied);assert.equal(denied.code,404);
 process.env.VERCEL_ENV='preview';delete process.env.WIKIBOOKS_IMPORTS_ENABLED;await assert.rejects(()=>preview.stageImport(candidate,actor),e=>e.status===403);
 }finally{for(const [k,v]of Object.entries(saved))if(v===undefined)delete process.env[k];else process.env[k]=v;await local.db.close();}
 });

test('Shared Owner API dispatch preserves import authentication, strict parameters and safe retries',async()=>{
 const h=createOwnerRecipesHandler({store,authOptions,enabled:()=>true,betaEnabled:()=>true});
 const base={...req(),url:'/api/owner-recipes?importQueue=1',query:{importQueue:'1'}};
 const s=res();await h(base,s);assert.equal(s.code,200);assert.equal(s.data.candidates.length,22);
 const retry=res();await h({...base,method:'POST',body:{candidate:candidate.key}},retry);assert.equal(retry.code,200);
 for(const r of [{...base,headers:{...base.headers,authorization:''}},{...base,headers:{...base.headers,authorization:'Bearer stranger'}},{...base,query:{importQueue:'1',id:candidate.content.id}},{...base,url:base.url+'&importQueue=1'}]){const denied=res();await h(r,denied);assert.ok([400,401,403].includes(denied.code));}
});

test('Import dispatch preserves Node request prototype headers',async()=>{
 const h=createOwnerRecipesHandler({store,authOptions,enabled:()=>true});
 const r=Object.assign(Object.create({get headers(){return req().headers;}}),{method:'GET',url:'/api/owner-recipes?importQueue=1',query:{importQueue:'1'}});
 const out=res();await h(r,out);assert.equal(out.code,200);assert.equal(out.data.candidates.length,22);
});

test('Production opt-in permits private drafts only; no publication, no legacy flag activation',async()=>{
 const saved=Object.fromEntries(['VERCEL','VERCEL_ENV','WIKIBOOKS_IMPORTS_ENABLED','WIKIBOOKS_IMPORT_PREVIEW'].map(k=>[k,process.env[k]]));
 const local=await openLocalRecipeDatabase();const dbStore=createRecipeStore(local.db,{allowWikibooks:true});
 try{process.env.VERCEL='1';process.env.VERCEL_ENV='production';process.env.WIKIBOOKS_IMPORT_PREVIEW='true';
 await assert.rejects(()=>dbStore.stageImport(candidate,actor),e=>e.status===403);
 process.env.WIKIBOOKS_IMPORTS_ENABLED='true';let r=await dbStore.stageImport(candidate,actor);
 r=await dbStore.mutate({id:r.id,action:'save',expectedLock:r.lock_version,content:complete(latest(r))},actor);
 r=await dbStore.mutate({id:r.id,action:'submit',expectedLock:r.lock_version},actor);
 for(const action of ['publish','approve-and-publish'])await assert.rejects(()=>dbStore.mutate({id:r.id,action,expectedLock:r.lock_version},actor),e=>e.status===403);
 r=await dbStore.mutate({id:r.id,action:'approve',expectedLock:r.lock_version},actor);
 await assert.rejects(()=>dbStore.mutate({id:r.id,action:'publish',expectedLock:r.lock_version},actor),e=>e.status===403);
 assert.equal(await dbStore.published(r.id),null);
 process.env.VERCEL_ENV='development';await assert.rejects(()=>dbStore.stageImport(candidate,actor),e=>e.status===403);
 }finally{for(const[k,v]of Object.entries(saved))if(v===undefined)delete process.env[k];else process.env[k]=v;await local.db.close();}
});

test('Preview catalog gate cannot enable imported reads in Production or local environments',async()=>{
 for(const env of [{},{VERCEL:'1',VERCEL_ENV:'production',WIKIBOOKS_CATALOG_PREVIEW:'true'},{VERCEL:'1',VERCEL_ENV:'preview'}]){
  const s=res();await createRecipesHandler({env})({method:'GET',url:'/api/recipes?id='+candidate.content.id,headers:{}},s);assert.equal(s.code,403);
 }
});
const previewEnv={VERCEL:'1',VERCEL_ENV:'preview',WIKIBOOKS_CATALOG_PREVIEW:'true'};
test('Preview published-only API returns normalized attributed fixtures, honors restrictions and never falls back to drafts',async()=>{
 const p=publicRecipe(normalizeContent(complete(candidate.content),actor,new Date().toISOString(),candidate.source));
 const provider=wikibooksPublishedProvider({published:async id=>id===p.id?p:null,publishedSearch:async()=>[p]});
 const h=createRecipesHandler({env:previewEnv,providers:{'ezeats-wikibooks':provider}});
 for(const [query,code,count] of [['?provider=ezeats-wikibooks',200,1],['?provider=ezeats-wikibooks&diets=vegan',200,0],['?provider=ezeats-wikibooks&allergens=Milk',200,0],['?provider=ezeats-wikibooks&exclude=onion',200,0],['?id=ezeats-wikibooks:missing',404],['?id='+p.id,200],['?provider=ezeats-wikibooks&provider=ezeats',400]]){
  const s=res();await h({method:'GET',url:'/api/recipes'+query,headers:{}},s);assert.equal(s.code,code);if(count!==undefined)assert.equal(s.data.recipes.length,count);assert.equal(s.headers['Cache-Control'],'private, no-store');assert.ok(!JSON.stringify(s.data).includes('privateNotes'));
 }
 const empty=res();await createRecipesHandler({env:previewEnv,providers:{'ezeats-wikibooks':wikibooksPublishedProvider(store)}})({method:'GET',url:'/api/recipes?id='+candidate.content.id,headers:{}},empty);assert.equal(empty.code,404);
});
test('Preview provider timeout, database failure and malformed records fail closed',async()=>{
 for(const getById of [async()=>{throw Error('postgres://SECRET');},()=>new Promise(()=>{}),async()=>({id:candidate.content.id})]){
  const s=res();await createRecipesHandler({env:previewEnv,timeoutMs:5,providers:{'ezeats-wikibooks':wikibooksPublishedProvider({published:getById})}})({method:'GET',url:'/api/recipes?id='+candidate.content.id,headers:{}},s);assert.equal(s.code,503);assert.ok(!JSON.stringify(s.data).includes('SECRET'));
 }
});
test('Owner-only draft detail projection excludes private data and enforces authorization, version and Preview gate',async()=>{
 const query={id:candidate.content.id,version:'2',projection:'1'};
 const request=(q=query,headers={})=>({...req('GET',undefined,headers),query:q,url:'/api/owner-recipes?'+new URLSearchParams(q)});
 const h=createOwnerRecipesHandler({store,authOptions,enabled:()=>true,catalogPreview:()=>true});
 const s=res();await h(request(),s);assert.equal(s.code,200);assert.equal(s.data.preview,true);assert.equal(s.data.recipe.id,candidate.content.id);assert.equal(s.data.recipe.source.revision,'4518501');
 for(const field of ['privateNotes','created_by','local-test-owner','copyrightConfirmed','safetyEvidence'])assert.ok(!JSON.stringify(s.data).includes(field));
 for(const [r,code] of [[request(query,{authorization:''}),401],[request(query,{authorization:'Bearer stranger'}),403],[request({...query,version:'0'}),400],[request({...query,version:'999999'}),404],[request({...query,userId:'forged'}),400]]){const result=res();await h(r,result);assert.equal(result.code,code);}
 const denied=res();await createOwnerRecipesHandler({store,authOptions,enabled:()=>true,catalogPreview:()=>false})(request(),denied);assert.equal(denied.code,403);
});
test('Private detail page is unindexed, has no analytics and reuses safe public renderer with an explicit unpublished banner',async()=>{
 const page=await readFile('dist/owner/recipes/preview/index.html','utf8'),js=await readFile('dist/recipe.js','utf8');assert.match(page,/noindex,nofollow/);assert.ok(!page.includes('web-analytics'));assert.match(page,/PRIVATE OWNER PREVIEW · NOT PUBLISHED/);assert.match(js,/accountReady/);assert.match(js,/projection=1/);assert.ok(!js.includes('innerHTML'));
});

test('Exact Preview approval permits only the pinned revision; Production and replacement revisions remain blocked',async()=>{
 const names=['VERCEL','VERCEL_ENV','WIKIBOOKS_IMPORTS_ENABLED','WIKIBOOKS_CATALOG_PREVIEW','WIKIBOOKS_PREVIEW_PUBLICATION'],saved=Object.fromEntries(names.map(k=>[k,process.env[k]]));
 const local=await openLocalRecipeDatabase(),s=createRecipeStore(local.db,{allowWikibooks:true});
 try{
  Object.assign(process.env,{VERCEL:'1',VERCEL_ENV:'preview',WIKIBOOKS_IMPORTS_ENABLED:'true',WIKIBOOKS_CATALOG_PREVIEW:'true',WIKIBOOKS_PREVIEW_PUBLICATION:candidate.content.id+'@3'});
  let r=await s.stageImport(candidate,actor);const mutate=(action,extra={})=>s.mutate({id:r.id,action,expectedLock:r.lock_version,...extra},actor);
  r=await mutate('save',{content:complete(latest(r))});r=await mutate('submit');
  await assert.rejects(()=>mutate('approve-and-publish'),e=>e.status===403);assert.equal(await s.published(r.id),null);
  r=await mutate('save',{content:{...latest(r),adaptationNotes:latest(r).adaptationNotes+' Approved local revision 3 fixture.'}});r=await mutate('submit');
  assert.equal(r.previewPublicationAllowed,true);
  process.env.VERCEL_ENV='production';await assert.rejects(()=>mutate('approve-and-publish'),e=>e.status===403);
  process.env.VERCEL_ENV='preview';r=await mutate('approve-and-publish');assert.equal(r.published_version,3);const prior=await s.published(r.id);
  r=await mutate('save',{content:{...latest(r),adaptationNotes:latest(r).adaptationNotes+' Unapproved revision 4.'}});assert.equal(r.previewPublicationAllowed,false);await assert.rejects(()=>mutate('approve-and-publish'),e=>e.status===403);assert.deepEqual(await s.published(r.id),prior);
 }finally{for(const k of names)if(saved[k]===undefined)delete process.env[k];else process.env[k]=saved[k];await local.db.close();}
});

test('Production approval requires exact revision and public-content digest, independent of Preview approval',async()=>{
 const {createHash}=await import('node:crypto');
 const names=['VERCEL','VERCEL_ENV','WIKIBOOKS_IMPORTS_ENABLED','WIKIBOOKS_CATALOG_PRODUCTION','WIKIBOOKS_PRODUCTION_PUBLICATION'],saved=Object.fromEntries(names.map(k=>[k,process.env[k]]));
 const local=await openLocalRecipeDatabase(),s=createRecipeStore(local.db,{allowWikibooks:true});
 try{
  Object.assign(process.env,{VERCEL:'1',VERCEL_ENV:'production',WIKIBOOKS_IMPORTS_ENABLED:'true',WIKIBOOKS_CATALOG_PRODUCTION:'true'});
  let r=await s.stageImport(candidate,actor);const mutate=(action,extra={})=>s.mutate({id:r.id,action,expectedLock:r.lock_version,...extra},actor);
  r=await mutate('save',{content:complete(latest(r))});r=await mutate('submit');
  const digest=createHash('sha256').update(JSON.stringify(publicRecipe(r.revisions.at(-1).document))).digest('hex');
  process.env.WIKIBOOKS_PRODUCTION_PUBLICATION=r.id+'@2:'+ '0'.repeat(64);
  await assert.rejects(()=>mutate('approve-and-publish'),e=>e.status===403);assert.equal(await s.published(r.id),null);
  process.env.WIKIBOOKS_PRODUCTION_PUBLICATION=r.id+'@3:'+digest;await assert.rejects(()=>mutate('approve-and-publish'),e=>e.status===403);
  process.env.WIKIBOOKS_PRODUCTION_PUBLICATION=r.id+'@2:'+digest;
  r=await mutate('approve-and-publish');assert.equal(r.published_version,2);const p=await s.published(r.id);
  r=await mutate('save',{content:{...latest(r),adaptationNotes:latest(r).adaptationNotes+' Unapproved change.'}});await assert.rejects(()=>mutate('approve-and-publish'),e=>e.status===403);assert.deepEqual(await s.published(r.id),p);
 }finally{for(const k of names)if(saved[k]===undefined)delete process.env[k];else process.env[k]=saved[k];await local.db.close();}
});

test('Published read with an unexpected immutable version returns nothing',async()=>{
 assert.equal(await store.published(candidate.content.id,999999),null);
});

test('Tabbouleh private candidate preserves unknowns, wheat warning and attribution without safety claims',()=>{
 const c=candidates.find(c=>c.key==='tabbouleh-ii');
 assert.equal(validateImportSource(c.source).revision,'4518078');
 const d=normalizeContent(c.content,actor,undefined,c.source),p=publicRecipe(d);
 assert.equal(p.servings,null);assert.equal(p.time.totalMinutes,null);assert.equal(p.estimatedCost,null);
 assert.equal(p.ingredients.length,9);assert.equal(p.instructions.length,4);
 assert.deepEqual(p.knownAllergens,['Wheat']);assert.deepEqual(p.dietTags,[]);
 assert.equal(p.suitability.status,'unverified');assert.equal(p.imageUrl,null);
 assert.equal(c.content.copyrightConfirmed,false);
 assert.match(p.instructions.map(s=>s.text).join(' '),/package/);
 assert.match(p.source.attribution,/Wikibooks contributors/);
});
test('Tabbouleh stages idempotently, remains private and cannot use the soup publication exception',async()=>{
 const c=candidates.find(c=>c.key==='tabbouleh-ii');
 const a=await store.stageImport(c,actor),b=await store.stageImport(c,actor);
 assert.equal(a.id,b.id);assert.equal(b.latest_version,1);assert.equal(b.events.length,1);
 assert.equal(b.latest_status,'draft');assert.equal(b.published_version,null);assert.equal(await store.published(b.id),null);
 const saved={...process.env};
 try{process.env.VERCEL='1';process.env.VERCEL_ENV='preview';process.env.WIKIBOOKS_IMPORTS_ENABLED='true';process.env.WIKIBOOKS_CATALOG_PREVIEW='true';process.env.WIKIBOOKS_PREVIEW_PUBLICATION='ezeats-wikibooks:red-lentil-soup@3';
 await assert.rejects(()=>change(b,'approve-and-publish'),e=>e.status===403);
 }finally{for(const k of Object.keys(process.env))if(!(k in saved))delete process.env[k];Object.assign(process.env,saved);}
 assert.equal(await store.published(b.id),null);
});

test('New source drafts retain their pinned attribution and remain private and unverified',async()=>{
 for(const c of candidates.filter(x=>['tom-yum-gai','mapo-tofu','gazpacho','koshari-egyptian-rice-with-pasta-and-lentils','black-eyed-peas-and-kale','atkilt-wat-ethiopian-cabbage-and-potato-stew','spicy-chickpea-soup','borscht','bread-pudding','banana-pancakes','rice-with-milk-arroz-con-leche','chinese-rice-porridge-congee'].includes(x.key))){
  validateImportSource(c.source);
  const staged=await store.stageImport(c,actor);
  assert.equal(staged.latest_status,'draft');
  assert.equal(staged.published_version,null);
  assert.equal(await store.published(c.content.id),null);
  assert.equal(c.content.copyrightConfirmed,false);
  assert.deepEqual(c.content.dietTags,[]);
  assert.equal(c.content.estimatedCost,null);
  assert.equal(c.content.totalMinutes,c.content.preparationMinutes+c.content.cookingMinutes);
  assert.ok(c.content.ingredients.every(i=>i.quantity&&i.unit&&i.name));
 }
});
