import test from 'node:test';
import assert from 'node:assert/strict';
import {mealFeedbackMarkup,rankWithFeedback,recordMealFeedback,maxMealFeedback} from '../dist/meal-feedback.js';
const catalog=[{id:'a',cuisine:'Italian',score:5},{id:'b',cuisine:'Italian',score:5},{id:'c',cuisine:'Greek',score:5}];
test('feedback is one current reaction per dish, including neutral',()=>{
 const first=recordMealFeedback([],{mealId:'a',reaction:'love'},catalog);
 assert.deepEqual(recordMealFeedback(first,{mealId:'a',reaction:'okay'},catalog),[{mealId:'a',reaction:'okay'}]);
 for(const body of [{mealId:'x',reaction:'love'},{mealId:'a',reaction:'__proto__'},{mealId:'a',reaction:'pass',actor:'x'},null])assert.throws(()=>recordMealFeedback(first,body,catalog));
 const history=Array.from({length:50},(_,i)=>({mealId:String(i),reaction:'okay'}));
 assert.equal(recordMealFeedback(history,{mealId:'a',reaction:'pass'},catalog).length,maxMealFeedback);
});
test('love boosts the meal and modestly its cuisine; pass lowers only the meal',()=>{
 const ids=rows=>rows.map(m=>m.id);
 assert.deepEqual(ids(rankWithFeedback(catalog,[{mealId:'b',reaction:'love'}])),['b','a','c']);
 assert.deepEqual(ids(rankWithFeedback(catalog,[{mealId:'a',reaction:'pass'}])),['b','c','a']);
 assert.deepEqual(ids(rankWithFeedback(catalog,[{mealId:'a',reaction:'okay'}])),['a','b','c']);
 assert.deepEqual(ids(rankWithFeedback(catalog.slice(1),[{mealId:'a',reaction:'love'}],catalog)),['b','c']);
 assert.deepEqual(ids(rankWithFeedback(catalog.slice(1),[{mealId:'a',reaction:'pass'}],catalog)),['b','c']);
});
test('button labels are visible and only the current reaction is pressed',()=>{
 for(const key of ['love','okay','pass']){
  const html=mealFeedbackMarkup(key);
  assert.equal(html.match(/aria-pressed="true"/g)?.length,1);
  assert.ok(html.includes('data-meal-feedback="'+key+'" aria-pressed="true"'));
  assert.match(html,/Love it.*It’s okay.*Not for me/);
 }
 assert.equal(mealFeedbackMarkup().includes('aria-pressed="true"'),false);
});

import {createProfileHandler} from '../api/profile.js';
test('authenticated reactions persist separately; restricted meals cannot be rated; reset clears both',async()=>{
 const privateMetadata={ezeatsAgeConfirmation:{minimumAge:13},ezeatsProfile:{allergies:['Milk']},ezeatsMealHistory:[{mealId:'chickpea-bowl'}]};
 const client=()=>({authenticateRequest:async()=>({toAuth:()=>({userId:'fixture'})}),users:{getUser:async()=>({privateMetadata}),updateUserMetadata:async(id,patch)=>{assert.equal(id,'fixture');Object.assign(privateMetadata,patch.privateMetadata);}}});
 const handler=createProfileHandler(client,{guard:(_user,_method,work)=>work()});
 async function req(method,query,body,auth=true){
  const r={setHeader(){},status(n){this.code=n;return this;},json(value){this.body=value;return this;}};
  await handler({method,query,body,headers:auth?{authorization:'Bearer fixture'}:{}},r);
  return r;
 }
 const rated={mealId:'chickpea-bowl',reaction:'love'};
 assert.equal((await req('POST',{feedback:'1'},rated,false)).code,401);
 assert.equal((await req('POST',{feedback:'1'},{mealId:'grilled-cheese',reaction:'love'})).code,400);
 assert.equal((await req('POST',{feedback:'1'},rated)).code,200);
 assert.deepEqual(privateMetadata.ezeatsMealHistory,[{mealId:'chickpea-bowl'}]);
 assert.deepEqual((await req('GET')).body.feedback,[rated]);
 assert.equal((await req('DELETE',{history:'1'})).code,200);
 assert.equal(privateMetadata.ezeatsMealFeedback,null);
 assert.equal(privateMetadata.ezeatsMealHistory,null);
 assert.deepEqual(privateMetadata.ezeatsProfile,{allergies:['Milk']});
});
