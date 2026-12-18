import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';
import { applyReadingComfort, getReadingComfort } from './utils/displayPreferences';
import { attemptSingleChunkReload } from './utils/routeResilience';

applyReadingComfort(getReadingComfort());

const googleFontsLink = document.getElementById(
  'ngwatano-google-fonts'
) as HTMLLinkElement | null;
if (googleFontsLink) {
  googleFontsLink.media = 'all';
}

window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  attemptSingleChunkReload();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
