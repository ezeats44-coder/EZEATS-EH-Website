import {batchOnePicker} from './wikibooks-batch-one.js';
import {meals} from './meals.js';
export async function loadPickerCatalog(fetcher=fetch){
 try{
  const config=await fetcher('/api/config',{cache:'no-store',signal:AbortSignal.timeout(3000)});if(!config.ok||(await config.json()).wikibooksPickerEnabled!==true)return meals;
  const response=await fetcher('/api/recipes?picker=1',{cache:'no-store',signal:AbortSignal.timeout(3000)});if(!response.ok)return meals;
  const data=await response.json();if(!Array.isArray(data.meals)||data.meals.length>2+batchOnePicker.length||new Set(data.meals.map(m=>m.id)).size!==data.meals.length)return meals;
  const candidates=data.meals.filter(m=>((batchOnePicker.some(p=>m.id===p.id&&m.minutes===p.minutes&&m.cost===p.cost&&m.heat===p.heat&&m.adventure===p.adventure&&m.proposalVersion===p.version&&JSON.stringify(m.knownAllergens)===JSON.stringify(p.knownAllergens)))||(m.id==='ezeats-wikibooks:red-lentil-soup'&&m.minutes===60&&m.cost===2&&m.heat===0)||(m.id==='ezeats-wikibooks:tabbouleh-ii'&&m.minutes===45&&m.cost===3&&m.heat===1&&m.proposalVersion===4&&m.knownAllergens?.includes('Wheat')))&&m.recipeId===m.id&&m.unverifiedImport===true&&m.diets?.length===0&&m.ingredients?.every(i=>typeof i==='string'&&!/[<>]/.test(i))&&['name','description','cuisine'].every(k=>typeof m[k]==='string'&&!/[<>]/.test(m[k])));
  return [...meals,...candidates];
 }catch{return meals;}
}
export function recipeLink(item){return '/recipe/?id='+encodeURIComponent(item.recipeId||'ezeats:'+item.id);}
