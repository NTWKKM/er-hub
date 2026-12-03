import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROUTES } from './src/route-table.js';

const pkg = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const buildDate = new Intl.DateTimeFormat('th-TH-u-ca-buddhist-nu-latn', {
  timeZone: 'Asia/Bangkok', day: 'numeric', month: 'numeric', year: 'numeric',
}).format(new Date());

// docs/ files the pages open or show (blank order forms, burn charts, logos): precached for offline use.
// Every other committed doc is still published and cached the first time it is opened.
const PRECACHE_DOCS = [
  'docs/icon-512x512.png',
  'docs/Logo_of_Maharat_Nakhon_Ratchasima-removebg-preview.png',
  'docs/logo-top-bar.png',
  'docs/burn-assets/airway-burn-atls.png',
  'docs/burn-assets/escharotomy-atls.png',
  'docs/burn-assets/escharotomy-chest-tintinalli.png',
  'docs/burn-assets/escharotomy-hand-tintinalli.png',
  'docs/STEMI-PE/STEMI new 26-4doc.pdf',
  'docs/STEMI-PE/PE-Massive-merged.pdf',
  'docs/High alert drug ER/Heparin.pdf',
  'docs/Toxico/Standing order for Antivenom update.pdf',
  'docs/order Sedation-Fen-dormicum/fen.pdf',
];

const DOC_EXT = new Set(['.pdf', '.png', '.jpg', '.jpeg']);

// Only files committed to the repo ship: drafts and reference material left untracked in docs/ stay local.
function copyDocs(outDir) {
  const tracked = execFileSync('git', ['ls-files', '-z', 'docs'], { encoding: 'utf8' }).split('\0').filter(Boolean);
  tracked.forEach((src) => {
    if (!DOC_EXT.has(path.extname(src).toLowerCase())) return;
    const dest = path.join(outDir, src);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  });
}

// Old static pages now live at #/<route>. A small file at each old path forwards
// bookmarks, QR codes and links. Only the parameters a page reads are carried over
// (?print-blank-direct=true, ER NOTE ?draft=); anything else, such as an HN, is dropped.
const FORWARDED_PARAMS = ['print-blank-direct', 'draft'];
function legacyRedirect(legacy, route) {
  const up = '../'.repeat(legacy.split('/').length - 1) || './';
  const target = `${up}#${route}`;
  return `<!DOCTYPE html>
<html lang="th"><head><meta charset="UTF-8"><meta name="robots" content="noindex">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'unsafe-inline'">
<title>MNRH-ED Hub</title>
<script>(function(){var i=new URLSearchParams(location.search),o=new URLSearchParams();${JSON.stringify(FORWARDED_PARAMS)}.forEach(function(k){if(i.has(k))o.set(k,i.get(k));});var q=o.toString();location.replace(${JSON.stringify(target)}+(q?"?"+q:""));})();</script>
</head><body><a href="${target}">MNRH-ED Hub</a></body></html>
`;
}

const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self';";

function erHubStatic() {
  let outDir = 'dist';
  return {
    name: 'er-hub-static',
    configResolved(c) { outDir = c.build.outDir; },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        // Dev server needs a websocket for HMR; production gets the strict policy.
        if (ctx.server) return html.replace('%CSP%', '');
        return html.replace('%CSP%', `<meta http-equiv="Content-Security-Policy" content="${CSP}">`);
      },
    },
    generateBundle() {
      ROUTES.forEach((r) => this.emitFile({ type: 'asset', fileName: r.legacy, source: legacyRedirect(r.legacy, r.path) }));
    },
    writeBundle() { copyDocs(outDir); },
  };
}

export default defineConfig({
  // Relative base: the same build runs at https://ntwkkm.github.io/er-hub/ and at any other sub-path.
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_DATE__: JSON.stringify(buildDate),
  },
  plugins: [
    react(),
    erHubStatic(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      manifest: {
        name: 'MNRH-ED Standing Order Hub',
        short_name: 'ER Hub',
        description: 'Emergency Department clinical standing order system for Maharat Nakhon Ratchasima Hospital',
        id: './',
        start_url: './',
        scope: './',
        display: 'standalone',
        display_override: ['window-controls-overlay', 'standalone'],
        lang: 'th',
        orientation: 'any',
        background_color: '#f9f6ef',
        theme_color: '#0f2154',
        categories: ['medical', 'health'],
        icons: [
          { src: 'docs/icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
          { src: 'docs/icon-512x512.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        // Everything offline: the app shell, every page chunk, fonts, and the source PDFs and images.
        globPatterns: ['**/*.{js,css,html,woff2,png,webmanifest}', ...PRECACHE_DOCS],
        globIgnores: ['docs/**/*.{jpg,jpeg}'],
        ignoreURLParametersMatching: [/.*/],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/\.pdf$/i, /^\/(?:.*\/)?docs\//, /^\/(?:.*\/)?(?:orders|tools)\//],
        cleanupOutdatedCaches: true,
        runtimeCaching: [{
          urlPattern: ({ url }) => url.pathname.includes('/docs/'),
          // Served from cache at once (offline-first), refreshed in the background so a
          // re-published PDF under the same name reaches the next open.
          handler: 'StaleWhileRevalidate',
          options: { cacheName: 'er-hub-docs', expiration: { maxEntries: 60 } },
        }],
      },
    }),
  ],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.{js,jsx}'],
    setupFiles: ['tests/setup.js'],
    // Pages mount their real stylesheets in tests too (print rules are part of what is tested)
    css: true,
    // Some clinical suites sweep every weight band: generous under a parallel run
    testTimeout: 30000,
  },
});
