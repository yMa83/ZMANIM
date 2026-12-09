/** Adar without a qualifier follows Adar II in leap years, as in the workbook.
 * In ordinary years both explicitly labelled Adars are shown in the sole Adar.
 */
export function hilloulotForDate(entries, date) {
  const month = date.getMonth();
  const months = month === 12 && !date.isLeapYear() ? [12, 13] : [month];
  return entries.filter(entry => months.includes(entry.month) && entry.day === date.getDate());
}
