import { useEffect, useRef } from 'react';

/**
 * High-DPI Canvas DotGrid for the landing page.
 * Features gentle ambient drift, smooth pointer repulsion & glow falloff,
 * delta-time clamping, ResizeObserver, and prefers-reduced-motion support.
 */
export default function LandingDotGrid({
  spacing = 28,
  dotRadius = 1.5,
  repelRadius = 140,
  repelStrength = 10,
  glowRadius = 170,
  glowBoost = 1.1,
  baseAlpha = 0.24,
  glowAlpha = 0.85,
  lerpFactor = 0.12,
  driftSpeed = 0.0006,
  driftAmplitude = 3,
  className = '',
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = mediaQuery.matches;

    const handleMotionChange = (e) => {
      reducedMotion = e.matches;
    };
    mediaQuery.addEventListener('change', handleMotionChange);

    let width = 0;
    let height = 0;
    let dpr = 1;

    let pointerActive = false;
    let targetX = -9999;
    let targetY = -9999;
    let smoothX = -9999;
    let smoothY = -9999;

    let cols = 0;
    let rows = 0;
    let offsetX;
    let offsetY;
    let glowAmount;

    const allocateDotBuffers = () => {
      cols = Math.ceil(width / spacing) + 2;
      rows = Math.ceil(height / spacing) + 2;
      const count = cols * rows;
      offsetX = new Float32Array(count);
      offsetY = new Float32Array(count);
      glowAmount = new Float32Array(count);
    };

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      allocateDotBuffers();
    };

    resize();

    const resizeObserver = new ResizeObserver(resize);
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    } else {
      window.addEventListener('resize', resize);
    }

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      pointerActive =
        targetX >= -repelRadius &&
        targetX <= width + repelRadius &&
        targetY >= -repelRadius &&
        targetY <= height + repelRadius;

      if (!pointerActive) {
        targetX = -9999;
        targetY = -9999;
      }
    };

    const onPointerLeave = () => {
      pointerActive = false;
      targetX = -9999;
      targetY = -9999;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const render = (now) => {
      const rawDt = now - lastTime;
      lastTime = now;
      const dtScale = Math.min(rawDt / 16.6667, 2);
      const alpha = 1 - Math.pow(1 - lerpFactor, dtScale);

      const isLight = document.documentElement.classList.contains('light-theme');
      const baseColor = isLight ? '164, 109, 0' : '244, 182, 39';
      const glowColor = isLight ? '212, 155, 20' : '255, 224, 130';

      if (!reducedMotion) {
        smoothX += (targetX - smoothX) * alpha;
        smoothY += (targetY - smoothY) * alpha;
      } else {
        smoothX = -9999;
        smoothY = -9999;
      }

      ctx.clearRect(0, 0, width, height);

      const ambientX = reducedMotion ? 0 : Math.sin(now * driftSpeed) * driftAmplitude;
      const ambientY = reducedMotion ? 0 : Math.cos(now * driftSpeed * 0.8) * driftAmplitude;

      const startX = -spacing + (ambientX % spacing);
      const startY = -spacing + (ambientY % spacing);

      for (let r = 0; r < rows; r++) {
        const baseY = startY + r * spacing;

        for (let c = 0; c < cols; c++) {
          const baseX = startX + c * spacing;
          const idx = r * cols + c;

          let desiredOx = 0;
          let desiredOy = 0;
          let desiredGlow = 0;

          if (!reducedMotion && pointerActive) {
            const dx = baseX - smoothX;
            const dy = baseY - smoothY;
            const distSq = dx * dx + dy * dy;

            if (distSq < repelRadius * repelRadius && distSq > 0.0001) {
              const dist = Math.sqrt(distSq);
              const falloff = 1 - dist / repelRadius;
              const smoothFalloff = falloff * falloff;
              desiredOx = (dx / dist) * smoothFalloff * repelStrength;
              desiredOy = (dy / dist) * smoothFalloff * repelStrength;
            }

            if (distSq < glowRadius * glowRadius) {
              const dist = Math.sqrt(distSq);
              const gFalloff = 1 - dist / glowRadius;
              desiredGlow = gFalloff * gFalloff;
            }
          }

          offsetX[idx] += (desiredOx - offsetX[idx]) * alpha;
          offsetY[idx] += (desiredOy - offsetY[idx]) * alpha;
          glowAmount[idx] += (desiredGlow - glowAmount[idx]) * alpha;

          const x = baseX + offsetX[idx];
          const y = baseY + offsetY[idx];
          const g = glowAmount[idx];

          const radius = dotRadius * (1 + g * glowBoost);
          const currentAlpha = baseAlpha + g * (glowAlpha - baseAlpha);

          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fillStyle =
            g > 0.02
              ? `rgba(${glowColor}, ${currentAlpha.toFixed(3)})`
              : `rgba(${baseColor}, ${baseAlpha})`;
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      mediaQuery.removeEventListener('change', handleMotionChange);
    };
  }, [
    spacing,
    dotRadius,
    repelRadius,
    repelStrength,
    glowRadius,
    glowBoost,
    baseAlpha,
    glowAlpha,
    lerpFactor,
    driftSpeed,
    driftAmplitude,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`inspo-dot-grid ${className}`}
    />
  );
}
