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
      <div className="wl-card-lift-dark bg-[#11223a] text-white p-5 rounded-lg border border-[#192d4a] hover:border-[#f59e0b]/45 shadow-sm flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-white/75">{label}</span>
          {Icon && (
            <span className="w-8 h-8 rounded-md bg-[#f59e0b]/15 border border-[#f59e0b]/30 flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4 text-[#f59e0b]" />
            </span>
          )}
        </div>
        <div>
          <p className="font-display text-3xl font-bold tracking-tight tabular-nums leading-none">
            {value}
          </p>
          {helper && (
            <p className="mt-2 text-xs text-[#bfd7ed]">{helper}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`wl-card-lift bg-white p-5 rounded-lg border shadow-[0_1px_2px_rgba(11,22,40,0.03)] flex flex-col justify-between gap-3 ${
        tone === 'alert'
          ? 'border-rose-200 bg-rose-50/35 hover:border-rose-300'
          : 'border-[#dce6f2] hover:border-[#f59e0b]/45'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#52657a]">{label}</span>
        {Icon && (
          <span
            className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 ${
              tone === 'alert'
                ? 'bg-rose-100 text-rose-600'
                : 'bg-[#f4f7fb] text-[#11223a] border border-[#e7eef6]'
            }`}
          >
            <Icon className="w-4 h-4" />
          </span>
        )}
      </div>
      <div>
        <p
          className={`font-display text-3xl font-bold tracking-tight tabular-nums leading-none ${
            tone === 'alert' ? 'text-rose-700' : 'text-[#0b1628]'
          }`}
        >
          {value}
        </p>
        {helper && (
          <p className="mt-2 text-xs text-[#52657a]">{helper}</p>
        )}
      </div>
    </div>
  );
}
