import {wikibooksPublishedProvider} from '../server/recipes/imports/provider.js';
// Explicit loopback sandbox. No Neon, Clerk or upstream network credentials used.
import http from 'node:http';
import {openLocalRecipeDatabase} from './recipe-local-db.mjs';
import {createRecipeStore} from '../server/recipes/workspace/store.js';
import {createPreviewServer} from './dev.mjs';
import {createImportHandler} from '../server/recipes/imports/handler.js';
import {createOwnerRecipesHandler} from '../api/owner-recipes.js';
import {createOwnerHandler} from '../api/owner.js';
import recipes from '../api/recipes.js';
if(process.env.VERCEL)throw Error('Loopback only; never run on Vercel.');
const port=4198,origin=`http://localhost:${port}`,{db}=await openLocalRecipeDatabase();
const store=createRecipeStore(db,{allowWikibooks:true});
const authOptions={allowedOrigins:()=>[origin],owners:()=> 'fixture-owner',makeClient:()=>({authenticateRequest:async req=>({toAuth:()=>({userId:req.headers.get('authorization')==='Bearer fixture-owner'?'fixture-owner':null})})})};
const imports=createImportHandler({store,authOptions});
const unavailable=(req,res)=>res.status(403).json({error:'Not enabled in Cookbook fixture.'});
const app=createPreviewServer({'contributor-recipes':unavailable,feedback:unavailable,owner:createOwnerHandler(authOptions),'owner-recipes':createOwnerRecipesHandler({store,authOptions,enabled:()=>true,betaEnabled:()=>false}),recipes});
const server=http.createServer(async(req,res)=>{
 if(req.url==='/account-client.js'){res.setHeader('Content-Type','text/javascript');res.end(`export async function profileRequest(){throw Error('Profile changes are disabled in this local fixture.');}export async function accountReady(){const guest=sessionStorage.getItem('cookbook-fixture-guest')==='true';const n=document.createElement('p');n.textContent='LOCAL TEST ONLY — '+(guest?'signed-out guest':'simulated Owner')+' — disposable database';const b=document.createElement('button');b.textContent=guest?'Use test Owner':'Use signed-out guest';b.onclick=()=>{sessionStorage.setItem('cookbook-fixture-guest',String(!guest));location.reload();};n.append(b);if(!document.querySelector('#cookbook-fixture-mode')){n.id='cookbook-fixture-mode';document.body.prepend(n);}return {cookbookImports:true,session:guest?null:{id:'fixture',getToken:async()=> 'fixture-owner'},addListener(){}};}`);return;}
 const url=new URL(req.url,origin);
 if(['/api/owner-recipe-imports','/api/local-import-recipes'].includes(url.pathname)){
  res.status=n=>{res.statusCode=n;return res;};res.json=v=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(v));};res.setHeader('Cache-Control','no-store');
  if(url.pathname==='/api/local-import-recipes'){if(req.method!=='GET')return res.status(405).json({error:'GET only.'});const id=url.searchParams.get('id');if([...url.searchParams.keys()].some(k=>k!=='id')||url.searchParams.getAll('id').length!==1||!/^ezeats-wikibooks:[a-z0-9-]{1,80}$/.test(id||''))return res.status(400).json({error:'Invalid import ID.'});try{const recipe=await wikibooksPublishedProvider(store).getById(id);return res.status(recipe?200:404).json(recipe?{recipe}:{error:'Recipe not published.'});}catch{return res.status(503).json({error:'Local recipe storage unavailable.'});}}
  const chunks=[];let size=0;for await(const c of req){size+=c.length;if(size>2048)return res.status(413).json({error:'Request too large.'});chunks.push(c);}req.body=Buffer.concat(chunks).toString();return imports(req,res);
 }
 app.emit('request',req,res);
});
server.listen(port,'127.0.0.1',()=>console.log(`Disposable Cookbook sandbox: ${origin}/owner/`));
process.on('SIGINT',()=>server.close(async()=>{await db.close();process.exit(0);}));
