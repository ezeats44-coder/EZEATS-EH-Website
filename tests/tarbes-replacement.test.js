import test from 'node:test';
import assert from 'node:assert/strict';
import {tarbesCandidate as item} from '../server/recipes/imports/tarbes.js';
import {validateImportSource} from '../server/recipes/imports/source.js';
import {normalizeContent} from '../server/recipes/workspace/input.js';
import {assessPickerEligibility} from '../server/recipes/imports/eligibility.js';

test('Tarbes remains a pinned, attributed, unpublished and restricted private candidate',()=>{
 const source=validateImportSource(item.source);
 assert.equal(source.revision,'4630846');
 assert.equal(source.license,'CC BY-SA 4.0');
 assert.equal(item.content.copyrightConfirmed,false);
 assert.deepEqual(item.content.knownAllergens,['Milk','Tree nuts','Mustard']);
 assert.deepEqual(item.content.dietTags,[]);
 const document=normalizeContent(item.content,{userId:'fixture'},'2026-11-28T00:00:00Z',source);
 const result=assessPickerEligibility({id:item.content.id,published_version:null,revisions:[{version:1,document}]},1);
 assert.equal(result.eligible,false);
 assert.equal(result.checks.find(x=>x.key==='published').pass,false);
 assert.equal(result.checks.find(x=>x.key==='productionApproval').pass,false);
});
