import test from 'node:test';
import assert from 'node:assert/strict';
import {countdown, countdownText} from '../src/countdown.js';

test('counts down, reaches zero and counts elapsed time',()=>{
 assert.deepEqual(countdown(10000, 1),{passed:false,days:0,clock:'00:00:10'});
 assert.deepEqual(countdown(10000, 10000),{passed:true,days:0,clock:'00:00:00'});
 assert.deepEqual(countdown(10000, 11600),{passed:true,days:0,clock:'00:00:01'});
});
test('supports days, both languages and invalid instants',()=>{
 assert.equal(countdownText(90061000,0,'fr'),'Dans 1 j 01:01:01');
 assert.equal(countdownText(0,90061000,'fr'),'Écoulé depuis 1 j 01:01:01');
 assert.match(countdownText(1000,0,'he'),/נותרו/);
 assert.match(countdownText(0,1000,'he'),/חלף/);
 assert.equal(countdown(NaN,0),null);
});
