import React from 'react';

interface LoadingSpinnerProps {
  label?: string;
}

export function LoadingSpinner({ label = 'Loading...' }: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3 text-[#5e7184]">
      <div
        className="w-8 h-8 rounded-full border-2 border-[#dce4ec] border-t-[#1b2638] animate-spin"
        role="status"
        aria-label={label}
      />
      <span className="text-xs font-serif italic">{label}</span>
    </div>
  );
}
