import test from 'node:test';
import assert from 'node:assert/strict';
import {screenAndPublish} from '../../../functions/moderate-photo/core.mjs';
const bytes = new Uint8Array([255,216,255,217]);
const names=['sexual','violence','violence/graphic','self-harm','self-harm/intent','self-harm/instructions'];
function response(flagged=false){return {results:[{flagged,categories:Object.fromEntries(names.map(n=>[n,flagged])),category_scores:Object.fromEntries(names.map(n=>[n,flagged?0.99:0.01])),category_applied_input_types:Object.fromEntries(names.map(n=>[n,['image']]))}]};}
test('approved fixture publishes exact submitted bytes',async()=>{let count=0;const result=await screenAndPublish(bytes,{scan:async b=>{assert.equal(b,bytes);return response();},publish:async b=>{assert.equal(b,bytes);count++;return {status:'approved'};}});assert.equal(count,1);assert.equal(result.status,'approved');});
for(const [name,scan,code] of [['rejection',async()=>response(true),'photo_rejected'],['malformed response',async()=>({}),'screening_unavailable'],['provider outage',async()=>{throw new Error('fixture outage');},'fixture outage']])test(name+' never publishes',async()=>{let count=0;await assert.rejects(screenAndPublish(bytes,{scan,publish:async()=>{count++;}}),e=>e.message===code);assert.equal(count,0);});
