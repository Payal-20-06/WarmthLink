import React from 'react';

interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Subtle mount transition wrapper for smooth route entry.
 */
export function PageTransition({ children, className = '' }: PageTransitionProps) {
  return <div className={`wl-page-enter ${className}`}>{children}</div>;
}
