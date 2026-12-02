import { useEffect, useRef } from 'react';

/**
 * Global CursorSpotlight overlay.
 * Renders a subtle golden radial-gradient spotlight that follows the pointer
 * on desktop devices (hover: hover, pointer: fine) across all pages.
 */
export default function CursorSpotlight() {
  const spotRef = useRef(null);

  useEffect(() => {
    const el = spotRef.current;
    if (!el) return;

    // Skip on touch-only devices
    if (window.matchMedia && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }

    let rafId = null;
    let targetX = -9999;
    let targetY = -9999;

    const update = () => {
      el.style.setProperty('--spot-x', `${targetX}px`);
      el.style.setProperty('--spot-y', `${targetY}px`);
      el.classList.add('is-visible');
      rafId = null;
    };

    const handleMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    const handleLeave = () => {
      el.classList.remove('is-visible');
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return <div ref={spotRef} className="cursor-spotlight" aria-hidden="true" />;
}
