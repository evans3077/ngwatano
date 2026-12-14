import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { About } from './pages/About';
import { Admin } from './pages/Admin';
import { AspirantDetail } from './pages/AspirantDetail';
import { Aspirants } from './pages/Aspirants';
import { Events } from './pages/Events';
import { Home } from './pages/Home';
import { Join } from './pages/Join';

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
  return (
    <div key={pathname} className="ngwatano-page-enter">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/aspirants" element={<Aspirants />} />
        <Route path="/aspirants/:slug" element={<AspirantDetail />} />
        <Route path="/about" element={<About />} />
        <Route path="/events" element={<Events />} />
        <Route path="/join" element={<Join />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col bg-[#FBF8F1] text-[#0B111C] overflow-x-clip">
        <Navbar />
        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
          <RoutePageWrapper />
        </main>
        <Footer />
        <ScrollToTopButton />
      </div>
    </BrowserRouter>
  );
}

export default App;
