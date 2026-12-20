import React, { useMemo } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Reveal } from '../../components/Reveal';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../hooks/useStore';
import { computeMatches } from '../../utils/matching';

function FitScoreRing({ score }: { score: number }) {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
      <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke="#e7eef6"
          strokeWidth="6"
        />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke="#f59e0b"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-sm font-extrabold text-[#0b1628] tabular-nums">
        {clamped}%
      </span>
    </div>
  );
}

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
        <div className="bg-[#11223a] border border-white/10 text-white p-5 sm:p-6 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-lg bg-[#f59e0b]/15 border border-[#f59e0b]/35 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-[#f59e0b]" />
            </span>
            <div>
              <h2 className="text-base font-bold tracking-tight">
                Transparent Rule-Based Recommendations
              </h2>
              <p className="text-xs text-[#dce6f2]/85 mt-1 max-w-2xl leading-relaxed">
                Scores combine exact category match (20 pts), quantity coverage (35 pts),
                region proximity (30 pts), and urgency priority (15 pts). All allocations
                immediately reserve stock and assign a delivery task in demo state.
              </p>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-md bg-[#192d4a] border border-white/10 text-xs font-mono tabular-nums text-[#fcd34d] shrink-0 self-start sm:self-center">
            {matches.length} active {matches.length === 1 ? 'match' : 'matches'}
          </span>
        </div>

        {matches.length === 0 ? (
          <div className="bg-white border border-[#dce6f2] rounded-lg p-12 text-center">
            <p className="text-base font-bold text-[#0b1628]">
              All open requests are matched or allocated
            </p>
            <p className="text-xs text-[#52657a] mt-1">
              Submit a new community need or add inventory stock to see fresh recommendations.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {matches.map((match, idx) => {
              const allocQty = Math.min(match.availableStock, match.quantityRequired);
              return (
                <Reveal
                  key={`${match.requestId}-${match.inventoryItemId}`}
                  delayMs={Math.min(idx * 50, 180)}
                >
                  <article
                    className="wl-card-lift bg-white border border-[#dce6f2] hover:border-[#f59e0b]/45 rounded-lg p-5 sm:p-6 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6"
                  >
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                    <div className="md:col-span-7 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={match.urgency} />
                        <span className="text-xs text-[#52657a]">
                          {match.proximityLabel} · {match.category}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-lg font-bold text-[#0b1628] tracking-tight">
                          {match.communityName}
                        </h3>
                        <p className="text-xs text-[#52657a]">{match.communityLocation}</p>
                      </div>

                      <div className="grid grid-cols-3 gap-3 pt-1 text-xs">
                        <div>
                          <p className="text-[#64748b]">Suggested NGO</p>
                          <p className="font-semibold text-[#0b1628] mt-0.5 truncate">
                            {match.ngoName}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#64748b]">Available</p>
                          <p className="font-bold text-[#0b1628] tabular-nums mt-0.5">
                            {match.availableStock}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#64748b]">Required</p>
                          <p className="font-bold text-[#0b1628] tabular-nums mt-0.5">
                            {match.quantityRequired}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-5">
                      <p className="text-xs font-semibold text-[#0b1628] mb-1.5">Reasons</p>
                      <ul className="space-y-1 text-xs text-[#475569]">
                        {match.reasons.map((r) => (
                          <li key={r} className="leading-snug">
                            • {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex items-center justify-between lg:justify-end gap-5 border-t lg:border-t-0 lg:border-l border-[#e7eef6] pt-4 lg:pt-0 lg:pl-6 shrink-0">
                    <FitScoreRing score={match.fitScore} />

                    <div className="space-y-2 text-left lg:text-right">
                      <div>
                        <p className="text-xs font-semibold text-[#0b1628]">Suitability Fit</p>
                        <p className="text-[11px] text-[#52657a] tabular-nums">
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
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#11223a] hover:bg-[#192d4a] text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Allocate {allocQty} Units
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
