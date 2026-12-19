import React from 'react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';

interface PublicLayoutProps {
  children: React.ReactNode;
  transparentHeader?: boolean;
}

export function PublicLayout({
  children,
  transparentHeader = false,
}: PublicLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#637d91]">
      <Navbar transparentOverHero={transparentHeader} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
