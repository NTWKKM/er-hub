import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router';
import { Portal } from './pages/Portal.jsx';
import { PAGE_LOADERS } from './pages/loaders.js';
import { UpdateToast } from './components/UpdateToast.jsx';

const PAGES = Object.entries(PAGE_LOADERS).map(([path, load]) => ({ path, Component: lazy(load) }));

function usePrefetchPages() {
  useEffect(() => {
    let cancelled = false;
    const loaders = Object.values(PAGE_LOADERS);
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1500));
    const cancel = window.cancelIdleCallback || clearTimeout;
    let id = null;
    let idx = 0;
    const step = () => {
      if (cancelled || idx >= loaders.length) return;
      const batch = loaders.slice(idx, idx + 4);
      idx += 4;
      Promise.allSettled(batch.map((load) => load())).then(() => {
        if (!cancelled && idx < loaders.length) id = idle(step);
      });
    };
    id = idle(step);
    return () => { cancelled = true; if (id !== null) cancel(id); };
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
