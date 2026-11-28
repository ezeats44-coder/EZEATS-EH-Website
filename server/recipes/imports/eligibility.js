import {createHash} from 'node:crypto';
import {publicRecipe,requireComplete} from '../workspace/input.js';
import {matchesRestrictions} from '../model.js';
// Read-only readiness assessment, never an enrollment or ranking path.
export function assessPickerEligibility(record,version){
 const revision=record.revisions.find(r=>r.version===version);
 if(!revision)throw new Error('Revision unavailable');
 const doc=revision.document,c=doc.content,r=publicRecipe(doc),checks=[];
 const add=(key,pass,detail)=>checks.push({key,pass,detail});
 let complete=true;try{requireComplete(c);}catch{complete=false;}
 add('complete',complete,'Servings, quantified ingredients, directions, timing and rights must be complete.');
 add('published',!record.removed_at&&record.published_version===version,'Only the currently published immutable revision may be considered.');
 add('time',Number.isFinite(c.totalMinutes)&&c.totalMinutes<=60,'The current picker supports at most 60 minutes; this remains an estimate, not kitchen testing.');
 add('cost',Number.isFinite(c.estimatedCost)&&c.estimatedCost>0&&c.currency==='USD','A documented USD per-serving estimate is required. Unknown cost cannot satisfy any budget.');
 add('recommendationReview',false,'Heat, mood, familiarity, ingredient matching and meal classification need a separate Owner eligibility review tied to this revision. Saved defaults are not approval.');
 add('pickerIntegration',false,'The picker and saved-history validation currently support only the 100 file-based IDs. Namespaced imported IDs require tested integration.');
 add('productionApproval',false,'Production picker enrollment requires separate explicit approval. This report cannot enable it.');
 const scenarios=[];
 for(const heat of [0,1,2])scenarios.push({label:`Heat ceiling ${heat}`,matches:Number.isInteger(c.heat)&&c.heat<=heat,scope:'Saved heat value only; still requires Owner metadata approval.'});
 for(const time of [15,30,60])for(const budget of [5,10,20])scenarios.push({label:`${time} minutes / up to USD ${budget}`,matches:Number.isFinite(c.totalMinutes)&&c.totalMinutes>0&&c.totalMinutes<=time&&Number.isFinite(c.estimatedCost)&&c.estimatedCost>0&&c.currency==='USD'&&c.estimatedCost<=budget,scope:'Time and budget only; not an eligibility grant.'});
 for(const [label,restrictions] of [['No dietary exclusions',{}],['Vegetarian',{diets:['vegetarian']}],['Vegan',{diets:['vegan']}],['Gluten-free',{diets:['gluten-free']}],['Dairy-free',{diets:['dairy-free']}],['Milk allergy',{allergens:['Milk']}],['Avoid onion',{exclude:['onion']}],['Avoid an unlisted ingredient',{exclude:['mushroom']}]] )scenarios.push({label,matches:matchesRestrictions(r,restrictions),scope:'Existing conservative catalog restriction check only.'});
 return {id:r.id,title:r.title,version,preview:true,eligible:false,productionPickerEnabled:false,contentDigest:createHash('sha256').update(JSON.stringify(r)).digest('hex'),checks,scenarios,summary:'Read-only readiness checks. No recipe, preference, history, publication or picker state has changed.',safety:'Unknown suitability never means allergen-safe. Restricted requests fail closed; no exclusions are relaxed.'};
}
