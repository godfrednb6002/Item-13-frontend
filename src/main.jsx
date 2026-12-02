import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { ThemeProvider } from './context/ThemeContext';
import CursorSpotlight from './components/CursorSpotlight';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <CursorSpotlight />
      <App />
    </ThemeProvider>
  </React.StrictMode>,
);
