import test from 'node:test';
import assert from 'node:assert/strict';
import { HDate } from '@hebcal/core';
import { hilloulotForDate } from '../src/hilloulot.js';
import entries from '../src/hilloulot-added.json' with { type: 'json' };

test('the supplied list spans the full year and preserves entries and inferred dates', () => {
 assert.equal(entries.length, 1678);
 assert.deepEqual([...new Set(entries.map(e => e.month))].sort((a,b)=>a-b), Array.from({length:13},(_,i)=>i+1));
 assert.ok(entries.some(e=>e.month===7 && e.day===1 && e.name.includes('שרה אמנו')));
 assert.ok(entries.some(e=>e.month===6 && e.day===29 && e.name.includes('מנשה קליין')));
 assert.equal(entries.filter(e=>e.inferred).length,2);
 assert.ok(entries.every(e=>e.day>=1 && e.day<=30 && e.name));
});
test('Adar I, Adar II and ordinary Adar match the documented policy', () => {
 const records=[{month:12,day:10},{month:13,day:10}];
 assert.deepEqual(hilloulotForDate(records,new HDate(10,12,5784)),[records[0]]);
 assert.deepEqual(hilloulotForDate(records,new HDate(10,13,5784)),[records[1]]);
 assert.deepEqual(hilloulotForDate(records,new HDate(10,12,5785)),records);
});
