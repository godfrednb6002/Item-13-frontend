import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { ThemeProvider } from './context/ThemeContext';
import CursorSpotlight from './components/CursorSpotlight';
import ScrollRevealObserver from './components/ScrollRevealObserver';
import ScrollToTopButton from './components/ScrollToTopButton';
import TopLoadingBar from './components/TopLoadingBar';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <TopLoadingBar />
      <CursorSpotlight />
      <ScrollRevealObserver />
      <ScrollToTopButton />
      <App />
    </ThemeProvider>
  </React.StrictMode>,
);
