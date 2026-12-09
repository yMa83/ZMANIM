// Definitions for the workbook's alternate opinions. Times are instants; the
// midpoint is based on the same altitude-aware sunrise/sunset as the day.
const shift = (date, minutes) => new Date(date.getTime() + minutes * 60000);
const midpoint = z => (z.sunrise().getTime() + z.sunset().getTime()) / 2;
export const dawnPosen = z => z.timeAtAngle(16.1, true);
export const dawnMazouz = z => shift(z.sunrise(), -72);
export const talitMazouz = z => shift(dawnMazouz(z), 6);
export const reflectedNight = (z, dawn) => new Date(2 * midpoint(z) - dawn.getTime());
export const rabbenouTamPosen = z => reflectedNight(z, dawnPosen(z));
export const rabbenouTamMazouz = z => reflectedNight(z, dawnMazouz(z));
export const shemaWithReflectedNight = (z, dawn) => new Date(dawn.getTime() + (reflectedNight(z, dawn).getTime() - dawn.getTime()) / 4);
// The workbook's Ich Macliah sheet uses a solar zenith of 90.3°, without
// applying its altitude input to this angle.
export const netsIchMatsliah = z => z.timeAtAngle(0.3, true);
// Midnight of the night beginning on the selected civil date: midpoint from
// that evening's sunset to the next morning's sunrise (actual instants).
export function hatsotHalayla(evening, morning) {
  const start = evening.sunset().getTime(), end = morning.sunrise().getTime();
  return new Date(Number.isFinite(start) && Number.isFinite(end) && end > start ? start + (end - start) / 2 : NaN);
}

// Before today's sunrise, the relevant night began yesterday. Otherwise the
// selected date refers to its coming evening; historical/future dates remain stable.
export function usePreviousNight(isToday, now, todaySunrise) {
  return isToday && Number.isFinite(now) && Number.isFinite(todaySunrise) && now < todaySunrise;
}
