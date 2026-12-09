/** Format an instant in the location's timezone; invalid events are unavailable. */
export function formatTime(value, timeZone, seconds = false) {
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) return '—';
  const options = {timeZone, hour:'2-digit', minute:'2-digit'};
  if (seconds) options.second = '2-digit';
  return new Intl.DateTimeFormat('fr-FR', options).format(value);
}

// Indices refer to fullMethods; both the standard sunrise and Ich Matsliah are Nets.
export const isNetsIndex = index => index === 5 || index === 26;
