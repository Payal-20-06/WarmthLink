import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Share2 } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#111c2c] text-white border-t border-white/10">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Circular white icons matching reference bottom bar */}
        <div className="flex items-center gap-3">
          <a
            href="mailto:coordination@warmthlink.org"
            aria-label="Email WarmthLink"
            className="w-8 h-8 rounded-full bg-white text-[#111c2c] flex items-center justify-center hover:bg-[#7be4e2] transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
          </a>
          <a
            href="#contact"
            aria-label="WarmthLink Helpline"
            className="w-8 h-8 rounded-full bg-white text-[#111c2c] flex items-center justify-center hover:bg-[#7be4e2] transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
          </a>
          <a
            href="#solutions"
            aria-label="Regional Hubs"
            className="w-8 h-8 rounded-full bg-white text-[#111c2c] flex items-center justify-center hover:bg-[#7be4e2] transition-colors"
          >
            <MapPin className="w-3.5 h-3.5" />
          </a>
          <Link
            to="/register"
            aria-label="Share WarmthLink"
            className="w-8 h-8 rounded-full bg-white text-[#111c2c] flex items-center justify-center hover:bg-[#7be4e2] transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Spaced micro-links */}
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] tracking-wider text-white/75">
          <Link to="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <span aria-hidden="true" className="text-white/25">
            |
          </span>
          <Link to="/login" className="hover:text-white transition-colors">
            Login
          </Link>
          <span aria-hidden="true" className="text-white/25">
            |
          </span>
          <Link to="/register" className="hover:text-white transition-colors">
            Join Network
          </Link>
          <span aria-hidden="true" className="text-white/25">
            |
          </span>
          <Link to="/ngo" className="hover:text-white transition-colors">
            NGO Portal
          </Link>
          <span aria-hidden="true" className="text-white/25">
            |
          </span>
          <Link to="/admin" className="hover:text-white transition-colors">
            Admin
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10 py-3.5 px-5 text-center text-[11px] text-white/55">
        WarmthLink © 2026 · Connecting Resources. Delivering Warmth. Platform activity is powered by WarmthLink records.
      </div>
    </footer>
  );
}
