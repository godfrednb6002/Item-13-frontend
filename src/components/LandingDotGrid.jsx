import { useEffect, useRef } from 'react';

/**
 * Subtle dot-grid overlay for the landing page that trails the cursor
 * with a smooth lerp delay on desktop pointer devices.
 */
export default function LandingDotGrid() {
  const gridRef = useRef(null);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;

    if (window.matchMedia && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = null;
    let active = false;

    const tick = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      currentX += dx * 0.085;
      currentY += dy * 0.085;

      el.style.setProperty('--dot-x', `${currentX.toFixed(1)}px`);
      el.style.setProperty('--dot-y', `${currentY.toFixed(1)}px`);

      if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const handleMove = (e) => {
      const rect = el.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      if (!active) {
        active = true;
        el.classList.add('is-active');
      }
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const handleLeave = () => {
      active = false;
      el.classList.remove('is-active');
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return <div ref={gridRef} className="inspo-dot-grid" aria-hidden="true" />;
}
