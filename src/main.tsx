import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';
import { applyReadingComfort, getReadingComfort } from './utils/displayPreferences';

applyReadingComfort(getReadingComfort());

const googleFontsLink = document.getElementById(
  'ngwatano-google-fonts'
) as HTMLLinkElement | null;
if (googleFontsLink) {
  googleFontsLink.media = 'all';
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
