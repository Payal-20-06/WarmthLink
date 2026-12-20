import React, { useEffect, useRef, useState } from 'react';

export type RevealVariant =
  | 'up'
  | 'down'
  | 'soft-scale'
  | 'slide-left'
  | 'slide-right'
  | 'mask'
  | 'text-mask'
  | 'image-mask-up'
  | 'image-mask-left'
  | 'blur';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Optional entrance delay in milliseconds. */
  delayMs?: number;
  /** Subtle motion choreography variant. Defaults to 'up'. */
  variant?: RevealVariant;
  /** Viewport visibility threshold. Defaults to 0.1. */
  threshold?: number;
  /** IntersectionObserver rootMargin. Defaults to '0px 0px -32px 0px'. */
  rootMargin?: string;
}

/**
 * Lightweight IntersectionObserver wrapper applying smooth GPU-only scroll reveals.
 * Triggers once per mount, clears will-change/clip-path/filter after settling,
 * falls back to visible if IntersectionObserver is unavailable, and respects prefers-reduced-motion.
 */
export function Reveal({
  children,
  className = '',
  delayMs = 0,
  variant = 'up',
  threshold = 0.1,
  rootMargin = '0px 0px -32px 0px',
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(
    () => typeof window === 'undefined' || typeof IntersectionObserver === 'undefined'
  );
  const [settled, setSettled] = useState(
    () => typeof window === 'undefined' || typeof IntersectionObserver === 'undefined'
  );

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      setSettled(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);

    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        observer.disconnect();
        setVisible(true);
        setSettled(true);
      }
    };
    motionQuery.addEventListener('change', onMotionChange);

    return () => {
      observer.disconnect();
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, [threshold, rootMargin]);

  useEffect(() => {
    if (!visible || settled) return;
    const timer = window.setTimeout(() => setSettled(true), 860 + delayMs);
    return () => window.clearTimeout(timer);
  }, [visible, settled, delayMs]);

  return (
    <div
      ref={ref}
      data-reveal-variant={variant}
      style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`wl-reveal ${visible ? 'is-visible' : ''} ${settled ? 'is-settled' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
