export const mealReactions = Object.freeze({love:'Love it',okay:'It’s okay',pass:'Not for me'});
export const maxMealFeedback = 40;

export function recordMealFeedback(previous,body,catalog) {
 if(!body||Object.keys(body).length!==2||typeof body.mealId!=='string'||!Object.hasOwn(mealReactions,body.reaction)||!catalog.some(meal=>meal.id===body.mealId))throw new Error('Invalid meal feedback.');
 return [{mealId:body.mealId,reaction:body.reaction},...(Array.isArray(previous)?previous:[]).filter(e=>e?.mealId!==body.mealId)].slice(0,maxMealFeedback);
}

export function rankWithFeedback(candidates,feedback=[],catalog=candidates) {
 if(!feedback.length)return candidates;
 const byId=new Map(feedback.map(e=>[e.mealId,e.reaction]));
 const lovedCuisines=new Set(catalog.filter(m=>!m.unverifiedImport&&byId.get(m.id)==='love').map(m=>m.cuisine));
 return candidates.map(m=>{
  const reaction=byId.get(m.id);
  const score=reaction==='pass'?-5:reaction==='love'?3:reaction==='okay'?0:!m.unverifiedImport&&lovedCuisines.has(m.cuisine)?1:0;
  return {...m,feedbackScore:(m.personalScore??m.score??0)+score};
 }).sort((a,b)=>b.feedbackScore-a.feedbackScore);
}

export function mealFeedbackMarkup(reaction='') {
 return `<div class="meal-feedback" role="group" aria-label="How does this look?"><span>How does this look?</span>${Object.entries(mealReactions).map(([key,label])=>`<button type="button" data-meal-feedback="${key}" aria-pressed="${reaction===key}">${key==='love'?'<svg class="meal-feedback-heart" aria-hidden="true" width="13" height="13" viewBox="0 0 24 24"><path d="M12 20s-8-4.5-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.5-8 10-8 10Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>':''}${label}</button>`).join('')}</div><p class="meal-feedback-status" role="status"></p>`;
}
