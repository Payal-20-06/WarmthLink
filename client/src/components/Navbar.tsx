import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Flame, Menu, X } from 'lucide-react';
import { getDefaultRouteForRole, useAuth } from '../hooks/useAuth';

interface NavbarProps {
  transparentOverHero?: boolean;
}

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/#about' },
  { label: 'Solutions', to: '/#solutions' },
  { label: 'How It Works', to: '/#how-it-works' },
  { label: 'Contact', to: '/#contact' },
];

export function Navbar({ transparentOverHero = false }: NavbarProps) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  const handleNavClick = (to: string, e: React.MouseEvent<HTMLAnchorElement>) => {
    if (to.startsWith('/#')) {
      e.preventDefault();
      const targetId = to.slice(2);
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
      setMobileOpen(false);
    }
  };

  const isTransparent = transparentOverHero && !scrolled && !mobileOpen;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        isTransparent
          ? 'bg-gradient-to-b from-[#0b1628]/75 via-[#0b1628]/30 to-transparent border-b border-transparent'
          : 'bg-[#0b1628]/92 backdrop-blur-md border-b border-white/10 shadow-[0_6px_24px_rgba(11,22,40,0.28)]'
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        {/* Brand mark */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-white whitespace-nowrap shrink-0 group hover:opacity-95 transition-opacity"
        >
          <span className="w-8 h-8 rounded-full bg-[#f59e0b]/15 border border-[#f59e0b]/40 flex items-center justify-center group-hover:bg-[#f59e0b]/25 transition-colors">
            <Flame className="w-4 h-4 text-[#f59e0b]" />
          </span>
          <span className="font-display text-base font-bold tracking-tight">
            WarmthLink
          </span>
        </Link>

        {/* Desktop nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-[13px] font-medium text-white/85"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              onClick={(e) => handleNavClick(link.to, e)}
              className="whitespace-nowrap shrink-0 hover:text-white transition-colors relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[1.5px] after:bg-[#f59e0b] hover:after:w-full after:transition-all after:duration-200"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop auth actions */}
        <div className="hidden md:flex items-center gap-4 shrink-0">
          {user ? (
            <Link
              to={getDefaultRouteForRole(user.role)}
              className="px-4 py-2 text-[12px] font-semibold tracking-wide text-[#0b1628] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-md transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              Open Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="text-[13px] font-medium text-white/85 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-[12px] font-semibold tracking-wide text-white border border-[#f59e0b]/80 hover:bg-[#f59e0b] hover:text-[#0b1628] rounded-md transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                Join Us
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="md:hidden p-2 text-white hover:text-[#f59e0b] rounded-md transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0b1628] border-t border-white/10 px-5 py-5 space-y-4 wl-backdrop-enter">
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col space-y-1 text-sm font-medium text-white/90"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={(e) => handleNavClick(link.to, e)}
                className="py-2.5 px-2 rounded-md hover:bg-white/5 hover:text-[#f59e0b] transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
            {user ? (
              <Link
                to={getDefaultRouteForRole(user.role)}
                className="w-full text-center px-5 py-2.5 text-sm font-semibold text-[#0b1628] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-md transition-colors"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="w-full text-center px-5 py-2.5 text-sm font-medium text-white border border-white/25 hover:border-white/50 rounded-md transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="w-full text-center px-5 py-2.5 text-sm font-semibold text-[#0b1628] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-md transition-colors"
                >
                  Join Us
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
