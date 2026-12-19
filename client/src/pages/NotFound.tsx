import React from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';

export default function NotFound() {
  return (
    <PublicLayout>
      <section className="min-h-[75vh] flex items-center justify-center px-5 pt-24 pb-16 text-center text-white">
        <div className="max-w-md space-y-4">
          <p className="text-xs font-serif italic text-[#7be4e2]">page not found</p>
          <h1 className="text-6xl font-extrabold tabular-nums">404</h1>
          <p className="text-sm text-white/85">
            The route you followed does not exist in WarmthLink. Return to the
            homepage or open a coordination workspace.
          </p>
          <div className="pt-3 flex items-center justify-center gap-3">
            <Link
              to="/"
              className="px-6 py-2.5 bg-white text-[#1b2638] text-xs font-bold hover:bg-[#7be4e2] transition-colors"
            >
              Back to Home
            </Link>
            <Link
              to="/login"
              className="px-6 py-2.5 border border-white/75 text-white text-xs font-semibold hover:bg-white hover:text-[#1b2638] transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
