import {validateRecipe} from '../model.js';
// Local-only integration boundary. Not registered in the hosted recipe catalog/picker.
export function wikibooksPublishedProvider(store){return {
 namespace:'ezeats-wikibooks',normalize:validateRecipe,
 async getById(id){return /^ezeats-wikibooks:[a-z0-9-]{1,80}$/.test(id)?store.published(id):null;},
 async search({q='',limit=20}={}){return (await store.publishedSearch({q,limit,origin:'licensed-provider'})).filter(r=>r.id.startsWith('ezeats-wikibooks:'));}
};}
