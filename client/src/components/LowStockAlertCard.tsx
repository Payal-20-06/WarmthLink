import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { LowStockAlert } from '../types';

interface LowStockAlertCardProps {
  alert: LowStockAlert;
  actionTo?: string;
  actionLabel?: string;
  onEdit?: () => void;
  compact?: boolean;
}

export function LowStockAlertCard({
  alert,
  actionTo = '/ngo/sharing',
  actionLabel = 'Request surplus transfer',
  onEdit,
  compact = false,
}: LowStockAlertCardProps) {
  return (
    <div
      className={`wl-card-lift border border-rose-200/90 bg-rose-50/55 rounded-lg hover:border-rose-300 ${
        compact ? 'p-3.5' : 'p-4'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="w-7 h-7 rounded-md bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-[#0b1628] leading-snug">
              {alert.itemName}
            </p>
            <p className="text-xs text-[#52657a] truncate">{alert.ngoName}</p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 shrink-0">
          <StatusBadge status="Low Stock" />
          <span className="text-[10px] font-medium text-[#52657a] whitespace-nowrap">
            {alert.source === 'demo' ? 'Demo Data' : 'Backend Alert'}
          </span>
        </div>
      </div>

      <p className="mt-2.5 text-xs font-medium text-[#0b1628] tabular-nums">
        Available stock: <span className="text-rose-700 font-bold">{alert.availableStock}</span>
        {' · '}
        Minimum threshold: <span className="font-bold">{alert.minThreshold}</span>
      </p>

      <p className="mt-1 text-xs text-[#52657a] leading-relaxed">{alert.message}</p>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        {onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#11223a] hover:text-[#d97706] transition-colors cursor-pointer"
          >
            Update stock / threshold <ArrowRight className="w-3 h-3" />
          </button>
        ) : (
          <Link
            to={actionTo}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#11223a] hover:text-[#d97706] transition-colors"
          >
            {actionLabel} <ArrowRight className="w-3 h-3" />
          </Link>
        )}
      </div>
    </div>
  );
}
