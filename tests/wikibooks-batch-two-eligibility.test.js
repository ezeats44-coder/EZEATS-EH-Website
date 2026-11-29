import test from 'node:test';
import assert from 'node:assert/strict';
import {batchTwoCandidates} from '../server/recipes/imports/batch-two.js';
import {normalizeContent} from '../server/recipes/workspace/input.js';
import {assessPickerEligibility} from '../server/recipes/imports/eligibility.js';
import {tarbesCandidate} from '../server/recipes/imports/tarbes.js';
import {pachadiCandidate} from '../server/recipes/imports/pachadi.js';
import {asparagusCandidate} from '../server/recipes/imports/asparagus.js';
import {oatmealMuffinsCandidate} from '../server/recipes/imports/oatmeal-muffins.js';
import {agnolottiSoupCandidate} from '../server/recipes/imports/agnolotti-soup.js';
import {coconutPyramidsCandidate} from '../server/recipes/imports/coconut-pyramids.js';

test('All twelve unapproved batch-two fixtures fail closed for publication and dietary restrictions',()=>{
 assert.equal(batchTwoCandidates.length,12);
 const overTime=[];
 for(const {content,source} of batchTwoCandidates){
  const document=normalizeContent(content,{userId:'local-fixture'},'2026-11-28T00:00:00Z',source);
  const record={id:content.id,published_version:null,revisions:[{version:1,document}]};
  const result=assessPickerEligibility(record,1);
  assert.equal(result.eligible,false,content.title);
  for(const key of ['published','cost','recommendationReview','productionApproval'])
   assert.equal(result.checks.find(c=>c.key===key).pass,false,`${content.title}: ${key}`);
  for(const scenario of result.scenarios.filter(s=>s.label.includes('USD')||['Vegan','Milk allergy','Avoid onion','Avoid an unlisted ingredient'].includes(s.label)))
   assert.equal(scenario.matches,false,`${content.title}: ${scenario.label}`);
  if(!result.checks.find(c=>c.key==='time').pass)overTime.push(content.title);
 }
 assert.deepEqual(overTime,['Koshari','Borscht','Arroz con Leche','Chinese Rice Porridge']);
});

test('Replacement fixtures remain private and restricted choices fail closed',()=>{
 for(const {content,source} of [tarbesCandidate,pachadiCandidate,asparagusCandidate,oatmealMuffinsCandidate,agnolottiSoupCandidate,coconutPyramidsCandidate]){
  const document=normalizeContent(content,{userId:'local-fixture'},'2026-11-28T00:00:00Z',source);
  const result=assessPickerEligibility({id:content.id,published_version:null,revisions:[{version:1,document}]},1);
  assert.equal(result.eligible,false,content.title);
  for(const key of ['complete','published','recommendationReview','productionApproval'])
   assert.equal(result.checks.find(c=>c.key===key).pass,false,`${content.title}: ${key}`);
  for(const label of ['Vegetarian','Vegan','Gluten-free','Dairy-free','Milk allergy','Avoid onion','Avoid an unlisted ingredient'])
   assert.equal(result.scenarios.find(s=>s.label===label).matches,false,`${content.title}: ${label}`);
 }
});
