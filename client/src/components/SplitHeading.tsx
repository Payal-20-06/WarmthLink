import React, { useEffect, useRef, useState } from 'react';

interface SplitHeadingProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  mode?: 'hero' | 'scroll';
  className?: string;
  staggerMs?: number;
  baseDelayMs?: number;
}

/**
 * Accessible cinematic word-mask reveal for hero and section headings.
 * Preserves the exact readable string via aria-label while animating masked visual words.
 * Immediately renders visible under prefers-reduced-motion or without IntersectionObserver.
 */
export function SplitHeading({
  text,
  as: Tag = 'h2',
  mode = 'scroll',
  className = '',
  staggerMs = 45,
  baseDelayMs = 40,
}: SplitHeadingProps) {
  const ref = useRef<HTMLHeadingElement | null>(null);
  const [active, setActive] = useState(() => {
    if (mode === 'hero') return true;
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (mode === 'hero') {
      setActive(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches || typeof IntersectionObserver === 'undefined') {
      setActive(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(node);

    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        observer.disconnect();
        setActive(true);
      }
    };
    motionQuery.addEventListener('change', onMotionChange);

    return () => {
      observer.disconnect();
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, [mode]);

  const words = text.split(' ');

  return (
    <Tag ref={ref} aria-label={text} className={className}>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span aria-hidden="true" className="wl-word-mask">
            <span
              className={`wl-word-mask-inner ${active ? 'is-active' : ''}`}
              style={{
                animationDelay: `${baseDelayMs + idx * staggerMs}ms`,
              }}
            >
              {word}
            </span>
          </span>
          {idx < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </Tag>
  );
}
