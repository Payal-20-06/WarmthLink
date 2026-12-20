import React, { useEffect, useRef } from 'react';

/**
 * Razor-thin amber-to-icy-blue scroll progress indicator fixed along the top edge.
 * Updates transform: scaleX(...) via requestAnimationFrame with zero React re-renders.
 * Syncs on dynamic document height changes (ResizeObserver) and disables cleanly
 * under prefers-reduced-motion or on short non-scrollable pages.
 */
export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;

    const hide = () => {
      bar.style.opacity = '0';
      bar.style.transform = 'scaleX(0)';
      bar.style.willChange = 'auto';
    };

    const update = () => {
      rafId = 0;
      if (motionQuery.matches) {
        hide();
        return;
      }

      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 24) {
        hide();
        return;
      }

      const progress = Math.max(0, Math.min(1, scrollTop / maxScroll));
      bar.style.opacity = '1';
      bar.style.willChange = 'transform';
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(schedule);
      ro.observe(document.documentElement);
    }

    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        hide();
      } else {
        schedule();
      }
    };
    motionQuery.addEventListener('change', onMotionChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 h-[2.5px] z-50 pointer-events-none bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-gradient-to-r from-[#f59e0b] via-[#fcd34d] to-[#93c5fd] shadow-[0_0_8px_rgba(245,158,11,0.45)] transition-opacity duration-200"
        style={{ transform: 'scaleX(0)', opacity: 0 }}
      />
    </div>
  );
}
