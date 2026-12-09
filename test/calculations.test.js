import test from 'node:test';
import assert from 'node:assert/strict';
import { Location, Zmanim } from '@hebcal/core';
import { dawnPosen, dawnMazouz, talitMazouz, rabbenouTamPosen, rabbenouTamMazouz, shemaWithReflectedNight, netsIchMatsliah } from '../src/calculations.js';
const paris = new Location(48.888, 2.375022, false, 'Europe/Paris');
const date = new Date(2026, 11, 1, 12);
const z = new Zmanim(paris, date, true);
const close = (actual, expected, tolerance = 1000) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} != ${expected}`);
const localTime = d => new Intl.DateTimeFormat('fr-FR', {timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'}).format(d);

test('Rav Posen: night reflects 16.1° dawn around the sunrise/sunset midpoint', () => {
  close(rabbenouTamPosen(z).getTime(), z.sunrise().getTime() + z.sunset().getTime() - dawnPosen(z).getTime());
  assert.equal(localTime(rabbenouTamPosen(z)), '18:38'); // Excel, Paris, 1 December 2026
  assert.notEqual(localTime(rabbenouTamPosen(z)), localTime(z.tzeit(19.8)));
});
test('Rav Mazouz: fixed 72 minutes, talith after 6, and symmetric night and Shema', () => {
  close(z.sunrise() - dawnMazouz(z), 72*60000);
  close(talitMazouz(z) - dawnMazouz(z), 6*60000);
  close(rabbenouTamMazouz(z) - z.sunset(), 72*60000);
  close(shemaWithReflectedNight(z, dawnMazouz(z)) - dawnMazouz(z), (rabbenouTamMazouz(z) - dawnMazouz(z))/4);
  assert.equal(localTime(dawnMazouz(z)), '07:10');
  assert.equal(localTime(talitMazouz(z)), '07:16');
});
test('Ich Matsliah uses 0.3 degrees, matching Excel within a minute', () => {
  close(netsIchMatsliah(z).getTime(), z.timeAtAngle(0.3,true).getTime());
  assert.equal(localTime(netsIchMatsliah(z)), '08:26');
});
test('unavailable polar events remain invalid instead of fabricated', () => {
  const polar = new Zmanim(new Location(89, 2, false, 'Europe/Paris'),new Date(2026,5,21,12),true);
  assert.ok(Number.isNaN(rabbenouTamPosen(polar).getTime()));
  assert.ok(Number.isNaN(dawnMazouz(polar).getTime()));
});

test('hatsot halayla is halfway between evening sunset and next sunrise, including DST', async () => {
 const {hatsotHalayla} = await import('../src/calculations.js');
 const sunset=new Date('2026-03-28T18:15:00Z'), sunrise=new Date('2026-03-29T05:35:00Z');
 const evening={sunset:()=>sunset}, morning={sunrise:()=>sunrise};
 assert.equal(hatsotHalayla(evening,morning).toISOString(),'2026-03-28T23:55:00.000Z');
 assert.ok(Number.isNaN(hatsotHalayla({sunset:()=>new Date(NaN)},morning).getTime()));
 assert.ok(Number.isNaN(hatsotHalayla(evening,{sunrise:()=>sunset}).getTime()));
});

test('before sunrise today, the ongoing night is the previous evening', async () => {
 const {usePreviousNight} = await import('../src/calculations.js');
 assert.equal(usePreviousNight(true, 100, 200), true);
 assert.equal(usePreviousNight(true, 200, 200), false);
 assert.equal(usePreviousNight(false, 100, 200), false);
 assert.equal(usePreviousNight(true, 100, NaN), false);
});
