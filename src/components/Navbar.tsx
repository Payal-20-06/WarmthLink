import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Globe, Menu, X } from 'lucide-react';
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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const handleNavClick = (to: string, e: React.MouseEvent<HTMLAnchorElement>) => {
    if (to.startsWith('/#')) {
      e.preventDefault();
      const targetId = to.slice(2);
      if (location.pathname !== '/') {
        navigate('/');
        window.setTimeout(() => {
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
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        isTransparent
          ? 'bg-gradient-to-b from-[#111c2c]/65 to-transparent border-b border-transparent'
          : 'bg-[#162233]/95 backdrop-blur-md border-b border-white/10 shadow-sm'
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand mark (single line) */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-white whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
        >
          <Globe className="w-6 h-6 stroke-[1.6] text-white" />
          <span className="text-base font-bold tracking-tight">WarmthLink</span>
        </Link>

        {/* Zone 2: Clean single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-[13px] font-medium text-white/90"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              onClick={(e) => handleNavClick(link.to, e)}
              className="whitespace-nowrap shrink-0 hover:text-[#7be4e2] transition-colors relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[1px] after:bg-[#7be4e2] hover:after:w-full after:transition-all"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: Primary action matching reference outline CTA */}
        <div className="hidden md:flex items-center gap-5 shrink-0">
          {user ? (
            <Link
              to={getDefaultRouteForRole(user.role)}
              className="px-5 py-2 text-[12px] font-semibold tracking-wide text-white border border-white/80 hover:bg-white hover:text-[#1b2638] transition-colors whitespace-nowrap shrink-0"
            >
              Open Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="text-[13px] font-medium text-white/90 hover:text-[#7be4e2] transition-colors whitespace-nowrap shrink-0"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-5 py-2 text-[12px] font-semibold tracking-wide text-white border border-white/80 hover:bg-white hover:text-[#1b2638] transition-colors whitespace-nowrap shrink-0"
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
          className="md:hidden p-2 text-white hover:text-[#7be4e2] transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#162233] border-t border-white/10 px-5 py-5 space-y-4">
          <nav className="flex flex-col space-y-3 text-sm font-medium text-white/90">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={(e) => handleNavClick(link.to, e)}
                className="py-1.5 hover:text-[#7be4e2] transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
            {user ? (
              <Link
                to={getDefaultRouteForRole(user.role)}
                className="w-full text-center px-5 py-2.5 text-sm font-semibold text-[#1b2638] bg-white rounded-sm"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="w-full text-center px-5 py-2.5 text-sm font-medium text-white border border-white/30"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="w-full text-center px-5 py-2.5 text-sm font-semibold text-[#1b2638] bg-white"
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
