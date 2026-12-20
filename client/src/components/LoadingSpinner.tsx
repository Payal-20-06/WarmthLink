import React from 'react';

interface LoadingSpinnerProps {
  label?: string;
}

export function LoadingSpinner({ label = 'Loading...' }: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3 text-[#52657a]">
      <div
        className="w-8 h-8 rounded-full border-2 border-[#dce6f2] border-t-[#11223a] border-r-[#f59e0b] animate-spin"
        role="status"
        aria-label={label}
      />
      <span className="text-xs font-medium">{label}</span>
    </div>
  );
}
