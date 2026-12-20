import React from 'react';

interface StatusBadgeProps {
  status: string;
}

const TONE_MAP: Record<string, string> = {
  Critical: 'text-rose-700 bg-rose-50 border-rose-200',
  High: 'text-amber-800 bg-amber-50 border-amber-200/90',
  Medium: 'text-sky-800 bg-sky-50 border-sky-200',
  Low: 'text-slate-700 bg-[#f4f7fb] border-[#dce6f2]',
  Verified: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  Approved: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  Completed: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  Delivered: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  'Receipt Confirmed': 'text-emerald-900 bg-emerald-100/75 border-emerald-300',
  'Received by NGO': 'text-sky-800 bg-sky-50 border-sky-200',
  Distributed: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  Matched: 'text-[#11223a] bg-[#e7eef6] border-[#bfd7ed]',
  Reserved: 'text-[#11223a] bg-[#e7eef6] border-[#bfd7ed]',
  'In Transit': 'text-sky-800 bg-sky-50 border-sky-200',
  'Picked Up': 'text-sky-800 bg-sky-50 border-sky-200',
  'Scheduled Pickup': 'text-amber-800 bg-amber-50 border-amber-200/90',
  Assigned: 'text-slate-700 bg-[#f4f7fb] border-[#dce6f2]',
  Pledged: 'text-slate-700 bg-[#f4f7fb] border-[#dce6f2]',
  Requested: 'text-amber-800 bg-amber-50 border-amber-200/90',
  'Pending Verification': 'text-amber-800 bg-amber-50 border-amber-200/90',
  'Pending Review': 'text-amber-800 bg-amber-50 border-amber-200/90',
  Rejected: 'text-rose-700 bg-rose-50 border-rose-200',
  Suspended: 'text-rose-700 bg-rose-50 border-rose-200',
  Fulfilled: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  'Low Stock': 'text-rose-700 bg-rose-50 border-rose-200',
  Healthy: 'text-emerald-800 bg-emerald-50 border-emerald-200',
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const tone = TONE_MAP[status] || 'text-slate-700 bg-[#f4f7fb] border-[#dce6f2]';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-[11px] font-semibold border rounded-md whitespace-nowrap shrink-0 ${tone}`}
    >
      {status}
    </span>
  );
}
