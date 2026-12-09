const formatters = new Map();

/** Format an instant in the location's timezone; invalid events are unavailable. */
export function formatTime(value, timeZone, seconds = false) {
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) return '—';
  const key = `${timeZone}|${seconds ? 'seconds' : 'minutes'}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    const options = {timeZone, hour:'2-digit', minute:'2-digit'};
    if (seconds) options.second = '2-digit';
    formatter = new Intl.DateTimeFormat('fr-FR', options);
    formatters.set(key, formatter);
  }
  return formatter.format(value);
}

// Indices refer to fullMethods; both the standard sunrise and Ich Matsliah are Nets.
export const isNetsIndex = index => index === 5 || index === 26;
