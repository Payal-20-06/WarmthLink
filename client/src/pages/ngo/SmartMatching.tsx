import React, { useMemo } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../hooks/useStore';
import { computeMatches } from '../../utils/matching';

export default function SmartMatching() {
  const { requests, inventory, allocateMatch } = useStore();

  const matches = useMemo(
    () => computeMatches(requests, inventory),
    [requests, inventory]
  );

  return (
    <DashboardLayout
      role="ngo"
      title="Smart Resource Matching"
      subtitle="Rule-based matching comparing category, quantity, regional proximity, and urgency (no live AI API)"
    >
      <div className="space-y-5">
        <div className="bg-[#1b2638] text-white p-5 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-[#7be4e2] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold">Transparent Rule-Based Recommendations</h2>
              <p className="text-xs text-white/75 mt-1 max-w-2xl">
                Scores combine exact category match (20 pts), quantity coverage (35 pts),
                region proximity (30 pts), and urgency priority (15 pts). All allocations
                immediately reserve stock and assign a delivery task in demo state.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono tabular-nums text-[#7be4e2] shrink-0">
            {matches.length} active matches
          </span>
        </div>

        {matches.length === 0 ? (
          <div className="bg-white border border-[#dce4ec] rounded-sm p-12 text-center">
            <p className="text-base font-bold text-[#1b2638]">
              All open requests are matched or allocated
            </p>
            <p className="text-xs text-[#5e7184] mt-1">
              Submit a new community need or add inventory stock to see fresh recommendations.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {matches.map((match) => {
              const allocQty = Math.min(match.availableStock, match.quantityRequired);
              return (
                <article
                  key={`${match.requestId}-${match.inventoryItemId}`}
                  className="bg-white border border-[#dce4ec] rounded-sm p-5 sm:p-6 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6"
                >
                  <div className="flex-1 min-w-0 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={match.urgency} />
                      <span className="text-xs font-serif italic text-[#637d91]">
                        {match.proximityLabel} · {match.category}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-[#1b2638]">
                        {match.communityName}
                      </h3>
                      <p className="text-xs text-[#5e7184]">{match.communityLocation}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                      <span>
                        Suggested NGO:{' '}
                        <strong className="text-[#1b2638]">{match.ngoName}</strong>
                      </span>
                      <span className="tabular-nums">
                        Available: <strong className="text-[#1b2638]">{match.availableStock}</strong>
                      </span>
                      <span className="tabular-nums">
                        Required: <strong className="text-[#1b2638]">{match.quantityRequired}</strong>
                      </span>
                    </div>

                    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#5e7184]">
                      {match.reasons.map((r) => (
                        <li key={r}>· {r}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex lg:flex-col items-center lg:items-end justify-between gap-4 border-t lg:border-t-0 lg:border-l border-[#ebf0f5] pt-4 lg:pt-0 lg:pl-6 shrink-0">
                    <div className="text-left lg:text-right">
                      <p className="text-[11px] text-[#5e7184]">Suitability Fit</p>
                      <p className="text-3xl font-bold text-[#1b2638] tabular-nums leading-none mt-1">
                        {match.fitScore}%
                      </p>
                      <p className="text-[11px] font-serif italic text-[#637d91] mt-1">
                        {match.coveragePercent}% qty coverage
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        allocateMatch({
                          requestId: match.requestId,
                          inventoryItemId: match.inventoryItemId,
                          quantity: allocQty,
                          ngoId: match.ngoId,
                          ngoName: match.ngoName,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#1b2638] hover:bg-[#2c3f5a] text-white text-xs font-semibold rounded-sm transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Allocate {allocQty} Units
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
