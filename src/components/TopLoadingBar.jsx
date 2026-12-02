import { useState, useEffect, useRef } from 'react';

/**
 * TopLoadingBar
 * Sleek golden NProgress-style progress bar at the top of the viewport
 * that animates on initial load and on every client-side route transition.
 */
export default function TopLoadingBar() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  const triggerBar = () => {
    clearTimers();
    setVisible(true);
    setProgress(18);

    timersRef.current.push(
      setTimeout(() => setProgress(68), 90),
      setTimeout(() => setProgress(88), 220),
      setTimeout(() => setProgress(100), 360),
      setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 620),
    );
  };

  useEffect(() => {
    triggerBar();

    const origPush = window.history.pushState;
    const origReplace = window.history.replaceState;

    window.history.pushState = function (...args) {
      origPush.apply(this, args);
      triggerBar();
    };

    window.history.replaceState = function (...args) {
      origReplace.apply(this, args);
      triggerBar();
    };

    const handlePop = () => triggerBar();
    window.addEventListener('popstate', handlePop);

    return () => {
      clearTimers();
      window.history.pushState = origPush;
      window.history.replaceState = origReplace;
      window.removeEventListener('popstate', handlePop);
    };
  }, []);

  if (!visible && progress === 0) return null;

  return (
    <div
      className={`top-loading-bar-track ${visible ? 'is-active' : 'is-done'}`}
      aria-hidden="true"
    >
      <div
        className="top-loading-bar-fill"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
