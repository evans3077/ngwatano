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
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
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
      <div className="min-h-screen flex flex-col bg-[#F8F6F1] text-[#0B1220] overflow-x-clip">
        <Navbar />
        <main className="flex-1">
          <RoutePageWrapper />
        </main>
        <Footer />
        <ScrollToTopButton />
      </div>
    </BrowserRouter>
  );
}

export default App;
