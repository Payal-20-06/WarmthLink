import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  helper?: string;
  icon?: LucideIcon;
  tone?: 'default' | 'navy' | 'alert';
}

export function StatCard({
  label,
  value,
  helper,
  icon: Icon,
  tone = 'default',
}: StatCardProps) {
  if (tone === 'navy') {
    return (
      <div className="bg-[#1b2638] text-white p-5 rounded-sm border border-[#1b2638] flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-white/70">{label}</span>
          {Icon && <Icon className="w-4 h-4 text-[#7be4e2]" />}
        </div>
        <div>
          <p className="text-3xl font-bold tracking-tight tabular-nums leading-none">
            {value}
          </p>
          {helper && (
            <p className="mt-2 text-xs text-white/65 font-serif italic">{helper}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`bg-white p-5 rounded-sm border flex flex-col justify-between gap-3 ${
        tone === 'alert' ? 'border-rose-200' : 'border-[#dce4ec]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#5e7184]">{label}</span>
        {Icon && (
          <Icon
            className={`w-4 h-4 ${
              tone === 'alert' ? 'text-rose-600' : 'text-[#637d91]'
            }`}
          />
        )}
      </div>
      <div>
        <p
          className={`text-3xl font-bold tracking-tight tabular-nums leading-none ${
            tone === 'alert' ? 'text-rose-700' : 'text-[#1b2638]'
          }`}
        >
          {value}
        </p>
        {helper && (
          <p className="mt-2 text-xs text-[#5e7184] font-serif italic">{helper}</p>
        )}
      </div>
    </div>
  );
}
