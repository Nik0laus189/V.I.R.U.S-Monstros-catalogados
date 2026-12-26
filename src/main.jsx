import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/vt323/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-600.css';
import './index.css';
import App from './App.jsx';
import { ArquivoProvider } from './estado/ArquivoContext.jsx';

createRoot(document.getElementById('root')).render(
  <ArquivoProvider>
    <App />
  </ArquivoProvider>
);
