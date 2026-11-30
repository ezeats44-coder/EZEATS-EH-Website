import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {priceEstimate} from '../dist/price-display.js';

test('Price labels retain amount, currency and actual basis; absent values stay absent',()=>{
 assert.equal(priceEstimate({amount:4,currency:'USD',basis:'per-serving'}),'About $4 USD per serving');
 assert.equal(priceEstimate({amount:3.5,currency:'CAD',basis:'per-serving estimate'}),'About $3.5 CAD per serving');
 assert.equal(priceEstimate({amount:12,currency:'USD',basis:'total'}),'About $12 USD total');
 assert.equal(priceEstimate({amount:9,currency:'EUR',basis:'per recipe'}),'About 9 EUR per recipe');
 assert.equal(priceEstimate(null),null);assert.equal(priceEstimate({amount:null,currency:'USD'}),null);
});
test('Shared picker rendering shows the same estimate after acceptance and preserves warnings',async()=>{
 const app=await readFile('dist/app.js','utf8');
 assert.match(app,/priceEstimate\(\{amount:item\.cost,currency:'USD',basis:'per-serving'\}\)/);
 assert.match(app,/Dietary and allergy suitability is unverified/);assert.match(app,/Prices vary by store and location/);
 assert.match(app,/state\.accepted \? '✓ DECISION MADE'/);
});
