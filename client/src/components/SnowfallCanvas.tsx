import React, { useEffect, useRef } from 'react';

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftAmplitude: number;
  driftSpeed: number;
  phase: number;
  opacity: number;
}

interface SnowfallCanvasProps {
  /** Number of snow particles rendered (automatically halved on narrow viewports). */
  density?: number;
  /** Optional className for sizing/positioning inside a relative container. */
  className?: string;
}

/**
 * Lightweight, non-interactive atmospheric snowfall overlay.
 * - Uses a single <canvas> with pointer-events disabled.
 * - Pauses automatically when scrolled out of view or when the tab is hidden.
 * - Disables animation completely when prefers-reduced-motion is enabled.
 */
export function SnowfallCanvas({
  density = 46,
  className = '',
}: SnowfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let isVisible = true;
    let isPageActive = !document.hidden;
    let lastTime = performance.now();
    let flakes: Snowflake[] = [];

    const createFlake = (randomY: boolean): Snowflake => {
      const depth = Math.random(); // 0 = far/small/slow, 1 = near/larger/faster
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -10 - Math.random() * 40,
        radius: 0.9 + depth * 2.1,
        speedY: 14 + depth * 28,
        driftAmplitude: 6 + depth * 14,
        driftSpeed: 0.4 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.22 + depth * 0.48,
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 640 ? Math.max(18, Math.round(density * 0.55)) : density;
      if (flakes.length === 0) {
        flakes = Array.from({ length: targetCount }, () => createFlake(true));
      } else if (flakes.length > targetCount) {
        flakes = flakes.slice(0, targetCount);
      } else {
        while (flakes.length < targetCount) {
          flakes.push(createFlake(true));
        }
      }
    };

    const draw = (now: number) => {
      if (!isVisible || !isPageActive) {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = now / 1000;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i];
        flake.y += flake.speedY * dt;
        const offsetX =
          Math.sin(elapsed * flake.driftSpeed + flake.phase) * flake.driftAmplitude * dt;
        flake.x += offsetX;

        if (flake.y > height + 12) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (flake.x < -12) flake.x = width + 10;
        if (flake.x > width + 12) flake.x = -10;

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(241, 247, 255, ${flake.opacity.toFixed(3)})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    const start = () => {
      if (rafId || !isVisible || !isPageActive || motionQuery.matches) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(draw);
    };

    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    resize();
    start();

    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) start();
        else stop();
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(canvas);

    const onVisibilityChange = () => {
      isPageActive = !document.hidden;
      if (isPageActive) start();
      else stop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        stop();
        ctx.clearRect(0, 0, width, height);
      } else {
        start();
      }
    };
    motionQuery.addEventListener('change', onMotionChange);

    return () => {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 w-full h-full ${className}`}
    />
  );
}
