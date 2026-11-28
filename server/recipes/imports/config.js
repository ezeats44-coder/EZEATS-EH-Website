import {batchOnePicker} from '../../../dist/wikibooks-batch-one.js';
// Private staging only. Environment-scoped opt-in; publication is separately blocked.
export const hostedImportsEnabled=(env=process.env)=>env.VERCEL==='1'&&['preview','production'].includes(env.VERCEL_ENV)&&env.WIKIBOOKS_IMPORTS_ENABLED==='true';
export const importsRuntimeAllowed=(env=process.env)=>!env.VERCEL||hostedImportsEnabled(env);

// Read/render verification only. Never enables publication, including in Preview.
export const catalogPreviewEnabled=(env=process.env)=>env.VERCEL==='1'&&env.VERCEL_ENV==='preview'&&env.WIKIBOOKS_CATALOG_PREVIEW==='true';

// Exact-revision approval; Production is unconditionally excluded.
export const previewPublicationAllowed=(id,version,env=process.env,digest=null)=>catalogPreviewEnabled(env)&&hostedImportsEnabled(env)&&Number.isSafeInteger(version)&&version>0&&/^ezeats-wikibooks:[a-z0-9-]{1,80}$/.test(id)&&(env.WIKIBOOKS_PREVIEW_PUBLICATION===`${id}@${version}`||batchOneAllowed(id,version,digest,'PUBLICATION',env));

// Production requires a separately approved immutable revision and public-content digest.
export const productionCatalogEnabled=(env=process.env)=>env.VERCEL==='1'&&env.VERCEL_ENV==='production'&&env.WIKIBOOKS_CATALOG_PRODUCTION==='true';
export const hostedCatalogEnabled=(env=process.env)=>catalogPreviewEnabled(env)||productionCatalogEnabled(env);
export const productionPublicationAllowed=(id,version,digest,env=process.env)=>productionCatalogEnabled(env)&&hostedImportsEnabled(env)&&Number.isSafeInteger(version)&&version>0&&/^ezeats-wikibooks:[a-z0-9-]{1,80}$/.test(id)&&/^[a-f0-9]{64}$/.test(digest)&&(env.WIKIBOOKS_PRODUCTION_PUBLICATION===`${id}@${version}:${digest}`||batchOneAllowed(id,version,digest,'PUBLICATION',env));

// Bounded exact-content approvals. Unknown, duplicate or malformed entries fail closed.
export function batchOneAllowed(id,version,digest,operation,env=process.env){
 if(!['PUBLICATION','PICKER'].includes(operation)||!hostedCatalogEnabled(env))return false;
 const value=env[`WIKIBOOKS_BATCH_ONE_${operation}`];
 if(typeof value!=='string'||value.length>1500)return false;
 const tokens=value.split(',');
 if(!tokens.length||tokens.length>batchOnePicker.length||new Set(tokens).size!==tokens.length||tokens.some(t=>!batchOnePicker.some(p=>t===`${p.id}@${p.version}:${p.digest}`)))return false;
 return tokens.includes(`${id}@${version}:${digest}`)&&batchOnePicker.some(p=>p.id===id&&p.version===version&&p.digest===digest);
}
