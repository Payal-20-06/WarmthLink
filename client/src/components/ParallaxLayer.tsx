import React, { useEffect, useRef } from 'react';

interface ParallaxLayerProps {
  children: React.ReactNode;
  /** Vertical drift factor relative to section scroll distance (keep subtle: 0.06 - 0.22). */
  speed?: number;
  /** Optional subtle horizontal drift factor for layered depth compositions. */
  horizontalSpeed?: number;
  /** Base scale to prevent exposing background edges during translation. */
  scale?: number;
  /** Maximum pixel shift in either direction. */
  maxShift?: number;
  className?: string;
}

/**
 * Lightweight GPU-only parallax wrapper using translate3d + scale.
 * - Uses IntersectionObserver to pause scroll computations while offscreen.
 * - Updates directly on the DOM via passive scroll + rAF (zero React re-renders).
 * - Scales down intensity on tablet (0.72x) and mobile (0.4x).
 * - Disables completely and clears will-change under prefers-reduced-motion.
 */
export function ParallaxLayer({
  children,
  speed = 0.14,
  horizontalSpeed = 0,
  scale = 1.08,
  maxShift = 64,
  className = '',
}: ParallaxLayerProps) {
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el) return;
    const parent = el.parentElement;
    if (!parent) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;
    let inView = true;

    const clearTransform = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      el.style.transform = '';
      el.style.willChange = 'auto';
    };

    if (motionQuery.matches) {
      clearTransform();
      return;
    }

    const update = () => {
      rafId = 0;
      if (!inView || motionQuery.matches) return;

      const rect = parent.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const distanceFromCenter = rect.top + rect.height * 0.5 - vh * 0.5;
      const vw = window.innerWidth;
      const factor = vw < 768 ? 0.4 : vw < 1024 ? 0.72 : 1;

      const shiftY = Math.max(-maxShift, Math.min(maxShift, -distanceFromCenter * speed * factor));
      const shiftX = horizontalSpeed
        ? Math.max(-maxShift * 0.5, Math.min(maxShift * 0.5, distanceFromCenter * horizontalSpeed * factor))
        : 0;

      el.style.willChange = 'transform';
      el.style.transform = `translate3d(${shiftX.toFixed(2)}px, ${shiftY.toFixed(2)}px, 0) scale(${scale})`;
    };

    const schedule = () => {
      if (!rafId && inView && !motionQuery.matches) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          if (inView) {
            schedule();
          } else if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
            el.style.willChange = 'auto';
          }
        },
        { rootMargin: '160px 0px 160px 0px', threshold: 0 }
      );
      io.observe(parent);
    }

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        clearTransform();
      } else {
        schedule();
      }
    };
    motionQuery.addEventListener('change', onMotionChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      io?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, [speed, horizontalSpeed, scale, maxShift]);

  return (
    <div
      ref={layerRef}
      className={`pointer-events-none select-none ${className}`}
      style={{ transform: `translate3d(0, 0, 0) scale(${scale})` }}
    >
      {children}
    </div>
  );
}
