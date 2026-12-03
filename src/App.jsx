import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router';
import { Portal } from './pages/Portal.jsx';
import { PAGE_LOADERS } from './pages/loaders.js';
import { UpdateToast } from './components/UpdateToast.jsx';

const PAGES = Object.entries(PAGE_LOADERS).map(([path, load]) => ({ path, Component: lazy(load) }));

function usePrefetchPages() {
  useEffect(() => {
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1500));
    const id = idle(() => Object.values(PAGE_LOADERS).forEach((load) => load().catch(() => {})));
    return () => (window.cancelIdleCallback || clearTimeout)(id);
  }, []);
}

export function App() {
  usePrefetchPages();
  return (
    <HashRouter>
      <Suspense fallback={<div className="route-loading" aria-busy="true" />}>
        <Routes>
          <Route path="/" element={<Portal />} />
          {PAGES.map(({ path, Component }) => <Route key={path} path={path} element={<Component />} />)}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <UpdateToast />
    </HashRouter>
  );
}
