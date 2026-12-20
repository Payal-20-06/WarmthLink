import React, { useEffect, useRef } from 'react';
import { ArrowRight, LucideIcon } from 'lucide-react';

export interface JourneyStep {
  step: number;
  shortLabel: string;
  title: string;
  summary: string;
  icon: LucideIcon;
  image: string;
  imageAlt: string;
}

interface StickyJourneyProps {
  steps: JourneyStep[];
  activeStep: number;
  onSelectStep: (index: number) => void;
}

/**
 * Sticky image + progressive storytelling workflow for the How It Works section.
 * - On desktop (lg+), the left winter visual stays sticky and smoothly cross-fades as
 *   the user scrolls through the six step panels on the right.
 * - Also syncs bidirectionally with the top 6-node horizontal timeline stepper.
 * - On mobile/tablet, simplifies gracefully to a natural single-column stack without sticky overlap.
 */
export function StickyJourney({
  steps,
  activeStep,
  onSelectStep,
}: StickyJourneyProps) {
  const stepRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const storyWrapRef = useRef<HTMLDivElement | null>(null);
  const railFillRef = useRef<HTMLDivElement | null>(null);
  const isManualJumpRef = useRef(false);
  const jumpTimerRef = useRef<number | null>(null);

  // Scroll-sync active step on desktop via IntersectionObserver + continuous vertical rail fill
  useEffect(() => {
    const wrap = storyWrapRef.current;
    if (!wrap) return;

    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;

    const updateRail = () => {
      rafId = 0;
      const fill = railFillRef.current;
      if (!fill || motionQuery.matches || !desktopQuery.matches) return;
      const rect = wrap.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const start = vh * 0.55;
      const progress = Math.max(
        0,
        Math.min(1, (start - rect.top) / Math.max(1, rect.height - vh * 0.3))
      );
      fill.style.transform = `scaleY(${progress.toFixed(4)})`;
    };

    const scheduleRail = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateRail);
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          if (!desktopQuery.matches || isManualJumpRef.current) return;
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          if (visible.length > 0) {
            const idx = Number(visible[0].target.getAttribute('data-step-index'));
            if (!Number.isNaN(idx)) {
              onSelectStep(idx);
            }
          }
        },
        {
          rootMargin: '-32% 0px -42% 0px',
          threshold: [0.2, 0.5, 0.8],
        }
      );

      stepRefs.current.forEach((node) => {
        if (node) io?.observe(node);
      });
    }

    updateRail();
    window.addEventListener('scroll', scheduleRail, { passive: true });
    window.addEventListener('resize', scheduleRail, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (jumpTimerRef.current !== null) window.clearTimeout(jumpTimerRef.current);
      io?.disconnect();
      window.removeEventListener('scroll', scheduleRail);
      window.removeEventListener('resize', scheduleRail);
    };
  }, [onSelectStep, steps.length]);

  const handleStepClick = (idx: number) => {
    isManualJumpRef.current = true;
    onSelectStep(idx);
    if (jumpTimerRef.current !== null) window.clearTimeout(jumpTimerRef.current);
    jumpTimerRef.current = window.setTimeout(() => {
      isManualJumpRef.current = false;
    }, 650);
  };

  const current = steps[activeStep] || steps[0];
  const CurrentIcon = current.icon;

  return (
    <div ref={storyWrapRef} className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* Sticky synchronized visual showcase (desktop sticky, mobile top card) */}
      <div className="lg:col-span-5 lg:sticky lg:top-24">
        <div className="relative rounded-2xl overflow-hidden bg-[#11223a] border border-white/15 shadow-2xl">
          {/* Subtle warm lantern glow inside visual panel */}
          <div
            aria-hidden="true"
            className="wl-lantern-pulse hidden sm:block absolute -top-10 -right-10 w-40 h-40 rounded-full bg-[#f59e0b]/20 blur-3xl pointer-events-none z-10"
          />

          <div className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/4.3] overflow-hidden bg-[#0b1628]">
            <img
              key={current.step}
              src={current.image}
              alt={current.imageAlt}
              referrerPolicy="no-referrer"
              className="wl-image-swap w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b1628]/92 via-[#0b1628]/25 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 z-10">
              <div
                key={`cap-${current.step}`}
                className="wl-swap-enter space-y-2"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-[#f59e0b] text-[#0b1628] flex items-center justify-center shadow-sm shrink-0">
                    <CurrentIcon className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-semibold text-[#fcd34d] tabular-nums">
                    Step {current.step} of {steps.length} · {current.shortLabel}
                  </span>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white tracking-tight text-balance">
                  {current.title}
                </h3>
                <p className="text-xs sm:text-[13.5px] text-[#dce6f2]/90 leading-relaxed lg:hidden">
                  {current.summary}
                </p>
              </div>
            </div>
          </div>

          <div className="px-5 py-3.5 bg-[#0b1628]/90 border-t border-white/10 flex items-center justify-between gap-3">
            <span className="text-[11px] font-medium text-[#bfd7ed]/80 tabular-nums">
              Progress {String(activeStep + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => handleStepClick((activeStep + 1) % steps.length)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#f59e0b] hover:bg-[#d97706] text-[#0b1628] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              Next step
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Progressive storytelling step cards */}
      <div className="lg:col-span-7 relative">
        {/* Continuous vertical amber progress line on desktop */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute left-[22px] top-6 bottom-6 w-[2px] bg-white/15 rounded-full overflow-hidden"
        >
          <div
            ref={railFillRef}
            className="w-full h-full origin-top bg-gradient-to-b from-[#f59e0b] via-[#fcd34d] to-[#93c5fd] will-change-transform"
            style={{ transform: 'scaleY(0.16)' }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 lg:gap-5">
          {steps.map((item, idx) => {
            const Icon = item.icon;
            const isActive = idx === activeStep;
            const isPast = idx < activeStep;
            return (
              <button
                key={item.step}
                ref={(el) => {
                  stepRefs.current[idx] = el;
                }}
                data-step-index={idx}
                type="button"
                onClick={() => handleStepClick(idx)}
                className={`text-left w-full rounded-xl p-5 lg:pl-14 lg:py-7 lg:pr-6 border transition-all duration-300 relative cursor-pointer wl-card-lift-dark ${
                  isActive
                    ? 'bg-[#192d4a] border-[#f59e0b]/85 shadow-xl shadow-black/25'
                    : isPast
                    ? 'bg-[#11223a]/90 border-white/15 hover:border-[#f59e0b]/50'
                    : 'bg-[#11223a]/65 border-white/10 hover:border-white/25'
                }`}
              >
                {/* Node dot along desktop vertical rail */}
                <span
                  aria-hidden="true"
                  className={`hidden lg:flex absolute left-[13px] top-8 w-5 h-5 rounded-full border-2 items-center justify-center transition-all duration-300 ${
                    isActive
                      ? 'bg-[#f59e0b] border-[#fef3c7] scale-110 shadow-[0_0_12px_rgba(245,158,11,0.6)]'
                      : isPast
                      ? 'bg-[#192d4a] border-[#f59e0b]/70'
                      : 'bg-[#0f1d32] border-white/30'
                  }`}
                />

                <div className="flex items-start gap-3.5">
                  <span
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      isActive
                        ? 'bg-[#f59e0b] text-[#0b1628]'
                        : isPast
                        ? 'bg-[#f59e0b]/18 text-[#fcd34d]'
                        : 'bg-white/10 text-[#bfd7ed]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-[11px] font-semibold tabular-nums transition-colors ${
                        isActive ? 'text-[#fcd34d]' : 'text-[#93c5fd]/85'
                      }`}
                    >
                      Step {item.step} · {item.shortLabel}
                    </p>
                    <h4 className="mt-1 font-display text-base sm:text-lg font-bold text-white tracking-tight">
                      {item.title}
                    </h4>
                    <p
                      className={`mt-1.5 text-[13.5px] leading-relaxed transition-colors ${
                        isActive ? 'text-[#e7eef6]' : 'text-[#dce6f2]/75'
                      }`}
                    >
                      {item.summary}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
