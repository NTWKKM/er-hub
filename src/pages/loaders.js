// Route -> page module. Each page is its own chunk; all of them are fetched in the
// background after the first screen, so moving between pages never waits on the network.
export const PAGE_LOADERS = {
  '/orders/sedation': () => import('./orders/Sedation.jsx'),
};
