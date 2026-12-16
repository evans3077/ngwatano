import { lazy, Suspense, useEffect, useRef } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { NgwatanoDataProvider } from './context/NgwatanoDataContext';
import { Home } from './pages/Home';

const Aspirants = lazy(() =>
  import('./pages/Aspirants').then((m) => ({ default: m.Aspirants }))
);
const AspirantDetail = lazy(() =>
  import('./pages/AspirantDetail').then((m) => ({ default: m.AspirantDetail }))
);
const Gallery = lazy(() =>
  import('./pages/Gallery').then((m) => ({ default: m.Gallery }))
);
const About = lazy(() =>
  import('./pages/About').then((m) => ({ default: m.About }))
);
const Events = lazy(() =>
  import('./pages/Events').then((m) => ({ default: m.Events }))
);
const Join = lazy(() =>
  import('./pages/Join').then((m) => ({ default: m.Join }))
);
const Admin = lazy(() =>
  import('./pages/Admin').then((m) => ({ default: m.Admin }))
);
const NotFound = lazy(() =>
  import('./pages/NotFound').then((m) => ({ default: m.NotFound }))
);

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="max-w-6xl mx-auto px-4 sm:px-6 py-14 text-center text-sm font-medium text-[#1F2735]"
    >
      Loading page...
    </div>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const targetId = hash.replace(/^#/, '');
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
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
          <Route path="/about" element={<About />} />
          <Route path="/events" element={<Events />} />
          <Route path="/join" element={<Join />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </div>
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
