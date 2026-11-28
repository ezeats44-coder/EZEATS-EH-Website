import {importsRuntimeAllowed} from './config.js';
import {productionRecipeStore} from '../workspace/database.js';
import {ownerIdentity} from '../../owner-access.js';
import {keys,WorkspaceError} from '../workspace/input.js';
import {candidates} from './candidates.js';
// Per-request Owner authentication; production is denied before storage access.
export function createImportHandler({store,authOptions}={}){return async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Content-Type-Options','nosniff');
 try{
  if(!importsRuntimeAllowed())throw new WorkspaceError('Imports are disabled in hosted environments.',404);
  const who=await ownerIdentity(req,authOptions);if(who.status!==200)return res.status(who.status).json({error:'Authorized Owner sign-in required.'});
  if(!['GET','POST'].includes(req.method))throw new WorkspaceError('Use GET or POST.',405);
  if(new URL(req.url,'http://localhost').search)throw new WorkspaceError('Query parameters are not supported.');
  const db=store||productionRecipeStore();if(!db)throw Error("Storage unavailable");
  const actor={authorized:true,userId:who.userId,owner:true};await db.rateLimit(actor);
  if(req.method==='GET')return res.status(200).json({candidates:candidates.map(c=>({key:c.key,title:c.content.title,source:c.source,adaptationNotes:c.content.adaptationNotes})),previewOnly:!!process.env.VERCEL,publicationEnabled:false});
  if(!req.headers.origin)throw new WorkspaceError('Origin required.',403);
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))throw new WorkspaceError('Use application/json.',415);
  const raw=typeof req.body==='string'?req.body:JSON.stringify(req.body||{});if(Buffer.byteLength(raw)>2048)throw new WorkspaceError('Request too large.',413);
  let b;try{b=JSON.parse(raw);}catch{throw new WorkspaceError('Invalid JSON.');}keys(b,['candidate']);
  const c=candidates.find(c=>c.key===b.candidate);if(!c)throw new WorkspaceError('Unknown reviewed candidate.',404);
  return res.status(200).json({record:await db.stageImport(c,actor)});
 }catch(e){const status=e instanceof WorkspaceError?e.status:503;if(status===429)res.setHeader('Retry-After','60');res.status(status).json({error:e instanceof WorkspaceError?e.message:'Import storage unavailable. Retry safely; existing drafts will not be overwritten.'});}
};}
