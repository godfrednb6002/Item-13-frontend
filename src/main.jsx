import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { ThemeProvider } from './context/ThemeContext';
import CursorSpotlight from './components/CursorSpotlight';
import ScrollRevealObserver from './components/ScrollRevealObserver';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <CursorSpotlight />
      <ScrollRevealObserver />
      <App />
    </ThemeProvider>
  </React.StrictMode>,
);
