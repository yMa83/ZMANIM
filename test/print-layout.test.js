import test from 'node:test';
import assert from 'node:assert/strict';
import {printGroups, printGroupPages} from '../src/print-layout.js';

test('print groups contain every monthly time exactly once, including additional opinions', () => {
  const indices = printGroups.flatMap(group => group.cols.map(([index]) => index));
  assert.deepEqual([...indices].sort((a,b)=>a-b),Array.from({length:29},(_,i)=>i));
  assert.equal(printGroups.find(group=>group.fr==='Lever du soleil').cols.some(([i])=>i===26), true);
});
test('two-page layout keeps the groups intact and prints each column once', () => {
  assert.equal(printGroupPages.length,2);
  assert.deepEqual(printGroupPages.flat(), printGroups);
  for(const page of printGroupPages) assert.ok(page.flatMap(group=>group.cols).length > 0);
});
