import {meals} from './meals.js';
export async function loadPickerCatalog(fetcher=fetch){
 try{
  const config=await fetcher('/api/config',{cache:'no-store',signal:AbortSignal.timeout(3000)});if(!config.ok||(await config.json()).wikibooksPickerPreview!==true)return meals;
  const response=await fetcher('/api/recipes?pickerPreview=1',{cache:'no-store',signal:AbortSignal.timeout(3000)});if(!response.ok)return meals;
  const data=await response.json();if(!Array.isArray(data.meals)||data.meals.length>1)return meals;
  const candidates=data.meals.filter(m=>m.id==='ezeats-wikibooks:red-lentil-soup'&&m.recipeId===m.id&&m.unverifiedImport===true&&m.minutes===60&&m.cost===2&&m.heat===0&&m.diets?.length===0&&m.ingredients?.every(i=>typeof i==='string'&&!/[<>]/.test(i))&&['name','description','cuisine'].every(k=>typeof m[k]==='string'&&!/[<>]/.test(m[k])));
  return [...meals,...candidates];
 }catch{return meals;}
}
export function recipeLink(item){return '/recipe/?id='+encodeURIComponent(item.recipeId||'ezeats:'+item.id);}
