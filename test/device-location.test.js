import test from 'node:test';
import assert from 'node:assert/strict';
import {getDevicePosition} from '../src/device-location.js';

test('web geolocation uses browser and preserves coordinates',async()=>{
 const browser={getCurrentPosition:(ok,_fail,options)=>{assert.equal(options.enableHighAccuracy,false);ok({coords:{latitude:48,longitude:2}})}};
 assert.equal((await getDevicePosition({native:false,browser})).coords.latitude,48);
});
test('native requests approximate location on demand and reads coordinates',async()=>{
 const calls=[];const plugin={checkPermissions:async()=>({coarseLocation:'prompt',location:'prompt'}),requestPermissions:async p=>{calls.push(p);return {coarseLocation:'granted'}},getCurrentPosition:async ()=>({coords:{latitude:1,longitude:2}})};
 assert.equal((await getDevicePosition({native:true,plugin})).coords.longitude,2);
 assert.deepEqual(calls,[{permissions:['coarseLocation']}]);
});
test('native denial does not try to read position',async()=>{
 const plugin={checkPermissions:async()=>({coarseLocation:'denied',location:'denied'}),requestPermissions:async()=>({coarseLocation:'denied',location:'denied'}),getCurrentPosition:()=>assert.fail('must not read')};
 await assert.rejects(getDevicePosition({native:true,plugin}),{code:1});
});
test('missing browser geolocation returns a controlled error',async()=>{
 await assert.rejects(getDevicePosition({native:false,browser:null}),{code:2});
});
