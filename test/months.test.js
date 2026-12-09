import test from 'node:test';
import assert from 'node:assert/strict';
import {HDate} from '@hebcal/core';
import {hebrewMonths, firstHebrewMonth, hebrewMonthDates, hebrewMonthInYear, stepHebrewMonth} from '../src/months.js';
const ymd = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');

test('Hebrew month spans civil month boundaries with every day exactly once',()=>{
 const kislev=new HDate(1,9,5787), days=hebrewMonthDates(kislev);
 assert.equal(days.length,30); assert.equal(ymd(days[0]),'2026-11-11'); assert.equal(ymd(days.at(-1)),'2026-12-10');
 assert.ok(days.every((d,i)=>{let h=new HDate(d);return h.getFullYear()===5787 && h.getMonth()===9 && h.getDate()===i+1}));
});
test('ordinary and leap years include the proper Adar months',()=>{
 assert.deepEqual(hebrewMonths(5784).map(h=>h.getMonth()),[7,8,9,10,11,12,13,1,2,3,4,5,6]);
 assert.deepEqual(hebrewMonths(5785).map(h=>h.getMonth()),[7,8,9,10,11,12,1,2,3,4,5,6]);
 assert.equal(hebrewMonthInYear(13,5785).getMonth(),12);
});
test('previous and next navigate month and year boundaries correctly',()=>{
 const tishrei=new HDate(1,7,5785), previous=stepHebrewMonth(tishrei,-1);
 assert.equal(previous.getMonth(),6); assert.equal(previous.getFullYear(),5784); assert.equal(previous.getDate(),1);
 assert.equal(stepHebrewMonth(previous,1).toString(),tishrei.toString());
 const nisan=new HDate(1,1,5784); assert.equal(stepHebrewMonth(nisan,-1).getMonth(),13);
 assert.equal(stepHebrewMonth(new HDate(1,12,5784),1).getMonth(),13);
});
test('civil selection finds its Hebrew month and dates stay correct across DST',()=>{
 const month=firstHebrewMonth(new Date(2024,2,15,12));assert.equal(month.getMonth(),13);
 const dates=hebrewMonthDates(month);assert.equal(ymd(dates[0]),'2024-03-11');assert.equal(ymd(dates.at(-1)),'2024-04-08');
});
