import {validateRecipe} from '../model.js';
// Published-only boundary; hosted reads require the Preview gate. Never registered in the picker.
export function wikibooksPublishedProvider(store){return {
 namespace:'ezeats-wikibooks',normalize:validateRecipe,
 async getById(id){return /^ezeats-wikibooks:[a-z0-9-]{1,80}$/.test(id)?store.published(id):null;},
 async search({q='',limit=20}={}){return (await store.publishedSearch({q,limit,origin:'licensed-provider'})).filter(r=>r.id.startsWith('ezeats-wikibooks:'));}
};}
