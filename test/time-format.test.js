import test from 'node:test';
import assert from 'node:assert/strict';
import {formatTime,isNetsIndex} from '../src/time-format.js';
import {Location,Zmanim} from '@hebcal/core';
import {netsIchMatsliah} from '../src/calculations.js';

test('sunrise displays seconds in the selected location, other times remain minute precision', () => {
  const z = new Zmanim(new Location(48.888,2.375022,false,'Europe/Paris'),new Date(2026,11,1,12),true);
  assert.match(formatTime(z.sunrise(),'Europe/Paris',true),/^08:22:\d{2}$/);
  assert.match(formatTime(netsIchMatsliah(z),'Europe/Paris',true),/^08:26:\d{2}$/);
  assert.equal(formatTime(z.sunrise(),'Europe/Paris'), '08:22');
  assert.equal(isNetsIndex(5),true);
  assert.equal(isNetsIndex(26),true);
  assert.equal(isNetsIndex(15),false);
});
test('time formatting respects timezone and unavailable events', () => {
  const date=new Date('2026-06-01T10:12:34Z');
  assert.equal(formatTime(date,'Europe/Paris',true),'12:12:34');
  assert.equal(formatTime(date,'America/New_York',true),'06:12:34');
  assert.equal(formatTime(new Date(NaN),'Europe/Paris',true),'—');
});
