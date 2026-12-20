import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HorizontalStoryTrackProps {
  header: React.ReactNode;
  items: React.ReactNode[];
  itemLabels: string[];
  /** Optional class applied to desktop cards width. */
  cardWidthClass?: string;
}

/**
 * Vertical-scroll-driven horizontal card showcase for desktop viewports (>= 1024px).
 * - Preserves normal native scrolling (zero scroll-locking / scroll-jacking).
 * - Updates rail translate3d(...) and amber progress hairline directly via rAF (no React re-renders per frame).
 * - On tablet/mobile (< 1024px), gracefully renders a natural horizontal snap-scroll carousel.
 * - Under prefers-reduced-motion, renders a clean static responsive grid.
 */
export function HorizontalStoryTrack({
  header,
  items,
  itemLabels,
  cardWidthClass = 'w-[430px] xl:w-[480px]',
}: HorizontalStoryTrackProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const indexTextRef = useRef<HTMLSpanElement | null>(null);
  const mobileRailRef = useRef<HTMLDivElement | null>(null);

  const [useDesktopScrollTrack, setUseDesktopScrollTrack] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [runwayHeight, setRunwayHeight] = useState<number | undefined>(undefined);
  const [activeIndex, setActiveIndex] = useState(0);

  // Detect desktop viewport & reduced motion
  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const sync = () => {
      setReducedMotion(motionQuery.matches);
      setUseDesktopScrollTrack(desktopQuery.matches && !motionQuery.matches);
    };

    sync();
    desktopQuery.addEventListener('change', sync);
    motionQuery.addEventListener('change', sync);

    return () => {
      desktopQuery.removeEventListener('change', sync);
      motionQuery.removeEventListener('change', sync);
    };
  }, []);

  // Measure horizontal overflow and drive rail translation from native vertical scroll
  useEffect(() => {
    if (!useDesktopScrollTrack) {
      setRunwayHeight(undefined);
      return;
    }

    const section = sectionRef.current;
    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!section || !track || !viewport) return;

    let maxTranslate = 0;
    let stickyOffset = 64;
    let rafId = 0;
    let lastActiveIdx = -1;

    const measure = () => {
      stickyOffset = 64;
      const styles = window.getComputedStyle(viewport);
      const padX =
        (parseFloat(styles.paddingLeft) || 0) + (parseFloat(styles.paddingRight) || 0);
      const innerW = Math.max(0, viewport.clientWidth - padX);
      const totalTrackW = track.scrollWidth;
      maxTranslate = Math.max(0, totalTrackW - innerW);
      const stickyViewH = Math.max(540, window.innerHeight - stickyOffset);
      // Natural pacing: ~0.95x distance so cards feel unhurried yet never sluggish
      setRunwayHeight(stickyViewH + Math.round(maxTranslate * 0.95));
    };

    const update = () => {
      rafId = 0;
      const rect = section.getBoundingClientRect();
      const stickyViewH = Math.max(540, window.innerHeight - stickyOffset);
      const scrollable = Math.max(1, section.offsetHeight - stickyViewH);
      const scrolled = Math.max(0, Math.min(scrollable, stickyOffset - rect.top));
      const progress = scrollable > 0 ? scrolled / scrollable : 0;

      const tx = -(progress * maxTranslate);
      track.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0)`;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, progress).toFixed(4)})`;
      }

      const idx = Math.min(
        items.length - 1,
        Math.max(0, Math.round(progress * (items.length - 1)))
      );
      if (idx !== lastActiveIdx) {
        lastActiveIdx = idx;
        if (indexTextRef.current) {
          indexTextRef.current.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
        }
        setActiveIndex(idx);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    measure();
    // Re-measure once images/fonts settle
    const settleTimer = window.setTimeout(() => {
      measure();
      update();
    }, 180);
    update();

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            measure();
            schedule();
          })
        : null;
    ro?.observe(viewport);
    ro?.observe(track);

    const handleResize = () => {
      measure();
      schedule();
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.clearTimeout(settleTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', handleResize);
    };
  }, [useDesktopScrollTrack, items.length]);

  const jumpToDesktopIndex = (targetIdx: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const clamped = Math.max(0, Math.min(items.length - 1, targetIdx));
    const stickyOffset = 64;
    const stickyViewH = Math.max(540, window.innerHeight - stickyOffset);
    const scrollable = Math.max(0, section.offsetHeight - stickyViewH);
    const targetProgress = items.length > 1 ? clamped / (items.length - 1) : 0;
    const sectionTop = window.scrollY + section.getBoundingClientRect().top - stickyOffset;
    window.scrollTo({
      top: sectionTop + scrollable * targetProgress,
      behavior: 'smooth',
    });
  };

  const scrollMobileRail = (dir: -1 | 1) => {
    const rail = mobileRailRef.current;
    if (!rail) return;
    rail.scrollBy({
      left: dir * Math.min(360, rail.clientWidth * 0.85),
      behavior: 'smooth',
    });
  };

  // Reduced-motion static accessible grid
  if (reducedMotion) {
    return (
      <div className="max-w-6xl mx-auto px-5">
        <div className="mb-10">{header}</div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {items.map((node, idx) => (
            <div key={itemLabels[idx] || idx} className="flex flex-col">
              {node}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Desktop vertical-to-horizontal sticky showcase
  if (useDesktopScrollTrack) {
    return (
      <div
        ref={sectionRef}
        style={runwayHeight ? { height: `${runwayHeight}px` } : undefined}
        className="relative"
      >
        <div className="sticky top-16 h-[calc(100vh-4rem)] min-h-[540px] flex flex-col justify-center overflow-x-clip">
          <div className="max-w-6xl w-full mx-auto px-5 mb-7 flex flex-col gap-5">
            <div className="flex items-end justify-between gap-6">
              <div className="flex-1 min-w-0">{header}</div>

              {/* Subtle keyboard-friendly step controls + real index counter */}
              <div className="flex items-center gap-3 shrink-0">
                <span
                  ref={indexTextRef}
                  className="text-xs font-mono font-semibold text-[#bfd7ed] tabular-nums tracking-wide"
                >
                  01 / {String(items.length).padStart(2, '0')}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => jumpToDesktopIndex(activeIndex - 1)}
                    disabled={activeIndex <= 0}
                    aria-label="Previous solution card"
                    className="w-9 h-9 rounded-full border border-white/25 bg-[#11223a]/80 text-white hover:bg-[#f59e0b] hover:border-[#f59e0b] hover:text-[#0b1628] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToDesktopIndex(activeIndex + 1)}
                    disabled={activeIndex >= items.length - 1}
                    aria-label="Next solution card"
                    className="w-9 h-9 rounded-full border border-white/25 bg-[#11223a]/80 text-white hover:bg-[#f59e0b] hover:border-[#f59e0b] hover:text-[#0b1628] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Amber horizontal scroll progression hairline */}
            <div className="w-full h-[2px] bg-white/12 rounded-full overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left bg-gradient-to-r from-[#f59e0b] via-[#fcd34d] to-[#93c5fd] will-change-transform"
                style={{ transform: 'scaleX(0.06)' }}
              />
            </div>
          </div>

          <div
            ref={viewportRef}
            className="max-w-6xl w-full mx-auto px-5 overflow-visible"
          >
            <div
              ref={trackRef}
              className="flex items-stretch gap-6 w-max will-change-transform"
              style={{ transform: 'translate3d(0, 0, 0)' }}
            >
              {items.map((node, idx) => (
                <div
                  key={itemLabels[idx] || idx}
                  className={`${cardWidthClass} shrink-0 flex flex-col`}
                >
                  {node}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Mobile / tablet natural horizontal snap carousel (zero scroll hijacking)
  return (
    <div className="max-w-6xl mx-auto px-5">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex-1 min-w-0">{header}</div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollMobileRail(-1)}
            aria-label="Scroll solutions left"
            className="w-9 h-9 rounded-full border border-white/25 bg-[#11223a] text-white hover:bg-[#f59e0b] hover:text-[#0b1628] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollMobileRail(1)}
            aria-label="Scroll solutions right"
            className="w-9 h-9 rounded-full border border-white/25 bg-[#11223a] text-white hover:bg-[#f59e0b] hover:text-[#0b1628] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={mobileRailRef}
        className="flex items-stretch gap-4 overflow-x-auto snap-x snap-mandatory pb-3 -mx-5 px-5 wl-no-scrollbar"
      >
        {items.map((node, idx) => (
          <div
            key={itemLabels[idx] || idx}
            className="w-[86vw] max-w-[380px] shrink-0 snap-start flex flex-col"
          >
            {node}
          </div>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-[#bfd7ed]/70 sm:hidden">
        Swipe horizontally to explore all five solutions
      </p>
    </div>
  );
}
