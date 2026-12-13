import { api } from './api';

let cache = null;
let pending = null;

// Settings are needed by the header/footer and several pages; keep one shared
// request per page load instead of re-fetching them on every mount.
export function getSettingsCached() {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = api('/settings')
      .then((settings) => {
        cache = settings || {};
        return cache;
      })
      .catch(() => {
        cache = {};
        return cache;
      });
  }
  return pending;
}

export function setSettingsCache(settings) {
  cache = settings || {};
  pending = Promise.resolve(cache);
}
