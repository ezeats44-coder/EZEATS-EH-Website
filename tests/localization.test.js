import test from 'node:test';
import assert from 'node:assert/strict';
import {getLanguage,setLanguage,normalizeLanguage} from '../dist/language.js';
import {translate} from '../dist/translations.js';
import {applyProfile} from '../dist/profile-matching.js';
import {meals,rankMeals} from '../dist/meals.js';
import {validateProfile} from '../dist/profile-schema.js';
import fr from '../dist/clerk-locales/fr.js';
import es from '../dist/clerk-locales/es.js';
test('language storage is separate, optional and validated',()=>{
 const values=new Map(),store={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 assert.equal(getLanguage(store),'en');assert.equal(setLanguage('fr',store),'fr');assert.equal(getLanguage(store),'fr');
 assert.equal(setLanguage('x-invalid',store),'en');assert.equal(normalizeLanguage('__proto__'),'en');
 assert.equal(getLanguage({getItem(){throw Error('blocked')}}),'en');assert.equal(setLanguage('es',{setItem(){throw Error('blocked')}}),'es');
});
test('built-in food and allergy labels translate, but canonical values stay intact',()=>{
 const profile=validateProfile({foodDislikes:['Onions'],allergies:['Eggs'],avoid:'onion'});
 const candidates=rankMeals({},()=>.42,meals),baseline=applyProfile(candidates,profile).map(m=>m.id);
 for(const locale of ['fr','es','en']){
  assert.equal(translate('Onions',locale),{en:'Onions',fr:'Oignons',es:'Cebollas'}[locale]);
  assert.equal(translate('Eggs',locale),{en:'Eggs',fr:'Œufs',es:'Huevos'}[locale]);
  assert.deepEqual(applyProfile(candidates,profile).map(m=>m.id),baseline);
 }
 assert.throws(()=>validateProfile({foodDislikes:['Oignons']}));
 assert.throws(()=>validateProfile({allergies:['Œufs']}));
 assert.deepEqual(applyProfile(candidates,{otherAllergies:'œufs'}),[]);
 assert.deepEqual(applyProfile(candidates,{allergies:['Mustard']}),[]);
});
test('dynamic slider and cost labels preserve selected numbers and USD',()=>{
 assert.equal(translate('About 30 min','fr'),'Environ 30 min');
 assert.equal(translate('About 30 minutes','es'),'Unos 30 minutos');
 assert.equal(translate('Up to $10. USD, at home','es'),'Hasta $10. USD, en casa');
 assert.equal(translate('About $10 USD per serving','fr'),'Environ 10 $ US par portion');
 assert.equal(translate('How much heat sounds good? Hot. Spicy is welcome','es'),'¿Cuánto picante te apetece? Muy picante. Me gusta el picante');
 assert.equal(translate('unknown content','fr'),'unknown content');
});
test('local Clerk component packs load as static modules',()=>{assert.equal(fr.locale,'fr-FR');assert.equal(es.locale,'es-MX');assert.ok(fr.signIn&&es.signUp);});
