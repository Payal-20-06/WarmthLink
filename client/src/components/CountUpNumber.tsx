import React, { useEffect, useRef, useState } from 'react';

interface CountUpNumberProps {
  value: number;
  durationMs?: number;
  format?: boolean;
  className?: string;
}

/**
 * Scroll-triggered numeric count-up for real metrics.
 * Displays the exact real target initially (avoiding misleading temporary zeros),
 * gently eases from 55% -> 100% once when scrolled into view, and settles immediately
 * under prefers-reduced-motion or when IntersectionObserver is unavailable.
 */
export function CountUpNumber({
  value,
  durationMs = 780,
  format = false,
  className = '',
}: CountUpNumberProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(value);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (
      motionQuery.matches ||
      hasAnimatedRef.current ||
      typeof IntersectionObserver === 'undefined' ||
      value <= 2
    ) {
      setDisplay(value);
      return;
    }

    let rafId = 0;

    const runAnimation = () => {
      hasAnimatedRef.current = true;
      const start = performance.now();
      const target = value;
      const startValue = Math.max(0, Math.round(target * 0.55));

      const tick = (now: number) => {
        if (motionQuery.matches) {
          setDisplay(target);
          return;
        }
        const progress = Math.min(1, (now - start) / durationMs);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(startValue + (target - startValue) * eased));
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          setDisplay(target);
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          runAnimation();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(node);

    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        observer.disconnect();
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        setDisplay(value);
      }
    };
    motionQuery.addEventListener('change', onMotionChange);

    return () => {
      observer.disconnect();
      motionQuery.removeEventListener('change', onMotionChange);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value, durationMs]);

  return (
    <span ref={ref} className={className}>
      {format ? display.toLocaleString() : display}
    </span>
  );
}
