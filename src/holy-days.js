import { HDate, isYomTov } from '@hebcal/core';

// Date represents the daytime civil date. The application currently uses the
// Diaspora calendar for all locations; a festival transition is not its end.
export function isHolyDay(date, israel = false) {
  const hd = new HDate(date);
  return hd.getDay() === 6 || isYomTov(hd, israel);
}
export function holyDayNightfall(zmanim, date, israel = false) {
  return isHolyDay(date, israel) ? zmanim.tzeit(8.5) : new Date(NaN);
}
export function continuesNextDay(date, israel = false) {
  const hd = new HDate(date).next();
  return hd.getDay() === 6 || isYomTov(hd, israel);
}
