import { HDate } from '@hebcal/core';

// Hebrew months are listed chronologically, from Tishrei through Elul.
export function hebrewMonths(year) {
  const first = new HDate(1, 7, year);
  const count = first.isLeapYear() ? 13 : 12;
  return Array.from({length:count},(_,i)=>first.add(i,'month'));
}
export function firstHebrewMonth(date) {
  const h = new HDate(date);
  return new HDate(1,h.getMonth(),h.getFullYear());
}
export function hebrewMonthDates(month) {
  const first = new HDate(1,month.getMonth(),month.getFullYear());
  return Array.from({length:first.daysInMonth()},(_,i)=>first.add(i,'day').greg());
}
export function hebrewMonthInYear(month, year) {
  const available=hebrewMonths(year);
  // Adar II is unavailable in an ordinary year; select its sole Adar.
  return available.find(h=>h.getMonth()===month) || available.find(h=>h.getMonth()===12);
}
export function hebrewMonthName(month, language) {
  return month.render(language === 'he' ? 'he' : 'fr',false).replace(/^1[.\s]+/,'');
}
// Step by days at the month boundaries. HDate.add(-1, 'month') can
// preserve an overflowed day rather than landing on the preceding month.
export function stepHebrewMonth(month, direction) {
  const first = new HDate(1,month.getMonth(),month.getFullYear());
  const boundary = first.add(direction < 0 ? -1 : first.daysInMonth(),'day');
  return new HDate(1,boundary.getMonth(),boundary.getFullYear());
}
