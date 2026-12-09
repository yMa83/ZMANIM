import test from 'node:test';
import assert from 'node:assert/strict';
import { HDate } from '@hebcal/core';
import { isHolyDay, holyDayNightfall, continuesNextDay } from '../src/holy-days.js';
const date = (day, month, year=5785) => new HDate(day,month,year).greg();
const z = {tzeit: deg => new Date(deg * 1000)};
test('show the 8.5 degree time only on Shabbat and Yom Tov, not ordinary days or Chol Hamoed',()=>{
 assert.equal(isHolyDay(new Date(2026,11,5,12)), true); // Saturday
 assert.equal(isHolyDay(new Date(2026,11,1,12)), false); // Tuesday
 assert.equal(isHolyDay(date(10,7)), true); // Yom Kippur
 assert.equal(isHolyDay(date(18,7)), false); // Chol Hamoed (weekday)
 assert.ok(Number.isNaN(holyDayNightfall(z,new Date(2026,11,1,12)).getTime()));
 assert.equal(holyDayNightfall(z,date(10,7)).getTime(),8500);
});
test('diaspora and Israel differ and consecutive holy days are transitions',()=>{
 const secondPesach = date(16,1);
 assert.equal(isHolyDay(secondPesach,false),true);
 assert.equal(isHolyDay(secondPesach,true),false);
 assert.equal(continuesNextDay(date(1,7),false),true);
 assert.equal(continuesNextDay(date(2,7,5786),false),false);
});
