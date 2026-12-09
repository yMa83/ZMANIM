import test from 'node:test';
import assert from 'node:assert/strict';
import {printGroups, printGroupPages} from '../src/print-layout.js';

test('print groups contain every monthly time exactly once, including additional opinions', () => {
  const indices = printGroups.flatMap(group => group.cols.map(([index]) => index));
  assert.deepEqual([...indices].sort((a,b)=>a-b),Array.from({length:30},(_,i)=>i));
  assert.equal(printGroups.find(group=>group.fr==='Lever du soleil').cols.some(([i])=>i===26), true);
});
test('two-page layout keeps the groups intact and prints each column once', () => {
  assert.equal(printGroupPages.length,2);
  assert.deepEqual(printGroupPages.flat(), printGroups);
  for(const page of printGroupPages) assert.ok(page.flatMap(group=>group.cols).length > 0);
});

import {allPrintColumnIds, selectPrintGroups, splitPrintGroups, readPrintColumns} from '../src/print-layout.js';
test('column selection retains order and drops empty groups',()=>{
 const groups=selectPrintGroups([26,1,21]);
 assert.deepEqual(groups.flatMap(g=>g.cols.map(([id])=>id)),[1,26,21]);
 assert.deepEqual(groups.map(g=>g.fr),['Lever du jour (aube)','Lever du soleil','Nuit Rabbénou Tam']);
});
test('selected groups split without losing or duplicating columns',()=>{
 const selected=selectPrintGroups([1,2,3,5,8,15,21,26]);const pages=splitPrintGroups(selected);
 assert.equal(pages.length,2);assert.deepEqual(pages.flat(),selected);
 assert.equal(splitPrintGroups(selectPrintGroups([5,26])).length,1);
});
test('saved column selection handles invalid data and always keeps at least one',()=>{
 assert.deepEqual(readPrintColumns('[5,26,200]'),[5,26]);
 assert.deepEqual(readPrintColumns('[]'),allPrintColumnIds);
 assert.deepEqual(readPrintColumns('not json'),allPrintColumnIds);
});

import {importantPrintColumnIds} from '../src/print-layout.js';
test('important times remain identified when selecting and splitting print columns',()=>{
 const groups=selectPrintGroups([5,8,10,12,15,19,21,26,27]);
 const columns=splitPrintGroups(groups).flat().flatMap(g=>g.cols.map(([id])=>id));
 assert.deepEqual(columns.filter(id=>importantPrintColumnIds.has(id)),[5,26,8,10,27,15,19,21]);
 assert.equal(importantPrintColumnIds.has(12),false);
 assert.ok([...importantPrintColumnIds].every(id=>allPrintColumnIds.includes(id)));
});
