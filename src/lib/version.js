/* global __APP_VERSION__, __BUILD_DATE__ */
// The app version, written once at build time from package.json (replaces the runtime
// fetch of CACHE_VERSION from service-worker.js).
export const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev';
export const BUILD_DATE = typeof __BUILD_DATE__ !== 'undefined' ? __BUILD_DATE__ : '';
export const VERSION_LABEL = BUILD_DATE ? `v${APP_VERSION}, ${BUILD_DATE}` : `v${APP_VERSION}`;
