import { useRef, useCallback } from 'react';

/**
 * Reusable 3D tilt card hook for desktop pointer devices.
 * Returns ref and mouse handlers to apply smooth perspective rotation.
 */
export function useTilt({ maxTilt = 7, scale = 1.015 } = {}) {
  const ref = useRef(null);

  const onMouseMove = useCallback(
    (e) => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        return;
      }

      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      const rotateY = (x * maxTilt * 2).toFixed(2);
      const rotateX = (-y * maxTilt * 2).toFixed(2);

      el.style.transition = 'transform 0.08s ease-out';
      el.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(${scale}, ${scale}, ${scale})`;
      el.style.willChange = 'transform';
    },
    [maxTilt, scale],
  );

  const onMouseLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.transition = 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  }, []);

  return { ref, onMouseMove, onMouseLeave };
}
