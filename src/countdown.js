/** Relative duration to a specific instant, not a recurring alarm. */
export function countdown(target, now = Date.now()) {
  if (!Number.isFinite(target) || !Number.isFinite(now)) return null;
  const delta = target - now;
  const seconds = delta > 0 ? Math.ceil(delta / 1000) : Math.floor(Math.abs(delta) / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor(seconds % 86400 / 3600);
  const minutes = Math.floor(seconds % 3600 / 60);
  const secs = seconds % 60;
  const clock = [hours, minutes, secs].map(n => String(n).padStart(2, '0')).join(':');
  return { passed: delta <= 0, days, clock };
}

export function countdownText(target, now, language = 'fr') {
  const result = countdown(target, now);
  if (!result) return language === 'he' ? 'זמן לא זמין' : 'Horaire indisponible';
  const {passed, days, clock} = result;
  if (language === 'he') return `${passed ? 'חלף לפני' : 'נותרו'} ${days ? `${days} ימים ו־` : ''}${clock}`;
  return `${passed ? 'Écoulé depuis' : 'Dans'} ${days ? `${days} j ` : ''}${clock}`;
}
