// Files under docs/ are copied as they are into the build (vite.config.js) and opened by URL.
// The app is always served from its own index.html, so a relative path resolves the same everywhere.
export function docUrl(relPath) {
  return encodeURI('docs/' + relPath.replace(/^\/?(\.\.\/)*docs\//, ''));
}

export const LOGO_TOP_BAR = docUrl('logo-top-bar.png');
export const LOGO_MNRH = docUrl('Logo_of_Maharat_Nakhon_Ratchasima-removebg-preview.png');

export function openBlankPdf(relPath) {
  window.open(docUrl(relPath), '_blank');
}
