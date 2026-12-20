import React, { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Flame, Mail, MapPin, Phone, Share2 } from 'lucide-react';

export function Footer() {
  const location = useLocation();
  const navigate = useNavigate();
  const scrollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  const handleHashLink = (targetId: string, e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate('/');
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
      scrollTimerRef.current = window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-[#0b1628] text-white border-t border-white/10">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <Link
            to="/"
            className="flex items-center gap-2 text-white hover:opacity-90 transition-opacity"
          >
            <span className="w-7 h-7 rounded-full bg-[#f59e0b]/15 border border-[#f59e0b]/40 flex items-center justify-center">
              <Flame className="w-3.5 h-3.5 text-[#f59e0b]" />
            </span>
            <span className="font-display text-sm font-bold tracking-tight">
              WarmthLink
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <a
              href="mailto:coordination@warmthlink.org"
              aria-label="Email WarmthLink"
              className="w-8 h-8 rounded-full bg-white/10 text-white/90 border border-white/10 flex items-center justify-center hover:bg-[#f59e0b] hover:text-[#0b1628] hover:border-[#f59e0b] transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
            </a>
            <a
              href="/#contact"
              onClick={(e) => handleHashLink('contact', e)}
              aria-label="WarmthLink Helpline"
              className="w-8 h-8 rounded-full bg-white/10 text-white/90 border border-white/10 flex items-center justify-center hover:bg-[#f59e0b] hover:text-[#0b1628] hover:border-[#f59e0b] transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
            </a>
            <a
              href="/#solutions"
              onClick={(e) => handleHashLink('solutions', e)}
              aria-label="Regional Hubs"
              className="w-8 h-8 rounded-full bg-white/10 text-white/90 border border-white/10 flex items-center justify-center hover:bg-[#f59e0b] hover:text-[#0b1628] hover:border-[#f59e0b] transition-colors"
            >
              <MapPin className="w-3.5 h-3.5" />
            </a>
            <Link
              to="/register"
              aria-label="Share WarmthLink"
              className="w-8 h-8 rounded-full bg-white/10 text-white/90 border border-white/10 flex items-center justify-center hover:bg-[#f59e0b] hover:text-[#0b1628] hover:border-[#f59e0b] transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] text-white/70">
          <Link to="/" className="hover:text-[#f59e0b] transition-colors">
            Home
          </Link>
          <span aria-hidden="true" className="text-white/20">
            |
          </span>
          <Link to="/login" className="hover:text-[#f59e0b] transition-colors">
            Login
          </Link>
          <span aria-hidden="true" className="text-white/20">
            |
          </span>
          <Link to="/register" className="hover:text-[#f59e0b] transition-colors">
            Join Network
          </Link>
          <span aria-hidden="true" className="text-white/20">
            |
          </span>
          <Link to="/ngo" className="hover:text-[#f59e0b] transition-colors">
            NGO Portal
          </Link>
          <span aria-hidden="true" className="text-white/20">
            |
          </span>
          <Link to="/admin" className="hover:text-[#f59e0b] transition-colors">
            Admin
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10 py-3.5 px-5 text-center text-[11px] text-white/50">
        WarmthLink © 2026 · Bringing warmth to every community. All metrics shown use demonstration data.
      </div>
    </footer>
  );
}
