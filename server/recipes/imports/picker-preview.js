import {createHash} from 'node:crypto';
import {catalogPreviewEnabled,productionCatalogEnabled} from './config.js';
export const pickerPreviewEnabled=(env=process.env)=>catalogPreviewEnabled(env)&&env.WIKIBOOKS_PICKER_PREVIEW==='true';
export const proposal={id:'ezeats-wikibooks:red-lentil-soup',version:3,digest:'8a0ed6fd5eb9e5ed74dd12ac4c687fc7564dbf69ee1c127b57ecfd8ed8fc76dc',cost:2,currency:'USD',heat:0,mood:['comfort'],adventure:0,status:'owner-approved'};
export const pickerEnabled=(env=process.env)=>pickerPreviewEnabled(env)||(productionCatalogEnabled(env)&&env.WIKIBOOKS_PICKER_PRODUCTION===`${proposal.id}@${proposal.version}:${proposal.digest}`);
export async function previewPickerMeals(store,env=process.env){
 if(!pickerEnabled(env))return [];
 const r=await store.published(proposal.id,proposal.version);
 if(!r||createHash('sha256').update(JSON.stringify(r)).digest('hex')!==proposal.digest)return [];
 return [{id:r.id,name:r.title,emoji:'🥣',cuisine:r.cuisine,mood:proposal.mood,minutes:r.time.totalMinutes,cost:proposal.cost,heat:proposal.heat,adventure:proposal.adventure,diets:[],knownAllergens:[],description:'A comforting red lentil soup. Estimated USD $2 per serving; local prices vary. Dietary and allergy suitability is unverified.',ingredients:r.ingredients.map(i=>i.name),unverifiedImport:true,recipeId:r.id,proposalVersion:proposal.version}];
}
