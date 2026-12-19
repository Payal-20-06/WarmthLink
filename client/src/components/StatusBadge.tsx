import React from 'react';

interface StatusBadgeProps {
  status: string;
}

const TONE_MAP: Record<string, string> = {
  Critical: 'text-rose-700 bg-rose-50 border-rose-200',
  High: 'text-amber-800 bg-amber-50 border-amber-200',
  Medium: 'text-sky-800 bg-sky-50 border-sky-200',
  Low: 'text-slate-700 bg-slate-100 border-slate-200',
  Verified: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  Approved: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  Completed: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  Delivered: 'text-teal-800 bg-teal-50 border-teal-200',
  'Receipt Confirmed': 'text-emerald-900 bg-emerald-100/70 border-emerald-300',
  'Received by NGO': 'text-sky-800 bg-sky-50 border-sky-200',
  Distributed: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  Matched: 'text-indigo-800 bg-indigo-50 border-indigo-200',
  Reserved: 'text-indigo-800 bg-indigo-50 border-indigo-200',
  'In Transit': 'text-sky-800 bg-sky-50 border-sky-200',
  'Picked Up': 'text-blue-800 bg-blue-50 border-blue-200',
  'Scheduled Pickup': 'text-amber-800 bg-amber-50 border-amber-200',
  Assigned: 'text-slate-700 bg-slate-100 border-slate-200',
  Pledged: 'text-slate-700 bg-slate-100 border-slate-200',
  Requested: 'text-amber-800 bg-amber-50 border-amber-200',
  'Pending Verification': 'text-amber-800 bg-amber-50 border-amber-200',
  'Pending Review': 'text-amber-800 bg-amber-50 border-amber-200',
  Rejected: 'text-rose-700 bg-rose-50 border-rose-200',
  Suspended: 'text-rose-700 bg-rose-50 border-rose-200',
  Fulfilled: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  'Low Stock': 'text-rose-700 bg-rose-50 border-rose-200',
  Healthy: 'text-emerald-800 bg-emerald-50 border-emerald-200',
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const tone = TONE_MAP[status] || 'text-slate-700 bg-slate-100 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium border rounded-sm whitespace-nowrap shrink-0 ${tone}`}
    >
      {status}
    </span>
  );
}
