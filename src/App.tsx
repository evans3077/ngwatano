import { Suspense, useEffect, useRef } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { NgwatanoDataProvider } from './context/NgwatanoDataContext';
import { Home } from './pages/Home';
import { lazyWithRetry } from './utils/routeResilience';

const Aspirants = lazyWithRetry(() =>
  import('./pages/Aspirants').then((m) => ({ default: m.Aspirants }))
);
const AspirantDetail = lazyWithRetry(() =>
  import('./pages/AspirantDetail').then((m) => ({ default: m.AspirantDetail }))
);
const Gallery = lazyWithRetry(() =>
  import('./pages/Gallery').then((m) => ({ default: m.Gallery }))
);
const About = lazyWithRetry(() =>
  import('./pages/About').then((m) => ({ default: m.About }))
);
const Events = lazyWithRetry(() =>
  import('./pages/Events').then((m) => ({ default: m.Events }))
);
const Join = lazyWithRetry(() =>
  import('./pages/Join').then((m) => ({ default: m.Join }))
);
const Admin = lazyWithRetry(() =>
  import('./pages/Admin').then((m) => ({ default: m.Admin }))
);
const NotFound = lazyWithRetry(() =>
  import('./pages/NotFound').then((m) => ({ default: m.NotFound }))
);

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="max-w-6xl mx-auto px-4 sm:px-6 py-16 text-center text-sm font-medium text-[#1F2735]"
    >
      Loading page...
    </div>
  );
}

/**
 * Scrolls to top on route changes, and reliably waits for lazy-loaded Suspense
 * chunks to mount when navigating directly to hash anchors (e.g. /about#vmvo,
 * /about#leadership) so first-visit hash links never stop at the top of the page.
 */
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }

    const targetId = decodeURIComponent(hash.replace(/^#/, ''));
    if (!targetId) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }

    const scrollToTarget = (): boolean => {
      const el = document.getElementById(targetId);
      if (!el) return false;
      el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
      return true;
    };

    if (scrollToTarget()) return;

    let settled = false;
    let rafId = 0;

    const tryResolve = () => {
      if (settled) return;
      if (scrollToTarget()) {
        settled = true;
        observer?.disconnect();
        window.clearTimeout(giveUpTimer);
      }
    };

    const observer =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            if (rafId) return;
            rafId = window.requestAnimationFrame(() => {
              rafId = 0;
              tryResolve();
            });
          })
        : null;

    observer?.observe(document.body, { childList: true, subtree: true });

    const giveUpTimer = window.setTimeout(() => {
      if (!settled) {
        observer?.disconnect();
        if (!scrollToTarget()) {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }
      }
    }, 2500);

    return () => {
      settled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.clearTimeout(giveUpTimer);
    };
  }, [pathname, hash]);

  return null;
}

function RoutePageWrapper() {
  const { pathname } = useLocation();
  const initialPathnameRef = useRef(pathname);
  const hasNavigatedRef = useRef(false);
  if (pathname !== initialPathnameRef.current) {
    hasNavigatedRef.current = true;
  }

  return (
    <ErrorBoundary resetKey={pathname}>
      <div
        key={pathname}
        className={hasNavigatedRef.current ? 'ngwatano-page-enter' : undefined}
      >
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/aspirants" element={<Aspirants />} />
            <Route path="/aspirants/:slug" element={<AspirantDetail />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/events" element={<Events />} />
            <Route path="/calendar" element={<Navigate to="/events" replace />} />
            <Route path="/about" element={<About />} />
            <Route path="/charter" element={<Navigate to="/about#vmvo" replace />} />
            <Route path="/join" element={<Join />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </div>
    </ErrorBoundary>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <NgwatanoDataProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0B111C] overflow-x-clip">
            <Navbar />
            <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
              <RoutePageWrapper />
            </main>
            <Footer />
            <ScrollToTopButton />
          </div>
        </BrowserRouter>
      </NgwatanoDataProvider>
    </ErrorBoundary>
  );
}

export default App;
