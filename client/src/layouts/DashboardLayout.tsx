import React, { useEffect, useState } from 'react';
import { Menu, RotateCcw } from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { Sidebar } from '../components/Sidebar';
import { useStore } from '../hooks/useStore';
import { UserRole } from '../types';

interface DashboardLayoutProps {
  role: UserRole;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function DashboardLayout({
  role,
  title,
  subtitle,
  actions,
  children,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { resetDemoData } = useStore();

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 12;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen flex bg-[#f4f7fb] text-[#0b1628]">
      <Sidebar
        activeRole={role}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header
          className={`sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b px-5 sm:px-8 h-16 flex items-center justify-between gap-4 transition-[border-color,box-shadow] duration-200 ${
            scrolled
              ? 'border-[#cfdce9] shadow-[0_4px_18px_rgba(11,22,40,0.06)]'
              : 'border-[#dce6f2]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-[#0b1628] hover:bg-[#f4f7fb] rounded-md transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-bold tracking-tight text-[#0b1628] truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden sm:block text-xs text-[#52657a] truncate mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {actions}
            <button
              type="button"
              onClick={resetDemoData}
              title="Reset demonstration data"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#52657a] hover:text-[#0b1628] border border-[#dce6f2] hover:border-[#11223a]/40 bg-white rounded-md transition-all active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-[1280px] w-full mx-auto">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
}
