import { Component, lazy, Suspense, useEffect } from 'react';
import { HashRouter, Link, Routes, Route, Navigate } from 'react-router';
import { Portal } from './pages/Portal.jsx';
import { PAGE_LOADERS } from './pages/loaders.js';
import { UpdateToast } from './components/UpdateToast.jsx';

const PAGES = Object.entries(PAGE_LOADERS).map(([path, load]) => ({ path, Component: lazy(load) }));

export class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="route-error" role="alert">
          <h1>Unable to load page</h1>
          <p>Check your connection and reload, or return to the portal.</p>
          <div className="route-error-actions">
            <Link to="/" className="route-error-link">Back to portal</Link>
            <button type="button" className="route-error-reload" onClick={() => window.location.reload()}>
              Reload
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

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
      <Routes>
        <Route path="/" element={<Portal />} />
        {PAGES.map(({ path, Component: Page }) => (
          <Route
            key={path}
            path={path}
            element={(
              <RouteErrorBoundary key={path}>
                <Suspense fallback={<div className="route-loading" aria-busy="true" />}>
                  <Page />
                </Suspense>
              </RouteErrorBoundary>
            )}
          />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <UpdateToast />
    </HashRouter>
  );
}
