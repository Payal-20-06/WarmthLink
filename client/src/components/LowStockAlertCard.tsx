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
      className={`border border-rose-200 bg-rose-50/50 rounded-sm ${
        compact ? 'p-3' : 'p-3.5'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0">
          <AlertTriangle
            className="w-4 h-4 text-rose-600 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#1b2638] leading-snug">
              {alert.itemName}
            </p>
            <p className="text-xs text-[#5e7184] truncate">{alert.ngoName}</p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 shrink-0">
          <StatusBadge status="Low Stock" />
          <span className="text-[10px] font-medium text-[#5e7184] whitespace-nowrap">
            {alert.source === 'demo' ? 'Demo Data' : 'Backend Alert'}
          </span>
        </div>
      </div>

      <p className="mt-2 text-xs font-medium text-[#1b2638] tabular-nums">
        Available stock: <span className="text-rose-700 font-bold">{alert.availableStock}</span>
        {' · '}
        Minimum threshold: <span className="font-bold">{alert.minThreshold}</span>
      </p>

      <p className="mt-1 text-xs text-[#5e7184] leading-relaxed">{alert.message}</p>

      <div className="mt-2.5 flex flex-wrap items-center gap-3">
        {onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1b2638] hover:text-[#50697d] cursor-pointer"
          >
            Update stock / threshold <ArrowRight className="w-3 h-3" />
          </button>
        ) : (
          <Link
            to={actionTo}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1b2638] hover:text-[#50697d]"
          >
            {actionLabel} <ArrowRight className="w-3 h-3" />
          </Link>
        )}
      </div>
    </div>
  );
}
