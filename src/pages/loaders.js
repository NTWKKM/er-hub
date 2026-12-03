// Route -> page module. Each page is its own chunk; all of them are fetched in the
// background after the first screen, so moving between pages never waits on the network.
export const PAGE_LOADERS = {
  '/orders/sedation': () => import('./orders/Sedation.jsx'),
  '/orders/stemi': () => import('./orders/Stemi.jsx'),
  '/orders/pe': () => import('./orders/Pe.jsx'),
  '/orders/heparin': () => import('./orders/Heparin.jsx'),
  '/orders/anaphylaxis': () => import('./orders/Anaphylaxis.jsx'),
  '/orders/rtpa': () => import('./orders/rtpa/RtpaV1.jsx'),
  '/orders/rtpa-v2': () => import('./orders/rtpa/RtpaV2.jsx'),
  '/orders/nstemi': () => import('./orders/nstemi/NstemiV1.jsx'),
  '/orders/nstemi-v2': () => import('./orders/nstemi/NstemiV2.jsx'),
  '/orders/antivenom': () => import('./orders/antivenom/AntivenomV1.jsx'),
  '/orders/antivenom-v2': () => import('./orders/antivenom/AntivenomV2.jsx'),
  '/tools/mgso4-calculator': () => import('./tools/Mgso4Calculator.jsx'),
  '/tools/rsi-checklist': () => import('./tools/RsiChecklist.jsx'),
  '/tools/drip-calculator': () => import('./tools/DripCalculator.jsx'),
  '/tools/nihss': () => import('./tools/NihssV1.jsx'),
  '/tools/nihss-v2': () => import('./tools/NihssV2.jsx'),
};
