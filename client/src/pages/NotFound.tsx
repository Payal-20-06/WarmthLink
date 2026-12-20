import React from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { ParallaxLayer } from '../components/ParallaxLayer';
import { IMAGES } from '../data/mockData';

export default function NotFound() {
  return (
    <PublicLayout transparentHeader>
      <section className="relative min-h-[82vh] flex items-center justify-center px-5 pt-24 pb-16 text-center text-white bg-[#0b1628] overflow-hidden">
        <ParallaxLayer
          speed={0.1}
          scale={1.08}
          maxShift={32}
          className="absolute inset-0 w-full h-full"
        >
          <img
            src={IMAGES.mountains}
            alt="Quiet twilight winter mountain valley"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-30 pointer-events-none"
          />
        </ParallaxLayer>
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b1628]/82 via-[#11223a]/70 to-[#0b1628]/95 pointer-events-none" />

        {/* Subtle warm amber lantern glow */}
        <div
          aria-hidden="true"
          className="wl-lantern-pulse hidden sm:block absolute bottom-20 right-[18%] w-36 h-36 rounded-full bg-[#f59e0b]/25 blur-3xl pointer-events-none"
        />

        <div className="wl-page-enter relative z-10 max-w-lg space-y-5">
          <p className="text-xs font-semibold text-[#f59e0b]">Page not found</p>
          <h1 className="font-display text-7xl sm:text-8xl font-extrabold tabular-nums tracking-tight bg-gradient-to-b from-white to-[#bfd7ed] bg-clip-text text-transparent">
            404
          </h1>
          <p className="text-sm sm:text-base text-[#dce6f2] leading-relaxed">
            The route you followed does not exist in WarmthLink. Return to the
            homepage or open a coordination workspace.
          </p>
          <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="px-6 py-2.5 rounded-md bg-[#f59e0b] hover:bg-[#d97706] text-[#0b1628] text-sm font-bold transition-colors whitespace-nowrap"
            >
              Back to Home
            </Link>
            <Link
              to="/login"
              className="px-6 py-2.5 rounded-md border border-white/60 text-white text-sm font-semibold hover:bg-white hover:text-[#0b1628] transition-colors whitespace-nowrap"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
