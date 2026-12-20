import React from 'react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { ScrollProgressBar } from '../components/ScrollProgressBar';

interface PublicLayoutProps {
  children: React.ReactNode;
  transparentHeader?: boolean;
}

export function PublicLayout({
  children,
  transparentHeader = false,
}: PublicLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#0b1628] text-white">
      <ScrollProgressBar />
      <Navbar transparentOverHero={transparentHeader} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
