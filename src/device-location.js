import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';

/** Ask only on explicit user action; return browser-compatible coordinates. */
export async function getDevicePosition({native = Capacitor.isNativePlatform(), plugin = Geolocation, browser = globalThis.navigator?.geolocation} = {}) {
  const options = {enableHighAccuracy:false, timeout:15000, maximumAge:300000};
  if (!native) {
    if (!browser) throw Object.assign(new Error('Geolocation unavailable'), {code:2});
    return new Promise((resolve, reject) => browser.getCurrentPosition(resolve, reject, options));
  }
  let permission = await plugin.checkPermissions();
  if (permission.coarseLocation !== 'granted' && permission.location !== 'granted') {
    permission = await plugin.requestPermissions({permissions:['coarseLocation']});
  }
  if (permission.coarseLocation !== 'granted' && permission.location !== 'granted') {
    throw Object.assign(new Error('Location permission denied'), {code:1});
  }
  return plugin.getCurrentPosition(options);
}
