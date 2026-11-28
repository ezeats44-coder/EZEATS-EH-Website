import {createHash} from 'node:crypto';
import {batchOnePicker} from '../../../dist/wikibooks-batch-one.js';
import {batchOneAllowed,catalogPreviewEnabled,productionCatalogEnabled} from './config.js';
export const pickerPreviewEnabled=(env=process.env)=>catalogPreviewEnabled(env)&&env.WIKIBOOKS_PICKER_PREVIEW==='true';
export const proposal={id:'ezeats-wikibooks:red-lentil-soup',version:3,digest:'8a0ed6fd5eb9e5ed74dd12ac4c687fc7564dbf69ee1c127b57ecfd8ed8fc76dc',cost:2,currency:'USD',heat:0,mood:['comfort'],adventure:0,status:'owner-approved'};
export const tabbouleh={id:'ezeats-wikibooks:tabbouleh-ii',version:4,digest:'1e1bdb31b56e4a801a374a3d9eebaafce87828a56a17d64d0448abedd3137386',cost:3,currency:'USD',heat:1,mood:['fresh'],adventure:1,status:'owner-approved'};
export const tabboulehEnabled=(env=process.env)=>pickerPreviewEnabled(env)||(productionCatalogEnabled(env)&&env.WIKIBOOKS_TABBOULEH_PICKER_PRODUCTION===`${tabbouleh.id}@${tabbouleh.version}:${tabbouleh.digest}`);
export const pickerEnabled=(env=process.env)=>batchOnePicker.some(p=>batchOneAllowed(p.id,p.version,p.digest,'PICKER',env))||tabboulehEnabled(env)||pickerPreviewEnabled(env)||(productionCatalogEnabled(env)&&env.WIKIBOOKS_PICKER_PRODUCTION===`${proposal.id}@${proposal.version}:${proposal.digest}`);
export async function previewPickerMeals(store,env=process.env){
 if(!pickerEnabled(env))return [];
 const candidates=[];
 const soupEnabled=pickerPreviewEnabled(env)||(productionCatalogEnabled(env)&&env.WIKIBOOKS_PICKER_PRODUCTION===`${proposal.id}@${proposal.version}:${proposal.digest}`);
 for(const p of [ ...(soupEnabled?[proposal]:[]), ...(tabboulehEnabled(env)?[tabbouleh]:[]),...batchOnePicker.filter(p=>batchOneAllowed(p.id,p.version,p.digest,'PICKER',env)) ]){
  const r=await store.published(p.id,p.version);
  if(!r||r.id!==p.id||createHash('sha256').update(JSON.stringify(r)).digest('hex')!==p.digest)continue;
  if(batchOnePicker.some(b=>b.id===p.id)){candidates.push({id:r.id,name:r.title,emoji:p.emoji,cuisine:r.cuisine,mood:p.mood,minutes:r.time.totalMinutes,cost:p.cost,heat:p.heat,adventure:p.adventure,diets:[],knownAllergens:r.knownAllergens,description:p.description,ingredients:r.ingredients.map(i=>i.name),unverifiedImport:true,recipeId:r.id,proposalVersion:p.version});continue;}
  const salad=p.id===tabbouleh.id;
  candidates.push({id:r.id,name:r.title,emoji:salad?'🥗':'🥣',cuisine:r.cuisine,mood:p.mood,minutes:r.time.totalMinutes,cost:p.cost,heat:p.heat,adventure:p.adventure,diets:[],knownAllergens:salad?['Wheat']:[],description:salad?'A parsley and bulgur side salad. Estimated USD $3 per side portion; local prices vary. Contains wheat. Dietary and allergy suitability is unverified.':'A comforting red lentil soup. Estimated USD $2 per serving; local prices vary. Dietary and allergy suitability is unverified.',ingredients:r.ingredients.map(i=>i.name),unverifiedImport:true,recipeId:r.id,proposalVersion:p.version});
 }
 return candidates;
}
